import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inlineMarkdown, parseChangelog } from './changelog.ts';

const sample = `---
title: x
---
<!-- generated banner -->

Intro text before any release.

## [Unreleased]

## [1.1.1] - 2026-11-30

Reached through \`1.1.1-rc.1\` (2026-11-30); the final tag has the same sources.

### Security
- **Fixed a stall** (ADR-0035). See [docs](/docs/release) and \`code\`.
- Second item with a < b.

## [1.1.0] - 2026-11-28

### Added
- One
### Changed
- Two
### Fixed
- Three
`;

test('parseChangelog reads versions and dates from the real heads', () => {
  const rel = parseChangelog(sample);
  assert.deepEqual(rel.map((r) => r.version), ['Unreleased', '1.1.1', '1.1.0']);
  assert.equal(rel[1].date, '2026-11-30');
  assert.equal(rel[0].date, null);
  assert.deepEqual(rel[0].sections, []);
});

test('parseChangelog keeps section headings in order and the paragraph under a version as its intro', () => {
  const [, r111, r110] = parseChangelog(sample);
  assert.deepEqual(r111.sections.map((s) => s.heading), ['Security']);
  assert.deepEqual(r110.sections.map((s) => s.heading), ['Added', 'Changed', 'Fixed']);
  assert.match(r111.intro, /Reached through <code>1\.1\.1-rc\.1<\/code>/);
  assert.equal(r111.sections[0].items.length, 2);
});

test('inlineMarkdown renders bold, code and links and escapes HTML', () => {
  assert.equal(
    inlineMarkdown('**Fixed a stall** (ADR-0035). See [docs](/docs/release) and `code`.'),
    '<strong>Fixed a stall</strong> (ADR-0035). See <a href="/docs/release">docs</a> and <code>code</code>.',
  );
  assert.equal(inlineMarkdown('a < b & <script>'), 'a &lt; b &amp; &lt;script&gt;');
  assert.equal(inlineMarkdown('`a < b` stays code'), '<code>a &lt; b</code> stays code');
});

test('the synced changelog parses to the releases the repo lists', () => {
  const rel = parseChangelog(readFileSync(new URL('../content/pages/changelog.md', import.meta.url), 'utf8'));
  const v = rel.map((r) => r.version);
  assert.ok(v.includes('1.1.1') && v.includes('1.1.0') && v.includes('1.0.0'));
  assert.equal(rel.find((r) => r.version === '1.1.1')!.date, '2026-11-30');
  assert.ok(rel.find((r) => r.version === '1.1.0')!.sections.length >= 3);
});
