import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rewriteLinks } from './rewrite-links.mjs';

const REPO = 'https://github.com/DimathJayasinghe/wsrv';
const routes = {
  'docs/LARAVEL.md': '/docs/laravel',
  'docs/GETTING_STARTED.md': '/docs/getting-started',
  'docs/LARAVEL_ECHO.md': '/docs/laravel-echo',
  'bindings/php/README.md': '/docs/php',
  'SECURITY.md': '/community/security',
};
const files = new Set(['tests/autobahn/EXCLUDED.md', 'examples/docker/README.md', 'docs/brand/x.png', 'src/net/poller.hpp']);
const dirs = new Set(['examples/host-worker']);
const ctx = (fromPath) => ({
  fromPath,
  routeFor: (p) => routes[p] ?? null,
  kindOf: (p) => (files.has(p) ? 'file' : dirs.has(p) ? 'dir' : null),
  repoUrl: REPO,
  branch: 'main',
});
const run = (md, from = 'docs/GETTING_STARTED.md') => rewriteLinks(md, ctx(from));

test('a link to a synced doc becomes its route and keeps the anchor', () => {
  const r = run('See [config](LARAVEL.md#2-config).');
  assert.equal(r.markdown, 'See [config](/docs/laravel#2-config).');
  assert.deepEqual(r.errors, []);
});

test('a link to a synced file in another directory resolves through ..', () => {
  assert.equal(run('[php](../bindings/php/README.md)').markdown, '[php](/docs/php)');
});

test('a link to a synced file at the repo root resolves', () => {
  assert.equal(run('[s](../SECURITY.md)', 'docs/RELEASE.md').markdown, '[s](/community/security)');
});

test('a link to an unsynced repo file becomes a GitHub blob URL', () => {
  assert.equal(
    run('[x](../tests/autobahn/EXCLUDED.md)').markdown,
    `[x](${REPO}/blob/main/tests/autobahn/EXCLUDED.md)`,
  );
  assert.equal(run('[x](../examples/docker/README.md)').markdown, `[x](${REPO}/blob/main/examples/docker/README.md)`);
});

test('a link to a directory becomes a GitHub tree URL, trailing slash ignored', () => {
  assert.equal(run('[x](../examples/host-worker)').markdown, `[x](${REPO}/tree/main/examples/host-worker)`);
  assert.equal(run('[x](../examples/host-worker/)').markdown, `[x](${REPO}/tree/main/examples/host-worker)`);
});

test('links are resolved relative to the file they are in', () => {
  assert.equal(run('[e](../LARAVEL_ECHO.md)', 'docs/adr/0042-x.md').markdown, '[e](/docs/laravel-echo)');
});

test('external links, autolinks, same-page anchors and mailto are unchanged', () => {
  const md = '[a](https://example.com/a) <http://localhost:8000> [b](#local-anchor) [c](mailto:a@b.c)';
  const r = run(md);
  assert.equal(r.markdown, md);
  assert.deepEqual(r.errors, []);
});

test('links inside fenced code blocks and inline code are not touched', () => {
  const md = ['```md', '[x](LARAVEL.md)', '```', 'inline `[x](LARAVEL.md)` stays', 'but [y](LARAVEL.md) changes'].join('\n');
  const r = run(md);
  assert.equal(
    r.markdown,
    ['```md', '[x](LARAVEL.md)', '```', 'inline `[x](LARAVEL.md)` stays', 'but [y](/docs/laravel) changes'].join('\n'),
  );
});

test('an unresolvable target is one error with its line and the link, markdown unchanged', () => {
  const md = 'first line\nsee [gone](../nope/missing.md) here';
  const r = run(md);
  assert.equal(r.markdown, md);
  assert.equal(r.errors.length, 1);
  assert.equal(r.errors[0].line, 2);
  assert.equal(r.errors[0].link, '../nope/missing.md');
});

test('a target that leaves the repository is an error', () => {
  const r = run('[x](../../outside.md)');
  assert.equal(r.errors.length, 1);
});

test('an image in the repo points at the raw file so it can render', () => {
  assert.equal(
    run('![logo](../docs/brand/x.png)').markdown,
    '![logo](https://raw.githubusercontent.com/DimathJayasinghe/wsrv/main/docs/brand/x.png)',
  );
});

test('a link title is kept', () => {
  assert.equal(run('[x](LARAVEL.md "the guide")').markdown, '[x](/docs/laravel "the guide")');
});

test('several links on one line are all rewritten', () => {
  assert.equal(
    run('[a](LARAVEL.md) and [b](../src/net/poller.hpp)').markdown,
    `[a](/docs/laravel) and [b](${REPO}/blob/main/src/net/poller.hpp)`,
  );
});

test('a known-wrong upstream anchor is corrected for a synced doc and left alone elsewhere', () => {
  const fixes = { 'docs/LARAVEL.md#config': '2-config' };
  const withFixes = (md) => rewriteLinks(md, { ...ctx('docs/GETTING_STARTED.md'), anchorFixes: fixes });
  assert.equal(withFixes('See [c](LARAVEL.md#config).').markdown, 'See [c](/docs/laravel#2-config).');
  assert.equal(withFixes('See [c](LARAVEL.md#other).').markdown, 'See [c](/docs/laravel#other).');
  assert.equal(withFixes('See [c](LARAVEL_ECHO.md#config).').markdown, 'See [c](/docs/laravel-echo#config).');
});
