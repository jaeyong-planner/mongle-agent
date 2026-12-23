// engine/lib/colloquial-expander.js
// 비전문가 생활어·증상 질문을 정규 기술 토큰과 심볼([[PT-*]])로 매핑하는 결정적 확장기

function isAsciiWord(term) {
  return /^[A-Za-z0-9_.-]+$/.test(term);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function termPresentInQuery(term, queryLower) {
  const t = String(term || '').trim().toLowerCase();
  if (!t) return false;
  if (isAsciiWord(t)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(t)}(?![a-z0-9])`, 'i');
    return re.test(queryLower);
  }
  // 비ASCII 1글자 단어는 조사·부사 오탐을 유발하므로 2글자 이상만 허용
  if (t.length < 2) return false;
  return queryLower.includes(t);
}

export function expandColloquialQuery(rawQuery, lexiconEntries = []) {
  const q = String(rawQuery || '').trim();
  if (!q) {
    return {
      raw_query: '',
      expanded_query: '',
      added_tokens: [],
      matched_aliases: [],
      hint_symbols: [],
      hint_doc_keys: [],
    };
  }

  const qLower = q.toLowerCase();
  const matchedAliases = [];
  const addedTokens = [];
  const seenTokens = new Set();
  const hintSymbols = new Set();
  const hintDocKeys = new Set();

  for (const entry of lexiconEntries) {
    if (entry.enabled === false) continue;
    const alias = String(entry.alias_term || '').trim();
    if (!termPresentInQuery(alias, qLower)) continue;

    matchedAliases.push({
      alias,
      concept: entry.canonical_concept,
      sym: entry.target_sym_id || null,
      doc_key: entry.target_doc_key || null,
      preferred_type: entry.preferred_type || 'C',
    });

    if (entry.target_sym_id) hintSymbols.add(entry.target_sym_id);
    if (entry.target_doc_key) hintDocKeys.add(entry.target_doc_key);

    for (const tok of entry.canonical_tokens || []) {
      const tokClean = String(tok || '').trim();
      const tokLower = tokClean.toLowerCase();
      if (!tokClean || seenTokens.has(tokLower)) continue;
      if (termPresentInQuery(tokClean, qLower)) continue;
      seenTokens.add(tokLower);
      addedTokens.push(tokClean);
    }
  }

  const expandedQuery = addedTokens.length > 0 ? `${q} ${addedTokens.join(' ')}` : q;

  return {
    raw_query: q,
    expanded_query: expandedQuery,
    added_tokens: addedTokens,
    matched_aliases: matchedAliases,
    hint_symbols: Array.from(hintSymbols),
    hint_doc_keys: Array.from(hintDocKeys),
  };
}
