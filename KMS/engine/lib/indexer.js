// engine/lib/indexer.js
// Scans knowledge/**/*.md, resolves canonical keys, classifies 1-1-1 & A~Z types, builds graph & timeline, and runs contextual search.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { parseFrontmatter } from './frontmatter.js';
import {
  INFO_TYPE_POLICIES,
  parseMarkdownWithHierarchy,
  expandPrecedingContext,
} from './hierarchy-classifier.js';
import { expandColloquialQuery } from './colloquial-expander.js';

export const ALLOWED_EDGE_KINDS = new Set([
  'supersedes',
  'fixes',
  'prevents',
  'requires',
  'uses_pattern',
  'derived_from',
  'cites',
]);

export const KIND_META = Object.freeze({
  rule:     { label: '절대 규칙 (Rule)',       en: 'Rule',     defaultType: 'A' },
  workflow: { label: '프로세스·워크플로 (SOP)', en: 'Workflow', defaultType: 'W' },
  story:    { label: '작업 스토리 (Story/ADR)', en: 'Story',    defaultType: 'B' },
  success:  { label: '성공 케이스 (Success)',   en: 'Success',  defaultType: 'V' },
  failure:  { label: '실패 케이스 (Failure)',   en: 'Failure',  defaultType: 'E' },
  glossary: { label: '용어 사전 (Glossary)',    en: 'Glossary', defaultType: 'T' },
});

function walkMarkdownFiles(dir, rootDir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full, rootDir));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push({
        fullPath: full,
        relPath: path.relative(rootDir, full).replace(/\\/g, '/'),
      });
    }
  }
  return results.sort((a, b) => a.relPath.localeCompare(b.relPath));
}

function inferKindFromPath(relPath, id = '') {
  const p = relPath.toLowerCase();
  const k = String(id).toUpperCase();
  if (p.includes('/rules/') || k.startsWith('RULE-')) return 'rule';
  if (p.includes('/workflows/') || k.startsWith('WF-') || k.startsWith('PB-') || k.startsWith('PT-')) return 'workflow';
  if (p.includes('/stories/') || k.startsWith('STORY-') || k.startsWith('ADR-')) return 'story';
  if (p.includes('/cases/success/') || k.startsWith('CASE-OK-')) return 'success';
  if (p.includes('/cases/failure/') || k.startsWith('CASE-FAIL-') || k.startsWith('LESSON-')) return 'failure';
  if (p.includes('/glossary/') || k.startsWith('TERM-')) return 'glossary';
  return 'story';
}

function isDocActive(doc, todayIso) {
  if (doc.status && doc.status !== 'active') return false;
  if (doc.superseded_by) return false;
  if (doc.valid_to && String(doc.valid_to) < todayIso) return false;
  return true;
}

export function loadConfig(workspaceRoot) {
  const cfgPath = path.join(workspaceRoot, 'atlas.config.json');
  const raw = fs.readFileSync(cfgPath, 'utf8');
  return JSON.parse(raw);
}

export function buildKnowledgeIndex(workspaceRoot) {
  const config = loadConfig(workspaceRoot);
  const knowledgeRoot = path.join(workspaceRoot, config.knowledgeDir || 'knowledge');
  const lexiconPath = path.join(workspaceRoot, config.lexiconFile || 'registry/colloquial-lexicon.json');
  const projectsPath = path.join(workspaceRoot, config.projectsFile || 'registry/projects.json');

  const lexiconData = fs.existsSync(lexiconPath)
    ? JSON.parse(fs.readFileSync(lexiconPath, 'utf8'))
    : { aliases: [], doc_edges: [] };
  const projectsData = fs.existsSync(projectsPath)
    ? JSON.parse(fs.readFileSync(projectsPath, 'utf8'))
    : { projects: [] };

  const files = walkMarkdownFiles(knowledgeRoot, workspaceRoot);
  const todayIso = new Date().toISOString().slice(0, 10);

  // Pass 1: Read docs and detect duplicate active doc_key (mirrors SQL 018 collision resolution)
  const rawDocs = files.map((file) => {
    const content = fs.readFileSync(file.fullPath, 'utf8');
    const { data, body } = parseFrontmatter(content);
    const basename = path.basename(file.relPath, '.md');
    const rawKey = String(data.id || basename).trim();
    const docId = file.relPath.replace(/\.md$/i, '');
    const kind = String(data.kind || inferKindFromPath(file.relPath, rawKey)).toLowerCase();
    const sha256 = crypto.createHash('sha256').update(content).digest('hex');

    const doc = {
      doc_id: docId,
      raw_key: rawKey,
      canonical_key: rawKey,
      title: String(data.title || rawKey),
      kind,
      project: String(data.project || config.defaultProject || 'my-project'),
      stage: String(data.stage || 'implementation'),
      occurred_at: String(data.occurred_at || data.valid_from || todayIso),
      valid_from: String(data.valid_from || todayIso),
      valid_to: data.valid_to ? String(data.valid_to) : null,
      superseded_by: data.superseded_by ? String(data.superseded_by) : null,
      status: String(data.status || 'active'),
      foundation: Boolean(data.foundation),
      git_commit: data.git_commit ? String(data.git_commit) : '',
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      frontmatter_edges: Array.isArray(data.edges) ? data.edges : [],
      source_path: file.relPath,
      sha256,
      body,
    };
    doc.active = isDocActive(doc, todayIso);
    return doc;
  });

  // Duplicate active key detection & deterministic hash suffix fallback
  const activeKeyCounts = new Map();
  for (const d of rawDocs) {
    if (!d.active) continue;
    activeKeyCounts.set(d.raw_key, (activeKeyCounts.get(d.raw_key) || 0) + 1);
  }
  const keyCollisions = [];
  for (const d of rawDocs) {
    if (d.active && (activeKeyCounts.get(d.raw_key) || 0) > 1) {
      const suffix = crypto.createHash('md5').update(d.doc_id).digest('hex').slice(0, 6);
      d.canonical_key = `${d.raw_key}__${suffix}`;
      keyCollisions.push({ raw_key: d.raw_key, resolved_key: d.canonical_key, source_path: d.source_path });
    }
  }

  // Pass 2: Hierarchical 1-1-1 chunking & A~Z info_type classification
  const allChunks = [];
  const docSummaries = [];
  const edgeMap = new Map();

  const registerEdge = (from, to, rel, note = '') => {
    if (!from || !to || !ALLOWED_EDGE_KINDS.has(rel)) return;
    const dedup = `${from}|${to}|${rel}`;
    if (!edgeMap.has(dedup)) {
      edgeMap.set(dedup, { from, to, rel, note });
    }
  };

  for (const seedEdge of lexiconData.doc_edges || []) {
    registerEdge(seedEdge.from_doc_key, seedEdge.to_doc_key, seedEdge.edge_kind, seedEdge.evidence_note || '');
  }

  for (const d of rawDocs) {
    const chunks = parseMarkdownWithHierarchy(d.body, {
      docId: d.doc_id,
      docKey: d.canonical_key,
      docKind: d.kind,
    });

    for (const c of chunks) {
      c.project = d.project;
      c.doc_kind = d.kind;
      c.doc_title = d.title;
      c.occurred_at = d.occurred_at;
      c.stage = d.stage;
      c.foundation = d.foundation;
      c.active = d.active;
      c.tags = d.tags;
      allChunks.push(c);
    }

    for (const e of d.frontmatter_edges) {
      if (e && typeof e === 'object') {
        registerEdge(d.canonical_key, e.to || e.target, e.kind || e.rel, e.note || e.evidence_note || '');
      }
    }

    const typeSet = Array.from(new Set(chunks.map((c) => c.info_type)));
    const primaryType = typeSet[0] || KIND_META[d.kind]?.defaultType || 'C';

    docSummaries.push({
      doc_id: d.doc_id,
      canonical_key: d.canonical_key,
      raw_key: d.raw_key,
      title: d.title,
      kind: d.kind,
      project: d.project,
      stage: d.stage,
      occurred_at: d.occurred_at,
      valid_from: d.valid_from,
      valid_to: d.valid_to,
      superseded_by: d.superseded_by,
      status: d.status,
      active: d.active,
      foundation: d.foundation,
      git_commit: d.git_commit,
      tags: d.tags,
      source_path: d.source_path,
      sha256: d.sha256,
      primary_type: primaryType,
      info_types: typeSet,
      chunk_count: chunks.length,
      excerpt: d.body.replace(/^#+\s+.*$/gm, '').replace(/\s+/g, ' ').trim().slice(0, 220),
      body: d.body,
    });
  }

  const edges = Array.from(edgeMap.values());

  // Attach 1-hop edges to docs and chunks
  for (const d of docSummaries) {
    d.edges = edges.filter((e) => e.from === d.canonical_key || e.to === d.canonical_key);
  }
  for (const c of allChunks) {
    c.connected_edges = edges.filter((e) => e.from === c.canonical_key || e.to === c.canonical_key);
  }

  // Aggregate projects (registered + discovered in knowledge docs)
  const projectMap = new Map();
  for (const p of projectsData.projects || []) {
    projectMap.set(p.id, { ...p, stats: { total: 0, story: 0, success: 0, failure: 0, workflow: 0, rule: 0, glossary: 0, foundation: 0 } });
  }
  for (const d of docSummaries) {
    if (!projectMap.has(d.project)) {
      projectMap.set(d.project, {
        id: d.project,
        name: d.project,
        status: 'active',
        started_at: d.occurred_at.slice(0, 10),
        summary: '지식 문서에서 자동 발견된 프로젝트입니다.',
        repo: '',
        inherited_foundation: [],
        stats: { total: 0, story: 0, success: 0, failure: 0, workflow: 0, rule: 0, glossary: 0, foundation: 0 },
      });
    }
    const proj = projectMap.get(d.project);
    proj.stats.total += 1;
    if (proj.stats[d.kind] !== undefined) proj.stats[d.kind] += 1;
    if (d.foundation) proj.stats.foundation += 1;
  }

  // Chronological timeline
  const timeline = [...docSummaries]
    .sort((a, b) => String(b.occurred_at).localeCompare(String(a.occurred_at)))
    .map((d) => ({
      occurred_at: d.occurred_at,
      project: d.project,
      stage: d.stage,
      kind: d.kind,
      canonical_key: d.canonical_key,
      title: d.title,
      primary_type: d.primary_type,
      foundation: d.foundation,
      git_commit: d.git_commit,
      excerpt: d.excerpt,
      edges: d.edges,
    }));

  return {
    meta: {
      atlas_name: config.atlasName || 'KMS Atlas',
      tagline: config.tagline || '',
      built_at: new Date().toISOString(),
      doc_count: docSummaries.length,
      active_doc_count: docSummaries.filter((d) => d.active).length,
      chunk_count: allChunks.length,
      alias_count: (lexiconData.aliases || []).length,
      edge_count: edges.length,
      project_count: projectMap.size,
      foundation_count: docSummaries.filter((d) => d.foundation && d.active).length,
      key_collisions: keyCollisions,
      trinity: config.trinity || {},
    },
    policies: INFO_TYPE_POLICIES,
    aliases: lexiconData.aliases || [],
    projects: Array.from(projectMap.values()),
    docs: docSummaries,
    chunks: allChunks,
    edges,
    timeline,
  };
}

/**
 * Zero-DB Contextual Search Engine:
 * 1) Colloquial alias expansion (LESSON-034)
 * 2) Scored active-chunk retrieval (heading + tokens + doc_key hint + project filter)
 * 3) Preceding context expansion (1-4 -> 1-1~1-3 + parent header via A~Z INFO_TYPE_POLICIES)
 * 4) 1-hop connected edges attached
 */
export function searchAtlas(index, rawQuery, { project = null, kind = null, infoType = null, topK = 6, tokenBudget = 4000 } = {}) {
  const queryMeta = expandColloquialQuery(rawQuery, index.aliases || []);
  const expanded = queryMeta.expanded_query.trim();
  const terms = expanded
    .toLowerCase()
    .split(/[\s,./()[\]{}|:;!?]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const hintDocs = new Set(queryMeta.hint_doc_keys || []);
  const scored = [];

  for (const chunk of index.chunks || []) {
    if (!chunk.active) continue;
    if (project && chunk.project !== project) continue;
    if (kind && chunk.doc_kind !== kind) continue;
    if (infoType && chunk.info_type !== infoType) continue;

    const hayTitle = `${chunk.canonical_key} ${chunk.doc_title} ${chunk.heading} ${(chunk.tags || []).join(' ')}`.toLowerCase();
    const hayBody = `${chunk.content || ''}`.toLowerCase();

    let score = 0;
    let matchedTerms = 0;

    if (rawQuery && hayTitle.includes(rawQuery.toLowerCase())) score += 8;
    if (hintDocs.has(chunk.canonical_key)) score += 6;

    for (const term of terms) {
      const inTitle = hayTitle.includes(term);
      const inBody = hayBody.includes(term);
      if (inTitle) {
        score += 3.5;
        matchedTerms += 1;
      } else if (inBody) {
        score += 1.5;
        matchedTerms += 1;
      }
    }

    // Prefer procedure/gate/error chunks when query hints match
    if (score > 0 && (matchedTerms >= 1 || hintDocs.has(chunk.canonical_key))) {
      scored.push({ chunk, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.chunk.canonical_key.localeCompare(b.chunk.canonical_key) || a.chunk.ord - b.chunk.ord);
  const directHits = scored.slice(0, topK).map((s) => ({ ...s.chunk, score: Number(s.score.toFixed(2)) }));

  const docChunksMap = new Map();
  for (const c of index.chunks || []) {
    if (!docChunksMap.has(c.doc_id)) docChunksMap.set(c.doc_id, []);
    docChunksMap.get(c.doc_id).push(c);
  }

  const expandedResult = expandPrecedingContext(directHits, docChunksMap, { tokenBudget });
  return {
    query_meta: queryMeta,
    direct_hit_count: directHits.length,
    chunks: expandedResult.chunks,
    estimated_tokens: expandedResult.estimated_tokens,
  };
}
