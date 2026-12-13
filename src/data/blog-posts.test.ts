import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPosts, curated, releaseSlug } from './blog-posts.ts';
import type { ChangelogRelease } from './changelog.ts';

const releases: ChangelogRelease[] = [
  { version: 'Unreleased', date: null, intro: '', sections: [] },
  { version: '1.1.1', date: '2026-11-30', intro: 'Reached through <code>1.1.1-rc.1</code>; the final tag has the same sources.', sections: [{ heading: 'Security', items: ['a', 'b'] }] },
  { version: '1.1.0', date: '2026-11-28', intro: '', sections: [{ heading: 'Added', items: ['a', 'b', 'c'] }, { heading: 'Fixed', items: ['d'] }] },
];
const lessons = [
  { slug: '49-a-wake-up', title: 'Lesson 49 — A wake-up per message', description: 'With two CPUs the IPC thread…' },
  { slug: '55-a-quickstart', title: 'Lesson 55 — A quickstart you can verify', description: 'Every claim has a command.' },
];
const lessonDates = { '49-a-wake-up': '2026-11-22', '55-a-quickstart': '2026-11-29' };

test('releaseSlug turns a version into a url segment', () => {
  assert.equal(releaseSlug('1.1.1'), 'wsrv-1-1-1');
});

test('buildPosts makes release posts from dated releases only and sorts newest first', () => {
  const posts = buildPosts({ releases, lessons, lessonDates, curated: ['49-a-wake-up', '55-a-quickstart'] });
  assert.deepEqual(posts.map((p) => p.date), ['2026-11-30', '2026-11-29', '2026-11-28', '2026-11-22']);
  assert.ok(!posts.some((p) => p.title.includes('Unreleased')));
  const r = posts[0];
  assert.equal(r.kind, 'release');
  assert.equal(r.href, '/blog/wsrv-1-1-1');
  assert.equal(r.summary, 'Reached through 1.1.1-rc.1; the final tag has the same sources.');
  assert.equal(posts[2].summary, 'Added 3, Fixed 1.'); // no intro: counted from the sections
});

test('curated lessons are engineering posts dated by their first commit and link to the lesson', () => {
  const posts = buildPosts({ releases, lessons, lessonDates, curated: ['49-a-wake-up'] });
  const p = posts.find((x) => x.kind === 'engineering')!;
  assert.equal(p.href, '/learn/49-a-wake-up');
  assert.equal(p.date, '2026-11-22');
  assert.equal(p.title, 'Lesson 49 — A wake-up per message');
});

test('a curated lesson with no known date is an error, never an invented date', () => {
  assert.throws(() => buildPosts({ releases, lessons, lessonDates: {}, curated: ['49-a-wake-up'] }), /49-a-wake-up/);
});

test('the curated list leads with lessons 49 and 55', () => {
  assert.ok(curated[0].startsWith('49-') && curated[1].startsWith('55-'));
});
