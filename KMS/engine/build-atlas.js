// engine/build-atlas.js
// Compiles knowledge/**/*.md + registry/*.json into:
//   - docs/index.html                (Zero-DB Static HTML Electronic Dictionary)
//   - docs/entries/<key>.html        (Individual Encyclopedia Pages)
//   - docs/data/atlas.json           (Unified Index: chunks, policies, aliases, edges, timeline, projects)
//   - docs/agent/CAG_CORE.md         (Byte-stable Foundation Knowledge prefix for prompt caching)
//   - docs/agent/foundation-pack.json(Portable Foundation Pack for bootstrapping future projects)
//   - docs/INDEX.md                  (Generated Read-Only Index — never hand-edit)

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildKnowledgeIndex, loadConfig } from './lib/indexer.js';
import { renderAtlasIndexHtml, renderEntryHtml } from './lib/html-renderer.js';

function buildCagCoreMarkdown(index) {
  const foundationDocs = index.docs
    .filter((d) => d.active && d.foundation)
    .sort((a, b) => a.canonical_key.localeCompare(b.canonical_key));

  const bodyLines = [
    '# CAG_CORE — Byte-Stable Foundation Knowledge Snapshot',
    '',
    '이 문서는 `foundation: true`로 승격된 불변 규칙(`RULE-*`)과 표준 워크플로(`WF-*`, `PB-*`)의 자동 생성 스냅샷입니다.',
    '날짜·시각·변동 작업 로그를 넣지 않아 AI 코딩 에이전트의 프롬프트 캐싱 프리픽스 안정성을 유지합니다.',
    '',
  ];

  for (const d of foundationDocs) {
    bodyLines.push(`## [${d.canonical_key}] ${d.title}`);
    bodyLines.push(`- Kind: \`${d.kind}\` | Primary Type: \`${d.primary_type}\` | Project: \`${d.project}\``);
    bodyLines.push('');
    bodyLines.push(d.body.trim());
    bodyLines.push('');
    bodyLines.push('---');
    bodyLines.push('');
  }

  const coreBody = bodyLines.join('\n').trim() + '\n';
  const sha256 = crypto.createHash('sha256').update(coreBody, 'utf8').digest('hex');

  return [
    '---',
    'id: CAG_CORE',
    'generated: true',
    `sha256: "${sha256}"`,
    `foundation_docs: ${JSON.stringify(foundationDocs.map((d) => d.canonical_key))}`,
    '---',
    '',
    coreBody,
  ].join('\n');
}

function buildGeneratedIndexMarkdown(index) {
  const lines = [
    '# INDEX (Auto-Generated — Do Not Hand-Edit)',
    '',
    `- Atlas: **${index.meta.atlas_name}**`,
    `- Projects: **${index.meta.project_count}** | Active Docs: **${index.meta.active_doc_count}** | Chunks (1-1-1): **${index.meta.chunk_count}** | Foundation: **${index.meta.foundation_count}**`,
    '',
    '| Canonical Key | Project | Kind | Primary Type | Foundation | Occurred At | Title |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const d of index.docs) {
    lines.push(
      `| \`${d.canonical_key}\` | \`${d.project}\` | ${d.kind} | ${d.primary_type} | ${d.foundation ? 'YES' : '-'} | ${d.occurred_at} | ${d.title} |`
    );
  }
  lines.push('');
  return lines.join('\n');
}

export function buildAtlas(workspaceRoot) {
  const config = loadConfig(workspaceRoot);
  const outRoot = path.resolve(workspaceRoot, config.outputDir || 'docs');
  const entriesDir = path.join(outRoot, 'entries');
  const dataDir = path.join(outRoot, 'data');
  const agentDir = path.join(outRoot, 'agent');

  fs.mkdirSync(entriesDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(agentDir, { recursive: true });

  const index = buildKnowledgeIndex(workspaceRoot);
  const cagCoreMd = buildCagCoreMarkdown(index);
  const generatedIndexMd = buildGeneratedIndexMarkdown(index);

  // Clean stale entry html files
  for (const file of fs.readdirSync(entriesDir)) {
    if (file.endsWith('.html')) fs.unlinkSync(path.join(entriesDir, file));
  }

  for (const doc of index.docs) {
    const html = renderEntryHtml(doc, index.chunks, index);
    fs.writeFileSync(path.join(entriesDir, `${doc.canonical_key}.html`), html, 'utf8');
  }

  const indexHtml = renderAtlasIndexHtml(index, cagCoreMd);
  fs.writeFileSync(path.join(outRoot, 'index.html'), indexHtml, 'utf8');
  fs.writeFileSync(path.join(dataDir, 'atlas.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dataDir, 'timeline.json'), JSON.stringify(index.timeline, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dataDir, 'edges.json'), JSON.stringify(index.edges, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(agentDir, 'CAG_CORE.md'), cagCoreMd, 'utf8');
  fs.writeFileSync(path.join(outRoot, 'INDEX.md'), generatedIndexMd, 'utf8');

  const foundationPack = {
    version: '1.0.0',
    generated_at: index.meta.built_at,
    trinity: index.meta.trinity,
    policies: index.policies,
    aliases: index.aliases,
    foundation_docs: index.docs.filter((d) => d.active && d.foundation).map((d) => ({
      canonical_key: d.canonical_key,
      kind: d.kind,
      title: d.title,
      primary_type: d.primary_type,
      source_path: d.source_path,
      edges: d.edges,
    })),
  };
  fs.writeFileSync(path.join(agentDir, 'foundation-pack.json'), JSON.stringify(foundationPack, null, 2) + '\n', 'utf8');

  return {
    outputDir: outRoot,
    meta: index.meta,
    index,
  };
}
