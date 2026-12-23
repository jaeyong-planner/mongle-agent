// engine/lib/trinity-adapter.js
// Atlas Trinity Integration:
//   1. CueAtlas (https://github.com/jaeyong-planner/cue-atlas)  — Start-of-work procedural routing & cue-checks.json evidence
//   2. KMS Atlas                                                — Living Knowledge Dictionary & Contextual RAG/CAG
//   3. LiarAtlas (https://github.com/jaeyong-planner/liar-atlas)— End-of-work independent verification gate (TASK.md vs workspace)

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ALLOWED_EDGE_KINDS, loadConfig } from './indexer.js';

const SECRET_PATTERNS = [
  /sk-[A-Za-z0-9]{20,}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

function commandExists(cmd) {
  const probe = process.platform === 'win32' ? 'where' : 'which';
  const res = spawnSync(probe, [cmd], { encoding: 'utf8', shell: false });
  return res.status === 0;
}

/**
 * Inspects or syncs CueAtlas and LiarAtlas repositories from GitHub into .atlas-tools/
 */
export function inspectAndSyncTrinity(workspaceRoot, { install = false } = {}) {
  const config = loadConfig(workspaceRoot);
  const trinity = config.trinity || {};
  const tools = [
    { key: 'cueAtlas', ...trinity.cueAtlas },
    { key: 'liarAtlas', ...trinity.liarAtlas },
  ];

  const report = [];
  for (const tool of tools) {
    const absLocal = path.resolve(workspaceRoot, tool.localPath || `.atlas-tools/${tool.key}`);
    const hasCli = tool.cli ? commandExists(tool.cli) : false;
    let hasClone = fs.existsSync(path.join(absLocal, '.git'));
    let syncStatus = hasClone ? 'cloned' : 'not_cloned';
    let syncMessage = '';

    if (install && tool.repo) {
      fs.mkdirSync(path.dirname(absLocal), { recursive: true });
      const gitArgs = hasClone
        ? ['-C', absLocal, 'pull', '--ff-only']
        : ['clone', '--depth', '1', tool.repo, absLocal];
      const res = spawnSync('git', gitArgs, { encoding: 'utf8', shell: false });
      if (res.status === 0) {
        hasClone = true;
        syncStatus = hasClone ? 'synced' : 'cloned';
        syncMessage = (res.stdout || res.stderr || 'ok').trim();
      } else {
        syncStatus = 'sync_failed';
        syncMessage = (res.stderr || res.stdout || 'git error').trim();
      }
    }

    report.push({
      tool: tool.key,
      cli: tool.cli,
      cli_installed: hasCli,
      repo: tool.repo,
      local_path: path.relative(workspaceRoot, absLocal).replace(/\\/g, '/'),
      local_cloned: hasClone,
      sync_status: syncStatus,
      message: syncMessage,
      install_commands:
        tool.key === 'cueAtlas'
          ? [
              `git clone ${tool.repo} ${tool.localPath}`,
              `pip install -e ${tool.localPath}`,
              `cueatlas work show`,
            ]
          : [
              `git clone ${tool.repo} ${tool.localPath}`,
              `cd ${tool.localPath} && npm install && npm run build && npm link`,
              `liar-atlas check --plan TASK.md`,
            ],
    });
  }

  return report;
}

/**
 * Writes CueAtlas-compatible verified evidence records to cue-checks.json.
 * Schema: [{ file, field, equals, fields: [title, instruction, completion_criterion, outcome_id] }]
 */
export function writeCueChecks(workspaceRoot, checks = []) {
  const config = loadConfig(workspaceRoot);
  const checksPath = path.resolve(workspaceRoot, config.trinity?.cueAtlas?.checksFile || 'cue-checks.json');
  fs.writeFileSync(checksPath, JSON.stringify(checks, null, 2) + '\n', 'utf8');
  return checksPath;
}

/**
 * Parses TASK.md checklist items and referenced file paths (LiarAtlas specification format).
 */
export function parseTaskPlan(planText) {
  const lines = String(planText || '').replace(/\r\n/g, '\n').split('\n');
  const items = [];
  for (const line of lines) {
    const m = line.match(/^\s*-\s*\[( |x|X)\]\s*(.+)$/);
    if (!m) continue;
    const checked = m[1].toLowerCase() === 'x';
    const text = m[2].trim();
    const backtickPaths = Array.from(text.matchAll(/`([^`]+)`/g))
      .map((x) => x[1])
      .filter((tok) => /[./]/.test(tok) && !tok.includes(' ') && !tok.startsWith('http'));
    items.push({ checked, text, referenced_paths: backtickPaths });
  }
  return items;
}

/**
 * Independent Verification Gate (LiarAtlas native CLI delegation + built-in offline verifier).
 * Checks:
 *   1) TASK.md plan checklist & referenced file existence
 *   2) Stub / TODO / empty-placeholder scan across engine/
 *   3) Knowledge schema, non-ASCII >=2 alias guard, edge kinds, secret leak scan
 *   4) External liar-atlas CLI execution when installed
 */
export function runIndependentVerificationGate(workspaceRoot, index) {
  const config = loadConfig(workspaceRoot);
  const planFile = path.resolve(workspaceRoot, config.trinity?.liarAtlas?.planFile || 'TASK.md');
  const findings = [];

  // 1. TASK.md audit
  let planItems = [];
  if (!fs.existsSync(planFile)) {
    findings.push({ severity: 'FAIL', category: 'TASK_PLAN', message: 'TASK.md가 존재하지 않습니다. 완료 기준 명세를 먼저 작성하세요.' });
  } else {
    planItems = parseTaskPlan(fs.readFileSync(planFile, 'utf8'));
    if (planItems.length === 0) {
      findings.push({ severity: 'FAIL', category: 'TASK_PLAN', message: 'TASK.md에 체크리스트 항목(- [ ] / - [x])이 없습니다.' });
    }
    for (const item of planItems) {
      if (!item.checked) {
        findings.push({ severity: 'FAIL', category: 'UNFINISHED_TASK', message: `미완료 항목: ${item.text}` });
      }
      for (const rel of item.referenced_paths) {
        const candidate = path.resolve(workspaceRoot, rel);
        if (!fs.existsSync(candidate)) {
          findings.push({ severity: 'FAIL', category: 'MISSING_FILE', message: `TASK.md에 명시된 경로가 없습니다: ${rel}` });
        }
      }
    }
  }

  // 2. Stub / TODO / Secret scan in engine/ and knowledge/
  const scanDirs = ['engine', config.knowledgeDir || 'knowledge'];
  const scanFiles = [];
  const collect = (d) => {
    if (!fs.existsSync(d)) return;
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) collect(full);
      else if (entry.isFile() && /\.(mjs|js|md|json)$/i.test(entry.name)) scanFiles.push(full);
    }
  };
  for (const d of scanDirs) collect(path.resolve(workspaceRoot, d));

  for (const file of scanFiles) {
    const rel = path.relative(workspaceRoot, file).replace(/\\/g, '/');
    const text = fs.readFileSync(file, 'utf8');
    if (rel.startsWith('engine/') && /\b(TODO|FIXME|NotImplementedError|throw new Error\(['"]not implemented)/i.test(text) && !rel.endsWith('trinity-adapter.js')) {
      findings.push({ severity: 'FAIL', category: 'STUBBED_CODE', message: `미완성 스텁/TODO 발견: ${rel}` });
    }
    if (config.qualityGates?.forbidSecrets !== false) {
      for (const pat of SECRET_PATTERNS) {
        if (pat.test(text)) {
          findings.push({ severity: 'FAIL', category: 'SECRET_LEAK', message: `시크릿 패턴이 감지되었습니다: ${rel}` });
        }
      }
    }
  }

  // 3. Knowledge & Lexicon integrity checks
  for (const al of index.aliases || []) {
    const term = String(al.alias_term || '').trim();
    const isAscii = /^[A-Za-z0-9_.-]+$/.test(term);
    if (!isAscii && term.length < (config.qualityGates?.minAliasLengthNonAscii || 2)) {
      findings.push({ severity: 'FAIL', category: 'ALIAS_OVEREXPANSION', message: `1음절 비ASCII 생활어 금지 위반: "${term}"` });
    }
  }
  for (const e of index.edges || []) {
    if (!ALLOWED_EDGE_KINDS.has(e.rel)) {
      findings.push({ severity: 'FAIL', category: 'INVALID_EDGE', message: `허용되지 않은 엣지 유형: ${e.rel} (${e.from} -> ${e.to})` });
    }
  }

  // 4. Built outputs existence check
  const requiredOutputs = [
    path.join(config.outputDir || 'docs', 'index.html'),
    path.join(config.outputDir || 'docs', 'data', 'atlas.json'),
    path.join(config.outputDir || 'docs', 'agent', 'CAG_CORE.md'),
    path.join(config.outputDir || 'docs', 'agent', 'foundation-pack.json'),
  ];
  for (const outRel of requiredOutputs) {
    if (!fs.existsSync(path.resolve(workspaceRoot, outRel))) {
      findings.push({ severity: 'FAIL', category: 'MISSING_BUILD_OUTPUT', message: `필수 빌드 산출물이 없습니다 (npm run build 필요): ${outRel}` });
    }
  }

  // 5. Optional external liar-atlas CLI delegation
  let externalLiarAtlas = { invoked: false, status: 'not_installed' };
  const liarCli = config.trinity?.liarAtlas?.cli || 'liar-atlas';
  if (commandExists(liarCli) && fs.existsSync(planFile)) {
    const res = spawnSync(liarCli, ['lint', '--plan', planFile], { cwd: workspaceRoot, encoding: 'utf8', shell: false });
    externalLiarAtlas = {
      invoked: true,
      exit_code: res.status,
      status: res.status === 0 ? 'PASS' : 'FAIL',
      output: (res.stdout || res.stderr || '').trim().slice(0, 800),
    };
    if (res.status !== 0) {
      findings.push({ severity: 'FAIL', category: 'LIAR_ATLAS_CLI', message: `외부 liar-atlas lint 실패: ${externalLiarAtlas.output}` });
    }
  }

  const gateStatus = findings.some((f) => f.severity === 'FAIL') ? 'FAIL' : 'PASS';
  const deltaReprompt =
    gateStatus === 'FAIL'
      ? `다음 ${findings.length}개 미충족 항목만 수정하고 재검증하세요:\n` +
        findings.map((f, idx) => `${idx + 1}. [${f.category}] ${f.message}`).join('\n')
      : null;

  return {
    gate_status: gateStatus,
    verified_at: new Date().toISOString(),
    plan_items_total: planItems.length,
    plan_items_checked: planItems.filter((x) => x.checked).length,
    findings_count: findings.length,
    findings,
    external_liar_atlas: externalLiarAtlas,
    delta_reprompt: deltaReprompt,
  };
}
