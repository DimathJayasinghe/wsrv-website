import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rehypeNameEmptyHeaders } from './rehype-docs.mjs';

const el = (tagName, children = [], properties = {}) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

test('an empty <th> gets visually hidden text so every column has a header name', () => {
  const empty = el('th');
  const blank = el('th', [text('  ')]);
  const named = el('th', [text('Key')]);
  const tree = el('root', [el('table', [el('thead', [el('tr', [named, empty, blank])])])]);
  rehypeNameEmptyHeaders()(tree);
  assert.deepEqual(named.children, [text('Key')]);
  for (const th of [empty, blank]) {
    assert.equal(th.children.length, 1);
    assert.equal(th.children[0].tagName, 'span');
    assert.deepEqual(th.children[0].properties.className, ['sr-only']);
    assert.equal(th.children[0].children[0].value, 'Details');
  }
});

test('a <td> that is empty is left alone', () => {
  const td = el('td');
  rehypeNameEmptyHeaders()(el('root', [el('table', [el('tbody', [el('tr', [td])])])]));
  assert.deepEqual(td.children, []);
});
