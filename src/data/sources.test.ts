// The hand-written data must agree with the docs synced from the wsrv repo. A release that changes a figure, the version
// or a quoted line fails here until facts.ts and roadmap.ts follow (the site once stayed two releases behind unnoticed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseChangelog } from './changelog.ts';
import { benchRun, echo, evidence, fanout, memory, release } from './facts.ts';
import { roadmap } from './roadmap.ts';

const read = (path: string) => fs.readFileSync(new URL(`../content/${path}`, import.meta.url), 'utf8');
/** One line, without emphasis marks, so a quote may cross a line break or a bold word. */
const flat = (s: string) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ');

const bench = read('pages/benchmarks.md');
const claims = flat(read('pages/evidence.md'));

test('the release is the newest dated one in the synced changelog', () => {
  const newest = parseChangelog(read('pages/changelog.md')).find((r) => r.date !== null);
  assert.deepEqual({ version: release.version, date: release.date }, { version: newest?.version, date: newest?.date });
  assert.ok(release.image.endsWith(`:${release.version}`));
});

test('every evidence figure is in the synced evidence page', () => {
  const e = evidence;
  assert.ok(claims.includes(`${e.autobahnCases.value} cases each, ${e.autobahnFailed.value} FAILED`), 'Autobahn');
  assert.ok(claims.includes(`${e.fuzzTargets.value} libFuzzer targets`), 'fuzz targets');
  assert.ok(claims.includes(`All ${e.limitsEnforced.value} enforced`), 'limits');
  assert.ok(claims.includes(`${e.lineCoveragePct.value} % of lines`), 'coverage');
  assert.ok(claims.includes(`${e.threatModelRows.value} rows.`), 'threat model');
  assert.ok(claims.includes(`Overall grade ${e.tlsGrade.value},`), 'TLS grade');
  assert.ok(claims.includes(`${e.soakHours.value} hours on the release image`), 'soak');
});

test('every dated evidence figure carries a date the evidence page gives', () => {
  for (const key of ['autobahnCases', 'lineCoveragePct', 'tlsGrade', 'soakHours'] as const) {
    assert.ok(claims.includes(evidence[key].asOf), `${key}: ${evidence[key].asOf}`);
  }
});

test('every benchmark figure is in the synced benchmark tables', () => {
  const nf = new Intl.NumberFormat('en-US');
  const rows = bench.split('\n').filter((l) => l.startsWith('|'));
  const has = (cells: string[], what: string) => assert.ok(rows.some((r) => cells.every((c) => r.includes(c))), `${what}: ${cells.join(' ')}`);
  for (const cpu of ['cpu4', 'cpu1'] as const) {
    for (const [conns, set] of Object.entries(echo[cpu])) {
      for (const [who, p] of Object.entries(set)) {
        has([`| ${conns} | ${nf.format(p.mps)} (${nf.format(p.min)} to ${nf.format(p.max)}) | ${p.p50.toFixed(2)} | ${p.p99.toFixed(2)} |`], `echo ${cpu} ${who}`);
      }
    }
    for (const [subs, set] of Object.entries(fanout[cpu])) {
      for (const [who, p] of Object.entries(set)) has([`| ${subs} | ${p.p50.toFixed(1)} (`, `| ${p.p99.toFixed(1)} |`], `fan-out ${cpu} ${who}`);
    }
  }
  for (const set of Object.values(memory)) {
    for (const [who, p] of Object.entries(set)) has([p.perConnKiB.toFixed(1), String(p.peakMB)], `memory ${who}`);
  }
  assert.ok(bench.includes(benchRun.id4) && bench.includes(benchRun.id1), 'run names');
  assert.ok(bench.includes(benchRun.wsrvBuild.match(/[0-9a-f]{7}/)![0]), 'the commit that was measured');
});

test('every roadmap quote is still in the document it cites', () => {
  const synced: Record<string, string> = {
    'CONTRIBUTING.md': 'pages/contribute.md',
    'docs/RELEASE.md': 'docs/release.md',
    'docs/PROJECT_PLAN.md': 'docs/project-plan.md',
    'docs/DELIVERY.md': 'docs/delivery.md',
  };
  for (const item of roadmap) {
    if (item.source === 'README.md') continue; // the wsrv README is not synced
    assert.ok(synced[item.source], `${item.title}: add ${item.source} to the map`);
    assert.ok(flat(read(synced[item.source])).includes(flat(item.quote)), `${item.title}: the quote is not in ${item.source}`);
  }
});
