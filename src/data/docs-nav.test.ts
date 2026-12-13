import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { docsNav, flatDocs, neighbours } from './docs-nav.ts';

const synced = fs
  .readdirSync(new URL('../content/docs/', import.meta.url))
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));

test('every synced doc appears exactly once in the nav', () => {
  const slugs = flatDocs().map((d) => d.slug);
  assert.deepEqual([...new Set(slugs)].sort(), [...synced].sort());
  assert.equal(slugs.length, new Set(slugs).size, 'a slug is listed twice');
});

test('the groups are Start, Operate, Reference, Concepts, Internals in that order', () => {
  assert.deepEqual(
    docsNav.map((g) => g.group),
    ['Start', 'Operate', 'Reference', 'Concepts', 'Internals'],
  );
});

test('Getting started is the first page of the first group', () => {
  assert.equal(docsNav[0].items[0].slug, 'getting-started');
});

test('neighbours walks the flat order across groups', () => {
  const flat = flatDocs();
  const first = flat[0].slug;
  const second = flat[1].slug;
  assert.deepEqual(neighbours(first), { prev: undefined, next: second });
  assert.equal(neighbours(second).prev, first);
  const last = flat[flat.length - 1].slug;
  assert.equal(neighbours(last).next, undefined);
});

test('neighbours of an unknown slug has neither', () => {
  assert.deepEqual(neighbours('nope'), { prev: undefined, next: undefined });
});
