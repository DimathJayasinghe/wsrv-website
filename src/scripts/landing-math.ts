// Pure helpers for the landing page's scroll effects and the hero video gate (ADR 0004).
// Kept free of the DOM so they can be tested with node:test.

export const clamp = (x: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, x));

/** How far the hero has scrolled: 0 at the top, 1 when its bottom edge reaches the top of the viewport. */
export const heroProgress = (rectTop: number, height: number): number => clamp(-rectTop / height);

/** Hero copy opacity: fully faded by half way through the hero. */
export const copyOpacity = (t: number): number => 1 - clamp(t / 0.5);

/** Hero dust opacity: gone by 18 percent of the hero, before the console rises over the glare and the dots show through it. */
export const cloakOpacity = (t: number): number => 1 - clamp(t / 0.18);

/**
 * Word-reveal progress: starts when the paragraph's top reaches the bottom of the viewport and
 * finishes when its bottom reaches 70 percent of the viewport height.
 */
export const revealProgress = (rectTop: number, rectHeight: number, vh: number): number =>
  clamp((vh - rectTop) / (vh * 0.3 + rectHeight));

/**
 * Progress of letter i of n, so the sentence lights up letter by letter in reading order. `soft` is the width of the
 * front in letters: about that many letters are part-lit at once, which reads as a wave, not a hard edge.
 * At pr = 0 nothing is lit and at pr = 1 every letter is (the front runs `soft` letters past the end).
 */
export const letterLocal = (pr: number, i: number, n: number, soft: number): number => clamp((pr * (n + soft) - i) / soft);

/**
 * Visual state of a letter at local progress 0..1: from --faint grey (#8A8A8A, 5.9:1 on black) up to white.
 * Opacity is never lowered: a dimmed letter must stay readable (WCAG AA), so only the grey changes.
 */
export const wordStyle = (local: number): { color: string } => ({
  color: `hsl(0 0% ${54 + 46 * local}%)`,
});

/** Split text into words; words wrapped in *...* are serif accents. */
export function splitQuote(text: string): { text: string; serif: boolean }[] {
  const out: { text: string; serif: boolean }[] = [];
  let serif = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let word = raw;
    const opens = word.startsWith('*');
    if (opens) {
      serif = true;
      word = word.slice(1);
    }
    const closes = word.endsWith('*');
    if (closes) word = word.slice(0, -1);
    out.push({ text: word, serif });
    if (closes) serif = false;
  }
  return out;
}

export interface VideoEnv {
  width: number;
  reducedMotion: boolean;
  saveData: boolean;
  effectiveType?: string;
}

/** The hero video loads only on wide screens, with motion allowed, data not saved and no slow connection. */
export function shouldLoadVideo(env: VideoEnv): boolean {
  if (env.width <= 900) return false;
  if (env.reducedMotion || env.saveData) return false;
  if (env.effectiveType === '2g' || env.effectiveType === 'slow-2g' || env.effectiveType === '3g') return false;
  return true;
}
