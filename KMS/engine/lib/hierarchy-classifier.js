// engine/lib/hierarchy-classifier.js
// 마크다운 문서의 1 -> 1-1 -> 1-1-1 순차 계층 레이블링 및 A~Z 정보 유형(26종) 분류·선행 맥락 복원 엔진

export const INFO_TYPE_POLICIES = Object.freeze({
  A: { name: 'Axiom',         ko: '절대규칙',   expandPreceding: true,  includeParent: true,  maxBacktrack: 3 },
  B: { name: 'Background',    ko: '배경전제',   expandPreceding: false, includeParent: true,  maxBacktrack: 0 },
  C: { name: 'Concept',       ko: '개념정의',   expandPreceding: false, includeParent: false, maxBacktrack: 0 },
  D: { name: 'Decision',      ko: '의사결정',   expandPreceding: true,  includeParent: true,  maxBacktrack: 3 },
  E: { name: 'ErrorLesson',   ko: '장애교훈',   expandPreceding: true,  includeParent: true,  maxBacktrack: 4 },
  F: { name: 'FAQ',           ko: '질의응답',   expandPreceding: false, includeParent: false, maxBacktrack: 0 },
  G: { name: 'Gate',          ko: '검증게이트', expandPreceding: true,  includeParent: true,  maxBacktrack: 5 },
  H: { name: 'Handoff',       ko: '세션인계',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  I: { name: 'Integration',   ko: '연동계약',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  J: { name: 'JobBatch',      ko: '배치작업',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  K: { name: 'KPI',           ko: '성능지표',   expandPreceding: false, includeParent: true,  maxBacktrack: 1 },
  L: { name: 'Legal',         ko: '라이선스',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  M: { name: 'Mapping',       ko: '스키마매핑', expandPreceding: false, includeParent: true,  maxBacktrack: 1 },
  N: { name: 'Notice',        ko: '변경공지',   expandPreceding: false, includeParent: false, maxBacktrack: 0 },
  O: { name: 'Ontology',      ko: '온톨로지',   expandPreceding: false, includeParent: true,  maxBacktrack: 1 },
  P: { name: 'Procedure',     ko: '순차절차',   expandPreceding: true,  includeParent: true,  maxBacktrack: 6 },
  Q: { name: 'QATest',        ko: '품질테스트', expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  R: { name: 'Reference',     ko: '참조표',     expandPreceding: false, includeParent: false, maxBacktrack: 0 },
  S: { name: 'Snippet',       ko: '코드명령',   expandPreceding: true,  includeParent: true,  maxBacktrack: 1 },
  T: { name: 'Term',          ko: '용어사전',   expandPreceding: false, includeParent: false, maxBacktrack: 0 },
  U: { name: 'UISpec',        ko: '화면규칙',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  V: { name: 'Verification',  ko: '실측증거',   expandPreceding: false, includeParent: true,  maxBacktrack: 1 },
  W: { name: 'Workflow',      ko: '워크플로',   expandPreceding: true,  includeParent: true,  maxBacktrack: 5 },
  X: { name: 'Exception',     ko: '예외경계',   expandPreceding: true,  includeParent: true,  maxBacktrack: 2 },
  Y: { name: 'YieldRollback', ko: '롤백복구',   expandPreceding: true,  includeParent: true,  maxBacktrack: 3 },
  Z: { name: 'ZeroTrust',     ko: '보안가드',   expandPreceding: true,  includeParent: true,  maxBacktrack: 3 },
});

const EXPLICIT_NUM_RE = /^(\d+(?:[.-]\d+)*)(?:\.|\))?\s+(.+)$/;
const CONTINUATION_CUE_RE = /(위\s*설정|앞\s*단계|이전\s*단계|선행\s*조건|이\s*상태에서|방금\s*만든|먼저\s*확인한\s*뒤|1-1|1\.1|previous\s+step|prerequisite)/i;

export function classifyInfoType({ docKey = '', docKind = '', heading = '', content = '' } = {}) {
  const h = String(heading || '').toLowerCase();
  const k = String(docKey || '').toUpperCase();
  const kind = String(docKind || '').toLowerCase();
  const body = String(content || '');

  if (/보안\s*점검|시크릿|비밀값|프롬프트\s*인젝션|권한\s*제한|rls|zero\s*trust|secret/.test(h)) return 'Z';
  if (/롤백|되돌리기|복구\s*절차|rollback/.test(h)) return 'Y';
  if (k.startsWith('RULE-') || kind === 'rule' || /가드레일|불변|금지\s*규칙|핵심\s*규칙|guardrail/.test(h)) return 'A';
  if (/체크리스트|출구\s*게이트|완료\s*기준|\bdod\b|수락\s*기준|verification\s*gate|liar/.test(h)) return 'G';
  if (/절차|순서|단계|설치\s*방법|적용\s*순서|실행\s*순서|procedure|step/.test(h)) return 'P';
  if (/예외|경계\s*조건|함정|주의사항|edge\s*case/.test(h) && !k.startsWith('LESSON-') && !k.startsWith('CASE-FAIL-')) return 'X';
  if (k.startsWith('LESSON-') || k.startsWith('CASE-FAIL-') || kind === 'failure' || /상황·증상|근본\s*원인|재발\s*방지|오류\s*원인|실패|postmortem/.test(h)) return 'E';
  if (k.startsWith('ADR-') || /의사결정|옵션\s*비교|선택\s*근거|decision/.test(h)) return 'D';
  if (k.startsWith('PT-') || k.startsWith('WF-') || (kind === 'workflow' && !k.startsWith('PB-')) || /워크플로|라우팅|심볼\s*사슬|workflow|cueatlas/.test(h)) return 'W';
  if (/handoff|인계\s*메모|진행\s*상태/.test(h)) return 'H';
  if (/라이선스|법무|저작권|판권|license/.test(h)) return 'L';
  if (/화면|반응형|레이아웃|디자인\s*규칙|unslop|ui\s*규칙/.test(h)) return 'U';
  if (/테스트\s*시나리오|검증\s*명령|재검증|회귀\s*테스트|qa/.test(h)) return 'Q';
  if (/품질\s*측정|기준선|recall|mrr|벤치마크|kpi|metric/.test(h)) return 'K';
  if (/실측\s*결과|증거|검증\s*결과|evidence/.test(h)) return 'V';
  if (/연동|엔드포인트|api\s*계약|접속|integration/.test(h)) return 'I';
  if (/스키마|테이블\s*정의|필드\s*명세|매핑|schema/.test(h)) return 'M';
  if (/온톨로지|지식\s*그래프|클래스|엣지\s*타입|ontology/.test(h)) return 'O';
  if (k.startsWith('TERM-') || kind === 'glossary' || /용어|약어|사전|glossary/.test(h)) return 'T';
  if (/faq|자주\s*묻는/.test(h)) return 'F';
  if (/변경\s*이력|changelog|릴리스\s*노트/.test(h)) return 'N';
  if (k.startsWith('STORY-') || kind === 'story' || /배경|개요|목적|언제\s*쓰나|사전\s*조건|전제|작업\s*스토리/.test(h)) return 'B';

  const fenceCount = (body.match(/```/g) || []).length;
  if (fenceCount >= 2 && body.length < 1500) return 'S';

  const tableLines = body.split('\n').filter((ln) => ln.trim().startsWith('|')).length;
  if (tableLines >= 4) return 'R';

  if (k.startsWith('CASE-OK-') || kind === 'success') return 'V';
  if (k.startsWith('PB-')) return 'P';
  return 'C';
}

export function createHierarchyTracker() {
  const counters = [0, 0, 0, 0, 0, 0];

  return function trackHeading(level, rawHeadingText, docKey = '', bodyText = '', docKind = '') {
    const depth = Math.min(Math.max(Number(level) || 1, 1), 6);
    const trimmed = String(rawHeadingText || '').trim();
    const explicit = trimmed.match(EXPLICIT_NUM_RE);

    let sectionCode;
    let cleanTitle = trimmed;

    if (explicit) {
      sectionCode = explicit[1].replace(/\./g, '-');
      cleanTitle = explicit[2].trim();
      const parts = sectionCode.split('-').map((n) => parseInt(n, 10) || 1);
      for (let i = 0; i < 6; i += 1) {
        counters[i] = i < parts.length ? parts[i] : 0;
      }
    } else {
      counters[depth - 1] += 1;
      for (let i = depth; i < 6; i += 1) counters[i] = 0;
      const active = [];
      for (let i = 0; i < depth; i += 1) {
        if (counters[i] === 0) counters[i] = 1;
        active.push(counters[i]);
      }
      sectionCode = active.join('-');
    }

    const segments = sectionCode.split('-');
    const parentCode = segments.length > 1 ? segments.slice(0, -1).join('-') : null;
    const siblingSeq = parseInt(segments[segments.length - 1], 10) || 1;
    const infoType = classifyInfoType({ docKey, docKind, heading: trimmed, content: bodyText });
    const hasContinuationCue = CONTINUATION_CUE_RE.test(bodyText);

    return {
      section_code: sectionCode,
      parent_code: parentCode,
      sibling_seq: siblingSeq,
      info_type: infoType,
      clean_title: cleanTitle,
      has_continuation_cue: hasContinuationCue,
    };
  };
}

/**
 * 마크다운 문서를 헤딩 경계 기준으로 파싱해 계층 번호(1-1-1)와 A~Z 유형이 부여된 섹션 배열로 변환합니다.
 */
export function parseMarkdownWithHierarchy(markdown, { docId = 'doc', docKey = '', docKind = '' } = {}) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const rawSections = [];
  let current = null;
  let inFence = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
    }
    const headingMatch = !inFence ? line.match(/^(#{1,6})\s+(.+)$/) : null;
    if (headingMatch) {
      if (current) rawSections.push(current);
      current = {
        level: headingMatch[1].length,
        heading: headingMatch[2].trim(),
        bodyLines: [],
      };
    } else {
      if (!current) {
        if (!line.trim()) continue;
        current = { level: 1, heading: docKey || '개요', bodyLines: [] };
      }
      current.bodyLines.push(line);
    }
  }
  if (current) rawSections.push(current);

  const track = createHierarchyTracker();
  return rawSections
    .map((sec, idx) => {
      const content = sec.bodyLines.join('\n').trim();
      const meta = track(sec.level, sec.heading, docKey, content, docKind);
      return {
        chunk_id: `${docId}::c${String(idx).padStart(2, '0')}`,
        doc_id: docId,
        canonical_key: docKey || docId,
        ord: idx,
        level: sec.level,
        heading: sec.heading,
        content,
        ...meta,
      };
    })
    .filter((sec) => sec.content.length > 0 || sec.level === 1);
}

/**
 * 검색 적중 청크(예: 1-4)에 대해 A~Z 정책 또는 본문 연결어 단서를 기반으로 1-1~1-3 선행 맥락과 부모 헤더를 복원합니다.
 */
export function expandPrecedingContext(hitChunks, allDocChunksMap, { tokenBudget = 4000 } = {}) {
  const assembled = [];
  const seenIds = new Set();
  let usedTokens = 0;

  const estimateTokens = (txt) => Math.ceil(String(txt || '').length * 0.65);

  for (const hit of hitChunks) {
    const docChunks = allDocChunksMap.get(hit.doc_id) || [hit];
    const policy = INFO_TYPE_POLICIES[hit.info_type] || INFO_TYPE_POLICIES.C;
    const shouldExpand = policy.expandPreceding || hit.has_continuation_cue;

    const candidates = [];
    for (const cand of docChunks) {
      if (cand.chunk_id === hit.chunk_id) {
        candidates.push({ ...cand, hit_role: 'direct_hit' });
      } else if (
        (policy.includeParent || shouldExpand) &&
        hit.parent_code &&
        cand.section_code === hit.parent_code
      ) {
        candidates.push({ ...cand, hit_role: 'parent_header' });
      } else if (
        shouldExpand &&
        hit.parent_code &&
        cand.parent_code === hit.parent_code &&
        cand.sibling_seq < hit.sibling_seq &&
        cand.sibling_seq >= Math.max(1, hit.sibling_seq - Math.max(policy.maxBacktrack, 3))
      ) {
        candidates.push({ ...cand, hit_role: 'preceding_step' });
      }
    }

    candidates.sort((a, b) => a.ord - b.ord);

    for (const item of candidates) {
      if (seenIds.has(item.chunk_id)) continue;
      const cost = estimateTokens(`${item.heading} ${item.content}`);
      if (item.hit_role !== 'direct_hit' && usedTokens + cost > tokenBudget) continue;
      seenIds.add(item.chunk_id);
      usedTokens += cost;
      assembled.push(item);
    }
  }

  return { chunks: assembled, estimated_tokens: usedTokens };
}
