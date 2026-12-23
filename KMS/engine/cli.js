#!/usr/bin/env node
// engine/cli.js
// Unified CLI for KMS Atlas (Living HTML Knowledge Dictionary + CueAtlas + LiarAtlas Trinity)

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildAtlas } from './build-atlas.js';
import { buildKnowledgeIndex, loadConfig, searchAtlas } from './lib/indexer.js';
import { buildKnowledgeBrief } from './lib/brief-builder.js';
import {
  inspectAndSyncTrinity,
  runIndependentVerificationGate,
  writeCueChecks,
} from './lib/trinity-adapter.js';

const WORKSPACE = process.cwd();

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok.startsWith('--')) {
      const key = tok.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positional.push(tok);
    }
  }
  return { positional, flags };
}

function currentGitShortHash() {
  const res = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: WORKSPACE, encoding: 'utf8', shell: false });
  return res.status === 0 ? res.stdout.trim() : '';
}

function slugify(str) {
  return String(str || 'entry')
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'entry';
}

function nextSequenceId(dir, prefix) {
  if (!fs.existsSync(dir)) return `${prefix}-001`;
  let max = 0;
  for (const name of fs.readdirSync(dir)) {
    const m = name.match(new RegExp(`^${prefix}-(\\d+)`, 'i'));
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

function cmdBuild() {
  const result = buildAtlas(WORKSPACE);
  console.log(
    `[KMS Atlas] Built HTML Electronic Dictionary -> ${path.relative(WORKSPACE, result.outputDir)}/index.html ` +
      `(projects=${result.meta.project_count}, docs=${result.meta.doc_count}, chunks=${result.meta.chunk_count}, foundation=${result.meta.foundation_count})`
  );
  if (result.meta.key_collisions.length > 0) {
    console.warn('[KMS Atlas] Duplicate active doc_keys resolved automatically:', result.meta.key_collisions);
  }
}

function cmdBrief(positional, flags) {
  const query = positional.join(' ').trim();
  if (!query) {
    console.error('Usage: node engine/cli.js brief "<query or colloquial symptom>" [--project <id>] [--kind <kind>]');
    process.exit(1);
  }
  const index = buildKnowledgeIndex(WORKSPACE);
  const res = searchAtlas(index, query, {
    project: flags.project || null,
    kind: flags.kind || null,
    infoType: flags.type || null,
    topK: Number(flags.topK || 5),
  });
  const brief = buildKnowledgeBrief(res.chunks, { queryMeta: res.query_meta });
  console.log(brief.prompt_block);
}

function cmdInitProject(flags) {
  const id = String(flags.id || '').trim();
  if (!id) {
    console.error('Usage: node engine/cli.js init-project --id <project-slug> --name "Project Name" [--summary "..."] [--set-default]');
    process.exit(1);
  }
  const config = loadConfig(WORKSPACE);
  const projectsPath = path.resolve(WORKSPACE, config.projectsFile || 'registry/projects.json');
  const data = fs.existsSync(projectsPath)
    ? JSON.parse(fs.readFileSync(projectsPath, 'utf8'))
    : { version: '1.0.0', projects: [] };

  const index = buildKnowledgeIndex(WORKSPACE);
  const foundationKeys = index.docs.filter((d) => d.active && d.foundation).map((d) => d.canonical_key);
  const today = new Date().toISOString().slice(0, 10);

  const existing = data.projects.find((p) => p.id === id);
  if (existing) {
    existing.name = flags.name || existing.name;
    existing.summary = flags.summary || existing.summary;
    existing.inherited_foundation = Array.from(new Set([...(existing.inherited_foundation || []), ...foundationKeys]));
  } else {
    data.projects.push({
      id,
      name: flags.name || id,
      status: 'active',
      started_at: today,
      summary: flags.summary || 'KMS Atlas 기반 프로젝트입니다.',
      repo: flags.repo || '',
      inherited_foundation: foundationKeys,
    });
  }

  fs.writeFileSync(projectsPath, JSON.stringify(data, null, 2) + '\n', 'utf8');

  if (flags['set-default']) {
    config.defaultProject = id;
    fs.writeFileSync(path.resolve(WORKSPACE, 'atlas.config.json'), JSON.stringify(config, null, 2) + '\n', 'utf8');
  }

  buildAtlas(WORKSPACE);
  console.log(`[KMS Atlas] Registered project "${id}" inheriting ${foundationKeys.length} foundation entries: ${foundationKeys.join(', ')}`);
}

function cmdRecord(flags) {
  const kind = String(flags.kind || flags.type || 'story').toLowerCase();
  const title = String(flags.title || '').trim();
  if (!title) {
    console.error('Usage: node engine/cli.js record --kind story|success|failure|workflow|rule|glossary --project <id> --title "..." [--stage impl] [--foundation]');
    process.exit(1);
  }
  const config = loadConfig(WORKSPACE);
  const project = String(flags.project || config.defaultProject || 'my-project');
  const stage = String(flags.stage || 'implementation');
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const occurredAt = now.toISOString().slice(0, 16).replace('T', ' ');
  const commit = currentGitShortHash();

  const dirMap = {
    rule:     { dir: 'knowledge/rules',         prefix: 'RULE',      foundation: true },
    workflow: { dir: 'knowledge/workflows',     prefix: 'WF',        foundation: true },
    story:    { dir: 'knowledge/stories',       prefix: 'STORY',     foundation: false },
    success:  { dir: 'knowledge/cases/success', prefix: 'CASE-OK',   foundation: false },
    failure:  { dir: 'knowledge/cases/failure', prefix: 'CASE-FAIL', foundation: false },
    glossary: { dir: 'knowledge/glossary',      prefix: 'TERM',      foundation: false },
  };
  const spec = dirMap[kind] || dirMap.story;
  const targetDir = path.resolve(WORKSPACE, spec.dir);
  fs.mkdirSync(targetDir, { recursive: true });

  const id = flags.id ? String(flags.id).trim() : nextSequenceId(targetDir, spec.prefix);
  const fileName = `${id}-${slugify(title)}.md`;
  const targetPath = path.join(targetDir, fileName);

  const tplPath = path.resolve(WORKSPACE, config.templatesDir || 'templates', 'entry.md');
  const tpl = fs.readFileSync(tplPath, 'utf8');
  const rendered = tpl
    .replaceAll('{{ID}}', id)
    .replaceAll('{{TITLE}}', title)
    .replaceAll('{{KIND}}', kind)
    .replaceAll('{{PROJECT}}', project)
    .replaceAll('{{STAGE}}', stage)
    .replaceAll('{{OCCURRED_AT}}', occurredAt)
    .replaceAll('{{DATE}}', dateStr)
    .replaceAll('{{FOUNDATION}}', String(Boolean(flags.foundation || spec.foundation)))
    .replaceAll('{{GIT_COMMIT}}', commit)
    .replaceAll('{{TAGS}}', flags.tags ? String(flags.tags) : `${project}, ${kind}`);

  fs.writeFileSync(targetPath, rendered, 'utf8');
  buildAtlas(WORKSPACE);
  console.log(`[KMS Atlas] Created ${path.relative(WORKSPACE, targetPath)} and rebuilt HTML Electronic Dictionary.`);
}

function cmdVerify() {
  const index = buildKnowledgeIndex(WORKSPACE);
  const report = runIndependentVerificationGate(WORKSPACE, index);
  const reportPath = path.resolve(WORKSPACE, 'docs', 'data', 'verification-report.json');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

  if (report.gate_status === 'PASS') {
    // Record CueAtlas-compatible cue-checks.json only for verified PASS evidence
    writeCueChecks(WORKSPACE, [
      {
        file: 'docs/data/verification-report.json',
        field: 'gate_status',
        equals: 'PASS',
        fields: [
          'LiarAtlas + KMS Atlas Independent Verification Gate',
          'Run npm run verify to audit TASK.md, stubs, secrets, lexicon guards, and HTML build outputs',
          'gate_status must equal PASS with 0 FAIL findings',
          'kms-atlas-verify-gate',
        ],
      },
    ]);
  }

  console.log(JSON.stringify(report, null, 2));
  if (report.gate_status !== 'PASS') {
    process.exit(1);
  }
}

function cmdTrinity(flags) {
  const report = inspectAndSyncTrinity(WORKSPACE, { install: Boolean(flags.install) });
  console.log(JSON.stringify(report, null, 2));
}

function cmdExportSql() {
  const index = buildKnowledgeIndex(WORKSPACE);
  const escSql = (s) => `'${String(s ?? '').replace(/'/g, "''")}'`;
  const lines = [
    '-- Generated by KMS Atlas CLI (Postgres / Supabase pgvector compatible seed)',
    'BEGIN;',
  ];
  for (const al of index.aliases) {
    const arr = `ARRAY[${(al.canonical_tokens || []).map(escSql).join(',')}]`;
    lines.push(
      `INSERT INTO kms.lexical_aliases (alias_term, canonical_concept, canonical_tokens, target_sym_id, target_doc_key, preferred_type) ` +
        `VALUES (${escSql(al.alias_term)}, ${escSql(al.canonical_concept)}, ${arr}, ${al.target_sym_id ? escSql(al.target_sym_id) : 'NULL'}, ${al.target_doc_key ? escSql(al.target_doc_key) : 'NULL'}, ${escSql(al.preferred_type || 'C')}) ` +
        `ON CONFLICT (alias_term) DO UPDATE SET canonical_tokens = EXCLUDED.canonical_tokens;`
    );
  }
  for (const e of index.edges) {
    lines.push(
      `INSERT INTO kms.doc_edges (from_doc_key, to_doc_key, edge_kind, evidence_note) ` +
        `VALUES (${escSql(e.from)}, ${escSql(e.to)}, ${escSql(e.rel)}, ${escSql(e.note)}) ` +
        `ON CONFLICT (from_doc_key, to_doc_key, edge_kind) DO NOTHING;`
    );
  }
  lines.push('COMMIT;');
  console.log(lines.join('\n'));
}

const [cmd, ...rest] = process.argv.slice(2);
const { positional, flags } = parseArgs(rest);

switch (cmd) {
  case 'build':
    cmdBuild();
    break;
  case 'brief':
    cmdBrief(positional, flags);
    break;
  case 'init-project':
    cmdInitProject(flags);
    break;
  case 'record':
    cmdRecord(flags);
    break;
  case 'verify':
    cmdVerify();
    break;
  case 'trinity-sync':
    cmdTrinity(flags);
    break;
  case 'export-sql':
    cmdExportSql();
    break;
  default:
    console.log(`KMS Atlas CLI
Commands:
  build                 Compile knowledge/**/*.md into docs/index.html, entries/*.html, CAG_CORE.md, and JSON indexes
  brief "<query>"       Run colloquial expansion + 1-1-1 preceding context retrieval + [K#] AI brief
  init-project          Register a new project and inherit current foundation knowledge
  record                Create a structured story/success/failure/workflow/rule/glossary entry and rebuild atlas
  verify                Run LiarAtlas + KMS independent verification gate and write cue-checks.json
  trinity-sync          Inspect or clone/pull CueAtlas & LiarAtlas from GitHub (--install to clone/pull)
  export-sql            Emit Postgres/Supabase compatible SQL seed for aliases and doc_edges`);
    break;
}
