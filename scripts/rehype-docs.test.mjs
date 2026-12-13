import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rehypeLabelCells, rehypeNameEmptyHeaders } from './rehype-docs.mjs';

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

test('every body cell carries its column header as data-label, so a phone can stack the table as labelled cards', () => {
  const [a, b, c] = [el('td', [text('1')]), el('td', [text('2')]), el('td', [text('3')])];
  const emptyHeader = el('th');
  const tree = el('root', [
    el('table', [
      el('thead', [el('tr', [el('th', [text('You have')]), el('th', [el('code', [text('Go to')])]), emptyHeader])]),
      el('tbody', [el('tr', [a, b, c])]),
    ]),
  ]);
  rehypeNameEmptyHeaders()(tree); // the empty header is named first
  rehypeLabelCells()(tree);
  assert.equal(a.properties.dataLabel, 'You have');
  assert.equal(b.properties.dataLabel, 'Go to');
  assert.equal(c.properties.dataLabel, 'Details');
});

test('a table without a header row is left unlabelled, and extra cells do not get a made-up label', () => {
  const lone = el('td', [text('x')]);
  rehypeLabelCells()(el('root', [el('table', [el('tbody', [el('tr', [lone])])])]));
  assert.equal(lone.properties.dataLabel, undefined);
  const extra = el('td', [text('y')]);
  rehypeLabelCells()(el('root', [el('table', [el('thead', [el('tr', [el('th', [text('A')])])]), el('tbody', [el('tr', [el('td', [text('1')]), extra])])])]));
  assert.equal(extra.properties.dataLabel, undefined);
});
