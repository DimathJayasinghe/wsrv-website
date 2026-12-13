import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cloakOpacity, copyOpacity, heroProgress, revealProgress, shouldLoadVideo, letterLocal, splitQuote, wordStyle } from './landing-math.ts';

test('heroProgress is how far the hero has scrolled, clamped to 0..1', () => {
  assert.equal(heroProgress(-450, 900), 0.5);
  assert.equal(heroProgress(100, 900), 0);
  assert.equal(heroProgress(-2000, 900), 1);
});

test('copyOpacity fades the hero copy out by half way', () => {
  assert.equal(copyOpacity(0), 1);
  assert.equal(copyOpacity(0.25), 0.5);
  assert.equal(copyOpacity(0.6), 0);
});

test('revealProgress starts when the paragraph top reaches the viewport bottom and ends at 70 percent', () => {
  assert.equal(revealProgress(900, 200, 900), 0);
  assert.equal(revealProgress(-200, 200, 900), 1);
  const mid = revealProgress(450, 200, 900);
  assert.ok(mid > 0 && mid < 1);
});

test('letterLocal lights letters in reading order, none at the start and all at the end', () => {
  const n = 190;
  for (const soft of [1, 6]) {
    for (let i = 0; i < n; i++) {
      assert.equal(letterLocal(0, i, n, soft), 0, `start, letter ${i}`);
      assert.equal(letterLocal(1, i, n, soft), 1, `end, letter ${i}`);
    }
  }
  for (let k = 1; k <= 20; k++) {
    const pr = k / 21;
    for (let i = 1; i < n; i++) assert.ok(letterLocal(pr, i - 1, n, 6) >= letterLocal(pr, i, n, 6), `an earlier letter is never darker (pr ${pr}, letter ${i})`);
  }
});

test('letterLocal carries a soft front: a few letters are part-lit at once, not one hard edge', () => {
  const n = 190;
  const mid = Array.from({ length: n }, (_, i) => letterLocal(0.5, i, n, 6));
  const partial = mid.filter((v) => v > 0 && v < 1).length;
  assert.ok(partial >= 4 && partial <= 7, `part-lit letters: ${partial}`);
  assert.equal(mid[0], 1);
  assert.equal(mid[n - 1], 0);
});

test('wordStyle maps local progress to a grey that never drops below readable contrast', () => {
  assert.deepEqual(wordStyle(0), { color: 'hsl(0 0% 54%)' });
  assert.deepEqual(wordStyle(1), { color: 'hsl(0 0% 100%)' });
  // The dim state must pass WCAG AA (4.5:1) on the black page, at every step (axe flagged the old 20%-opacity state at 1.12:1).
  const lightness = (c: string) => Number(/hsl\(0 0% ([\d.]+)%\)/.exec(c)![1]) / 100;
  const luminance = (l: number) => (l <= 0.03928 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4);
  for (let i = 0; i <= 20; i++) {
    const ratio = (luminance(lightness(wordStyle(i / 20).color)) + 0.05) / 0.05;
    assert.ok(ratio >= 4.5, `step ${i}: contrast ${ratio.toFixed(2)}`);
  }
});

test('splitQuote splits words and marks *emphasised* words as serif', () => {
  assert.deepEqual(splitQuote('a *b c* d'), [
    { text: 'a', serif: false },
    { text: 'b', serif: true },
    { text: 'c', serif: true },
    { text: 'd', serif: false },
  ]);
});

test('shouldLoadVideo only on wide screens with motion allowed, data not saved, and a fast connection', () => {
  const ok = { width: 1280, reducedMotion: false, saveData: false };
  assert.equal(shouldLoadVideo(ok), true);
  assert.equal(shouldLoadVideo({ ...ok, width: 800 }), false);
  assert.equal(shouldLoadVideo({ ...ok, width: 900 }), false);
  assert.equal(shouldLoadVideo({ ...ok, reducedMotion: true }), false);
  assert.equal(shouldLoadVideo({ ...ok, saveData: true }), false);
  assert.equal(shouldLoadVideo({ ...ok, effectiveType: '3g' }), false);
  assert.equal(shouldLoadVideo({ ...ok, effectiveType: '2g' }), false);
  assert.equal(shouldLoadVideo({ ...ok, effectiveType: '4g' }), true);
});

test('cloakOpacity: full at the top, gone before the console reaches the glare, monotonic between', () => {
  assert.equal(cloakOpacity(0), 1);
  assert.equal(cloakOpacity(0.18), 0);
  assert.equal(cloakOpacity(0.6), 0);
  assert.ok(cloakOpacity(0.05) < 1 && cloakOpacity(0.05) > cloakOpacity(0.1) && cloakOpacity(0.1) > 0);
  assert.ok(cloakOpacity(0.18) <= copyOpacity(0.18), 'dust goes before the headline does');
});
