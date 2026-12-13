// Landing page behaviour: hero parallax, console scaling, word reveal, quickstart tabs, copy buttons,
// and the gated hero video (ADR 0004). One rAF-throttled passive scroll handler. Maths is in landing-math.ts.
import { copyOpacity, heroProgress, revealProgress, shouldLoadVideo, wordLocal, wordStyle } from './landing-math';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.getElementById('hero');
const copy = document.getElementById('copy');
const wrap = document.getElementById('dashwrap');
const quote = document.getElementById('words');
const words = [...document.querySelectorAll<HTMLElement>('#words .w')];

/** Scale the 1024px console panel to its wrapper. */
function scaleConsole() {
  if (wrap) wrap.style.setProperty('--k', String(wrap.clientWidth / 1024));
}

function frame() {
  if (!reduce && hero && copy && wrap) {
    const r = hero.getBoundingClientRect();
    const t = heroProgress(r.top, r.height);
    copy.style.transform = `translate3d(0, ${-200 * t}px, 0)`;
    copy.style.opacity = String(copyOpacity(t));
    wrap.style.transform = `translate3d(0, ${-250 * t}px, 0)`;
  }
  if (!reduce && quote && words.length) {
    const r = quote.getBoundingClientRect();
    let pr = revealProgress(r.top, r.height, innerHeight);
    // at the very bottom of the page the last words must be lit however short the page is
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) pr = 1;
    words.forEach((w, i) => {
      const s = wordStyle(wordLocal(pr, i, words.length));
      w.style.color = s.color;
    });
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
