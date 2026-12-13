// Pure helpers for the scroll reveals (reveal.ts) and the smoothed word light-up (landing.ts). No DOM, so node:test runs them.

/** Delay for item `index` of a staggered group: `base` plus one `step` each, never more than `cap` ms. */
export const staggerDelay = (index: number, step: number, base = 0, cap = 480): number => Math.min(cap, base + index * step);

/**
 * Delays for items that entered view together. Items with the same parent are staggered in order and the count
 * restarts for each parent, so a card grid cascades while two unrelated blocks do not wait on each other.
 */
export function groupDelays(parents: readonly unknown[], step: number, base = 0, cap = 480): number[] {
  const seen = new Map<unknown, number>();
  return parents.map((p) => {
    const i = seen.get(p) ?? 0;
    seen.set(p, i + 1);
    return staggerDelay(i, step, base, cap);
  });
}

/** Move `cur` toward `target` with time constant `tauMs`; the same result however the time is split into frames. */
export const damp = (cur: number, target: number, dtMs: number, tauMs: number): number =>
  cur + (target - cur) * (1 - Math.exp(-Math.min(dtMs, 100) / tauMs));

/** Only things that start well below the visible area are hidden for a reveal; nothing on screen at load ever flashes. */
export const belowFold = (rectTop: number, viewportHeight: number): boolean => rectTop >= viewportHeight * 0.9;
