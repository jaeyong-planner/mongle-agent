// engine/lib/frontmatter.js
// Zero-dependency YAML frontmatter parser tailored for KMS Atlas knowledge entries.

function parseScalar(raw) {
  const s = String(raw || '').trim();
  if (s === '' || s === 'null' || s === '~') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if ((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('{') && s.endsWith('}'))) {
    try {
      return JSON.parse(s);
    } catch {
      if (s.startsWith('[') && s.endsWith(']')) {
        const inner = s.slice(1, -1).trim();
        if (!inner) return [];
        return inner.split(',').map((item) => parseScalar(item));
      }
    }
  }
  return s;
}

export function parseFrontmatter(rawMarkdown) {
  const normalized = String(rawMarkdown || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---', 4);
  if (endIdx === -1) {
    return { data: {}, body: normalized };
  }

  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 4).replace(/^\n+/, '');
  const lines = fmBlock.split('\n');
  const data = {};

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      i += 1;
      continue;
    }

    const key = kv[1];
    const rest = kv[2].trim();

    if (rest !== '') {
      data[key] = parseScalar(rest);
      i += 1;
      continue;
    }

    // Parse indented list or nested objects
    const items = [];
    i += 1;
    while (i < lines.length && (/^\s+-/.test(lines[i]) || /^\s{2,}/.test(lines[i]) || !lines[i].trim())) {
      const sub = lines[i];
      if (!sub.trim()) {
        i += 1;
        continue;
      }
      const itemMatch = sub.match(/^\s*-\s*(.*)$/);
      if (itemMatch) {
        const val = itemMatch[1].trim();
        const inlineObj = val.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (inlineObj && !val.startsWith('{')) {
          const obj = { [inlineObj[1]]: parseScalar(inlineObj[2]) };
          i += 1;
          while (i < lines.length && /^\s{4,}[A-Za-z0-9_-]+:/.test(lines[i])) {
            const prop = lines[i].trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
            if (prop) obj[prop[1]] = parseScalar(prop[2]);
            i += 1;
          }
          items.push(obj);
          continue;
        }
        items.push(parseScalar(val));
        i += 1;
        continue;
      }
      i += 1;
    }
    data[key] = items;
  }

  return { data, body };
}
