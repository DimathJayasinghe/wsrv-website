import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belowFold, damp, groupDelays, staggerDelay } from './reveal-math.ts';

test('staggerDelay: base, then one step per item, never past the cap', () => {
  assert.equal(staggerDelay(0, 70), 0);
  assert.equal(staggerDelay(3, 70), 210);
  assert.equal(staggerDelay(2, 70, 100), 240);
  assert.equal(staggerDelay(50, 70), 480, 'a long list does not make the last item wait seconds');
  assert.equal(staggerDelay(50, 70, 0, 300), 300);
});

test('groupDelays staggers siblings that enter together and restarts per parent', () => {
  const a = {};
  const b = {};
  assert.deepEqual(groupDelays([a, a, b, a], 100), [0, 100, 0, 200]);
  assert.deepEqual(groupDelays([a, a, a], 100, 250), [250, 350, 450]);
  assert.deepEqual(groupDelays([], 100), []);
});

test('damp eases toward the target the same way at any frame rate', () => {
  const one = damp(0, 100, 1000 / 60, 100);
  const two = damp(damp(0, 100, 1000 / 120, 100), 100, 1000 / 120, 100);
  assert.ok(Math.abs(one - two) < 1e-9);
  assert.ok(one > 0 && one < 100);
});

test('damp converges, never overshoots, and survives a stalled frame', () => {
  let x = 0;
  for (let i = 0; i < 120; i++) {
    x = damp(x, 1, 1000 / 60, 110);
    assert.ok(x <= 1);
  }
  assert.ok(Math.abs(1 - x) < 1e-3);
  assert.ok(damp(0, 1, 5000, 110) <= 1);
  assert.equal(damp(0.4, 0.4, 16, 110), 0.4);
});

test('belowFold: only things well under the visible area start hidden', () => {
  assert.equal(belowFold(900, 900), true);
  assert.equal(belowFold(2000, 900), true);
  assert.equal(belowFold(300, 900), false);
  assert.equal(belowFold(-500, 900), false, 'already scrolled past');
  assert.equal(belowFold(0.9 * 900 - 1, 900), false);
});
