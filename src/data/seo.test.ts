import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumbs, jsonLdScript } from './seo.ts';

test('breadcrumbs lists Home, the known parents of the path and the page itself', () => {
  assert.deepEqual(breadcrumbs('/docs/laravel', 'Laravel'), [
    { name: 'Home', path: '/' },
    { name: 'Docs', path: '/docs' },
    { name: 'Laravel' },
  ]);
  assert.deepEqual(breadcrumbs('/docs/adr/0001', 'ADR-0001: C++23 baseline'), [
    { name: 'Home', path: '/' },
    { name: 'Docs', path: '/docs' },
    { name: 'Decision records', path: '/docs/adr' },
    { name: 'ADR-0001: C++23 baseline' },
  ]);
  assert.deepEqual(breadcrumbs('/benchmarks', 'Benchmarks'), [{ name: 'Home', path: '/' }, { name: 'Benchmarks' }]);
  assert.deepEqual(breadcrumbs('/learn/49-x', 'Lesson 49')[1], { name: 'Lessons', path: '/learn' });
});

test('jsonLdScript escapes anything that could close the script tag', () => {
  const out = jsonLdScript({ name: '</script><b>' });
  assert.ok(!out.includes('</script>'));
  assert.equal(JSON.parse(out).name, '</script><b>');
});
