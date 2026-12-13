import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkLinks } from './check-links.mjs';

function fixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wsrv-links-'));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  return root;
}

test('checkLinks reports a missing page and a missing anchor, and nothing else', () => {
  const dist = fixture({
    'index.html': '<a href="/docs/ok">ok</a><a href="/docs/missing">gone</a><a href="/docs/ok#nope">anchor</a><a href="/docs/ok#here">fine</a><a href="https://example.com/x">ext</a><a href="mailto:a@b.c">m</a><a href="/pagefind/pagefind.js">pf</a>',
    'docs/ok.html': '<h2 id="here">Here</h2><a href="#here">self</a><a href="/">home</a>',
  });
  const { broken } = checkLinks(dist);
  assert.deepEqual(
    broken.map((b) => [b.page, b.href, b.reason]),
    [
      ['/', '/docs/missing', 'missing-page'],
      ['/', '/docs/ok#nope', 'missing-anchor'],
    ],
  );
});

test('checkLinks resolves routes to name.html, name/index.html and real files, ignoring a trailing slash', () => {
  const dist = fixture({
    'index.html': '<a href="/docs">a</a><a href="/learn/">b</a><a href="/rss.xml">c</a><a href="/logos/w.svg">d</a><a href="/docs/adr">e</a>',
    'docs.html': '',
    'learn/index.html': '',
    'rss.xml': '<rss/>',
    'logos/w.svg': '<svg/>',
    'docs/adr/index.html': '',
  });
  assert.deepEqual(checkLinks(dist).broken, []);
});

test('checkLinks checks a same-page anchor, decodes entities and ignores links inside code samples', () => {
  const dist = fixture({
    'index.html': '<h2 id="a-b">x</h2><a href="#a-b">ok</a><a href="#missing">bad</a><a href="/x?y=1&amp;z=2">q</a><pre>&lt;a href="/not-a-link"&gt;</pre>',
    'x.html': '',
  });
  const { broken } = checkLinks(dist);
  assert.deepEqual(broken.map((b) => b.href), ['#missing']);
});

test('checkLinks skips the pagefind folder when scanning pages', () => {
  const dist = fixture({ 'index.html': '', 'pagefind/ui.html': '<a href="/nowhere">x</a>' });
  assert.deepEqual(checkLinks(dist).broken, []);
});

test('checkLinks ignores anchors written inside inline scripts and styles', () => {
  const dist = fixture({
    'index.html': '<script type="module">el.innerHTML=`<a class="x" href="${u(c.url)}">`</script><style>a[href="/nope"]{}</style><a href="/ok">ok</a>',
    'ok.html': '',
  });
  assert.deepEqual(checkLinks(dist).broken, []);
});
