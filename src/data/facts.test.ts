import { test } from 'node:test';
import assert from 'node:assert/strict';
import { echo, evidence, fanout, memory, pctFewer, ratio, release, compareRows } from './facts.ts';

test('ratio divides and rounds to two decimals', () => {
  assert.equal(ratio(192036, 100582), 1.91);
  assert.equal(ratio(192036, 112610), 1.71);
});

test('pctFewer is how many percent self is below other, rounded', () => {
  assert.equal(pctFewer(99287, 112135), 11); // 1 CPU, 512 connections, vs Workerman
  assert.equal(pctFewer(99287, 126032), 21); // vs Swoole
  assert.equal(pctFewer(100428, 134664), 25); // 1 CPU, 64 connections, vs Swoole
});

test('benchmark figures match docs/BENCHMARKS.md', () => {
  assert.equal(echo.cpu4[512].wsrv?.mps, 192036);
  assert.equal(echo.cpu1[512].swoole?.mps, 126032);
  assert.equal(fanout.cpu4[5000].wsrv.p50, 31.1);
  assert.equal(fanout.cpu4[5000].reverb.p50, 89.5);
  assert.equal(memory[10000].wsrv.perConnKiB, 8.3);
  assert.equal(memory[10000].reverb.perConnKiB, 20.5);
});

test('Reverb has no echo figures (the Pusher protocol has no echo)', () => {
  assert.equal(echo.cpu4[512].reverb, undefined);
  assert.equal(echo.cpu1[64].reverb, undefined);
});

test('the release is 1.3.0 from 2026-12-25', () => {
  assert.equal(release.version, '1.3.0');
  assert.equal(release.date, '2026-12-25');
});

test('every evidence entry names its source and date', () => {
  for (const [key, entry] of Object.entries(evidence)) {
    assert.ok(entry.source.length > 0, `${key} has no source`);
    assert.match(entry.asOf, /^\d{4}-\d{2}-\d{2}$/, `${key} has no date`);
  }
  assert.equal(evidence.autobahnCases.value, 517);
  assert.equal(evidence.autobahnFailed.value, 0);
  assert.equal(evidence.fuzzTargets.value, 19);
  assert.equal(evidence.threatModelRows.value, 28);
});

test('compareRows computes every ratio from the raw figures and keeps the rows where wsrv loses', () => {
  const rows = compareRows();
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));

  const echo4 = byId['echo-4cpu-512'];
  assert.equal(echo4.vsBest, ratio(192036, 112610)); // wsrv over the best other, higher is better
  assert.equal(echo4.verdict, 'ahead');
  assert.equal(echo4.bestOther, 'swoole');

  const echo1 = byId['echo-1cpu-512'];
  assert.equal(echo1.vsBest, ratio(99287, 126032));
  assert.equal(echo1.verdict, 'behind'); // the single-CPU deficit is shown, not hidden
  assert.equal(echo1.bestOther, 'swoole');

  const fan4 = byId['fanout-4cpu-5000'];
  assert.equal(fan4.vsBest, ratio(52.2, 31.1)); // lower is better: best other over wsrv
  assert.equal(fan4.verdict, 'ahead');
  assert.equal(fan4.values.reverb, 89.5);

  assert.equal(byId['fanout-1cpu-5000'].verdict, 'level');
  assert.equal(echo4.values.reverb, undefined); // Reverb was not run in the echo test
});
