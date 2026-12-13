// Rehype steps for synced docs (see docs/DESIGN_SYSTEM.md, "Prose").
//   rehypeWrapTables: every <table> goes inside <div class="table-wrap"> so wide tables scroll
//                     inside the column instead of widening the page.
//   rehypeNameEmptyHeaders: a header cell with no text (a markdown table written as "| Key | Default | |") gets hidden text
//                     so screen readers can name the column.
//   rehypeLabelCells: every body cell gets its column header as data-label, so on a phone the table can be stacked as
//                     labelled cards instead of hiding columns off to the right.
//   rehypeWrapCode:   every <pre> goes inside <div class="code" data-lang="..."> at build time, so the
//                     copy button the script adds later causes no layout shift.
function wrap(tagName, properties, predicate, decorate) {
  return () => (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === tagName && predicate(child)) {
          return { type: 'element', tagName: 'div', properties: { ...properties, ...(decorate?.(child) ?? {}) }, children: [child] };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}

export const rehypeWrapTables = wrap(
  'table',
  { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'Table' },
  () => true,
);

const langOf = (pre) => {
  if (pre.properties?.dataLanguage) return String(pre.properties.dataLanguage);
  const code = pre.children?.find((c) => c.type === 'element' && c.tagName === 'code');
  const cls = (code?.properties?.className ?? []).find((c) => String(c).startsWith('language-'));
  return cls ? String(cls).slice('language-'.length) : '';
};

export const rehypeWrapCode = wrap(
  'pre',
  { className: ['code'] },
  () => true,
  (pre) => {
    const lang = langOf(pre);
    return lang && !['text', 'plaintext', 'txt'].includes(lang) ? { dataLang: lang } : {};
  },
);

const hasText = (node) => (node.type === 'text' ? node.value.trim() !== '' : (node.children ?? []).some(hasText));

export const rehypeNameEmptyHeaders = () => (tree) => {
  const walk = (node) => {
    for (const child of node.children ?? []) {
      if (child.type !== 'element') continue;
      if (child.tagName === 'th' && !hasText(child)) {
        child.children = [{ type: 'element', tagName: 'span', properties: { className: ['sr-only'] }, children: [{ type: 'text', value: 'Details' }] }];
      } else walk(child);
    }
  };
  walk(tree);
};

const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''));
const kids = (node, tagName) => (node.children ?? []).filter((c) => c.type === 'element' && c.tagName === tagName);

export const rehypeLabelCells = () => (tree) => {
  const walk = (node) => {
    for (const child of node.children ?? []) {
      if (child.type !== 'element') continue;
      if (child.tagName === 'table') {
        const headRow = kids(kids(child, 'thead')[0] ?? { children: [] }, 'tr')[0];
        const labels = headRow ? kids(headRow, 'th').map((th) => textOf(th).replace(/\s+/g, ' ').trim()) : [];
        if (labels.length) {
          for (const body of kids(child, 'tbody')) {
            for (const row of kids(body, 'tr')) {
              [...kids(row, 'td'), ...kids(row, 'th')]
                .sort((x, y) => (row.children.indexOf(x) - row.children.indexOf(y)))
                .forEach((cell, i) => {
                  if (labels[i]) cell.properties = { ...cell.properties, dataLabel: labels[i] };
                });
            }
          }
        }
      }
      walk(child);
    }
  };
  walk(tree);
};
