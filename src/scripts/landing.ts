// Landing page behaviour: hero parallax, console scaling, letter reveal, quickstart tabs, copy buttons,
// and the gated hero video (ADR 0004). One rAF-throttled passive scroll handler. Maths is in landing-math.ts.
import { cloakOpacity, copyOpacity, heroProgress, revealProgress, shouldLoadVideo, letterLocal, wordStyle } from './landing-math';
import { shouldRunCloak } from './cloak-math';
import { damp } from './reveal-math';
import { initReveal } from './reveal';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.getElementById('hero');
const copy = document.getElementById('copy');
const wrap = document.getElementById('dashwrap');
const quote = document.getElementById('words');
const letters = [...document.querySelectorAll<HTMLElement>('#words .l')];
const cloakCanvas = document.getElementById('cloak') as HTMLCanvasElement | null;
const cloakStage = hero?.querySelector<HTMLElement>('.pin') ?? null;

/** Scale the 1024px console panel to its wrapper. */
function scaleConsole() {
  if (wrap) wrap.style.setProperty('--k', String(wrap.clientWidth / 1024));
}

// The sentence lights up letter by letter toward the scroll position, with a short ease so a notched mouse wheel looks as
// smooth as a trackpad. The colour is the only thing that changes (never opacity), and only letters whose step changed are written.
const LIGHT_STEPS = 46; // 47 steps of lightness: no visible banding, far fewer writes
const LIGHT_SOFT = 6; // letters part-lit at once: the front of the wave
const lightColor = Array.from({ length: LIGHT_STEPS + 1 }, (_, s) => wordStyle(s / LIGHT_STEPS).color);
let wordPr = -1;
let wordTarget = 0;
let wordLast = 0;
let wordLoop = false;
const lightStep: number[] = [];
function paintWords(pr: number) {
  const n = letters.length;
  for (let i = 0; i < n; i++) {
    const step = Math.round(letterLocal(pr, i, n, LIGHT_SOFT) * LIGHT_STEPS);
    if (lightStep[i] !== step) {
      lightStep[i] = step;
      letters[i].style.color = lightColor[step];
    }
  }
}
function wordStep(now: number) {
  wordPr = damp(wordPr, wordTarget, wordLast ? now - wordLast : 1000 / 60, 120);
  wordLast = now;
  if (Math.abs(wordTarget - wordPr) < 0.0008) wordPr = wordTarget;
  paintWords(wordPr);
  if (wordPr !== wordTarget) requestAnimationFrame(wordStep);
  else {
    wordLoop = false;
    wordLast = 0;
  }
}

function frame() {
  if (!reduce && hero && copy && wrap) {
    const r = hero.getBoundingClientRect();
    const t = heroProgress(r.top, r.height);
    copy.style.transform = `translate3d(0, ${-200 * t}px, 0)`;
    copy.style.opacity = String(copyOpacity(t));
    wrap.style.transform = `translate3d(0, ${-250 * t}px, 0)`;
    cloakStage?.style.setProperty('--cloak-o', cloakOpacity(t).toFixed(3)); // read by landing.css and cloak.ts
  }
  if (!reduce && quote && letters.length) {
    const r = quote.getBoundingClientRect();
    let pr = revealProgress(r.top, r.height, innerHeight);
    // at the very bottom of the page the last letters must be lit however short the page is
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) pr = 1;
    wordTarget = pr;
    if (wordPr < 0) {
      wordPr = pr; // first frame: show where the page already is, do not animate from nothing
      paintWords(pr);
    } else if (!wordLoop && wordPr !== wordTarget) {
      wordLoop = true;
      requestAnimationFrame(wordStep);
    }
  }
}

let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    frame();
  });
};

scaleConsole();
if (!reduce) document.body.classList.add('reveal');
frame();
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => {
  scaleConsole();
  onScroll();
});

// Quickstart tabs: all panels are visible without JavaScript; here they become tabs.
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((box) => {
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...box.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  if (!tabs.length) return;
  box.setAttribute('data-ready', '');
  const select = (i: number, focus = false) => {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
    });
    panels.forEach((p, j) => (j === i ? p.setAttribute('data-panel', '') : p.removeAttribute('data-panel')));
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length;
      if (e.key === 'ArrowRight') (e.preventDefault(), select((i + 1) % n, true));
      else if (e.key === 'ArrowLeft') (e.preventDefault(), select((i + n - 1) % n, true));
      else if (e.key === 'Home') (e.preventDefault(), select(0, true));
      else if (e.key === 'End') (e.preventDefault(), select(n - 1, true));
    });
  });
  box.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => {
    b.hidden = false;
    let timer: number | undefined;
    b.addEventListener('click', async () => {
      const pre = b.parentElement?.querySelector('pre');
      try {
        await navigator.clipboard.writeText((pre?.innerText ?? '').replace(/\n$/, ''));
        b.textContent = 'Copied';
      } catch {
        b.textContent = 'Press Ctrl+C';
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => (b.textContent = 'Copy'), 1600);
    });
  });
});

// Scroll reveals run once the tabs are built, so a tab strip that only appears with JavaScript is measured in its final place.
initReveal();

// Hero video: inserted after load, only when the gate says so (ADR 0004). No clip exists yet, so the slot is absent.
const slot = document.getElementById('video-slot');
if (slot) {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (shouldLoadVideo({ width: innerWidth, reducedMotion: reduce, saveData: conn?.saveData === true, effectiveType: conn?.effectiveType })) {
    const insert = () => {
      const v = document.createElement('video');
      v.muted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      v.preload = 'none';
      if (slot.dataset.poster) v.poster = slot.dataset.poster;
      for (const [type, src] of [['video/webm', slot.dataset.webm], ['video/mp4', slot.dataset.mp4]] as const) {
        if (!src) continue;
        const s = document.createElement('source');
        s.src = src;
        s.type = type;
        v.appendChild(s);
      }
      slot.replaceWith(v);
    };
    if (document.readyState === 'complete') insert();
    else addEventListener('load', insert, { once: true });
  }
}

// Hero cloak: the glare as a cloud of soft lights that parts around the pointer (cloak.ts). Fetched only when the gate allows it,
// after load and when the browser is idle, so it never competes with the first paint.
if (cloakCanvas && cloakStage && hero) {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (shouldRunCloak({ reducedMotion: reduce, saveData: conn?.saveData === true, effectiveType: conn?.effectiveType })) {
    const boot = () => {
      const run = () =>
        import('./cloak').then((m) => m.startCloak({ canvas: cloakCanvas, stage: cloakStage, hero, glare: hero.querySelector<HTMLElement>('.fallback') }));
      if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1500 });
      else setTimeout(run, 300);
    };
    if (document.readyState === 'complete') boot();
    else addEventListener('load', boot, { once: true });
  }
}
