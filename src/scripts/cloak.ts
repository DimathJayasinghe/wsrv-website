// The hero cloak: the glare itself, drawn as a cloud of overlapping soft lights that part around the pointer like jelly
// and knit back, and that leans toward the pointer. Canvas 2D under the headline. The physics is in cloak-math.ts; this file owns the canvas, the
// pointer and the frame loop. Rules it keeps: it starts after load, runs only while the hero is on screen and the tab
// is visible, goes idle when everything has settled, caps the pixel ratio, never touches layout inside a frame except
// one rect read after a scroll, and is not created at all for reduced motion, a data saver or a slow connection.
import {
  CLOAK,
  alphaAt,
  consumeSteps,
  createField,
  driftPoint,
  easeToward,
  glowRadius,
  gridStep,
  shouldRunCloak,
  springStep,
  stepField,
  type Field,
  type Pointer,
} from './cloak-math';

const STEP_MS = 1000 / CLOAK.hz;

type Mode = 'drift' | 'pointer' | 'rest';

export interface CloakParts {
  canvas: HTMLCanvasElement;
  /** The element whose box the canvas fills (the sticky stage). */
  stage: HTMLElement;
  /** Observed for visibility. */
  hero: HTMLElement;
  /** The glow layer that leans toward the pointer. */
  glare: HTMLElement | null;
}

export function startCloak({ canvas, stage, hero, glare }: CloakParts): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!shouldRunCloak({ reducedMotion: reduceQuery.matches, saveData: conn?.saveData === true, effectiveType: conn?.effectiveType })) return;

  // the lights take the page's foreground colour, so a token change reaches them
  const fg = getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#fff';

  let width = 0;
  let height = 0;
  let field: Field | null = null;
  let radius = 0;
  let glowR = 0;
  const sprite = makeSprite(fg);

  // pointer in stage px, the eased copy the dots feel, and where the stage sits in the viewport
  let mode: Mode = 'drift';
  let tx = 0;
  let ty = 0;
  let ex = 0;
  let ey = 0;
  let seeded = false;
  let originX = 0;
  let originY = 0;
  let clientX = 0;
  let clientY = 0;
  let originDirty = true;
  const pointer: Pointer = { x: 0, y: 0, vx: 0, vy: 0 };

  let lx = 0;
  let ly = 0;
  let lvx = 0;
  let lvy = 0;
  let shownLx = NaN;
  let shownLy = NaN;

  let visible = true;
  let running = false;
  let raf = 0;
  let last = 0;
  let acc = 0;
  let clock = 0;

  function resize(w: number, h: number) {
    width = Math.round(w);
    height = Math.round(h);
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = gridStep(width, height, coarse);
    field = createField(width, height, step);
    glowR = glowRadius(step);
    radius = CLOAK.radiusFactor * Math.min(width, height);
    originDirty = true;
    draw();
  }

  function draw() {
    const f = field;
    if (!f) return;
    const c = ctx!;
    c.clearRect(0, 0, width, height);
    c.globalCompositeOperation = 'lighter'; // overlapping lights add up to one smooth glare
    for (let i = 0; i < f.n; i++) {
      const a = alphaAt(f, i);
      if (a < 0.002) continue;
      const d = glowR * f.r[i] * 2;
      c.globalAlpha = a;
      c.drawImage(sprite, f.x[i] - d / 2, f.y[i] - d / 2, d, d);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  /** True while any light is still away from home or moving, or the glare is still swinging. */
  function unsettled(): boolean {
    const f = field;
    if (!f) return false;
    for (let i = 0; i < f.n; i++) {
      if (Math.abs(f.x[i] - f.hx[i]) > 0.05 || Math.abs(f.y[i] - f.hy[i]) > 0.05 || Math.abs(f.vx[i]) > 0.01 || Math.abs(f.vy[i]) > 0.01) return true;
    }
    return Math.abs(lx) > 0.05 || Math.abs(ly) > 0.05 || Math.abs(lvx) > 0.01 || Math.abs(lvy) > 0.01;
  }

  function frame(now: number) {
    raf = 0;
    if (!running || !field) return;
    if (faded()) {
      running = false; // scrolled past the dust: nothing to draw until the page comes back up
      return;
    }
    const dt = last ? now - last : STEP_MS;
    last = now;
    if (originDirty) {
      const r = stage.getBoundingClientRect(); // the one layout read, only after a scroll or resize
      originX = r.left;
      originY = r.top;
      originDirty = false;
    }
    if (mode === 'pointer') {
      tx = clientX - originX;
      ty = clientY - originY;
    }
    const s = consumeSteps(acc, dt);
    acc = s.acc;
    for (let n = 0; n < s.steps; n++) {
      clock += STEP_MS;
      if (mode === 'drift') {
        const d = driftPoint(clock, width, height);
        tx = d.x;
        ty = d.y;
      }
      if (!seeded) {
        ex = tx;
        ey = ty;
        seeded = true;
      }
      const nx = easeToward(ex, tx, STEP_MS);
      const ny = easeToward(ey, ty, STEP_MS);
      pointer.vx = nx - ex;
      pointer.vy = ny - ey;
      ex = nx;
      ey = ny;
      pointer.x = ex;
      pointer.y = ey;
      stepField(field, mode === 'rest' ? null : pointer, radius);

      const wantX = mode === 'rest' ? 0 : (ex / width - 0.5) * 2 * CLOAK.leanMax;
      const wantY = mode === 'rest' ? 0 : (ey / height - 0.5) * 2 * CLOAK.leanMax * 0.6;
      [lx, lvx] = springStep(lx, lvx, wantX, CLOAK.leanSpring, CLOAK.leanDamping);
      [ly, lvy] = springStep(ly, lvy, wantY, CLOAK.leanSpring, CLOAK.leanDamping);
    }
    if (s.steps) {
      draw();
      if (glare && (Math.abs(lx - shownLx) > 0.04 || Math.abs(ly - shownLy) > 0.04 || Number.isNaN(shownLx))) {
        glare.style.translate = `${lx.toFixed(2)}px ${ly.toFixed(2)}px`;
        shownLx = lx;
        shownLy = ly;
      }
    }
    if (mode === 'rest' && !unsettled()) {
      running = false; // everything has knit back: stop until the pointer returns
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  /** landing.ts writes --cloak-o on the stage as the hero scrolls; at 0 the cloud is invisible. */
  const faded = () => stage.style.getPropertyValue('--cloak-o') === '0.000';

  function wake() {
    if (running || !visible || document.hidden || !field) return;
    running = true;
    last = 0;
    acc = 0;
    raf = requestAnimationFrame(frame);
  }

  function sleep() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  // -- input: one passive listener per event type on window, no work in the handlers beyond storing numbers
  addEventListener(
    'pointermove',
    (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      mode = 'pointer';
      wake();
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'touch') return;
      clientX = e.clientX;
      clientY = e.clientY;
      mode = 'pointer';
      wake();
    },
    { passive: true },
  );
  const lift = (e: PointerEvent) => {
    if (e.pointerType === 'touch') mode = 'drift'; // a finger has no hover: go back to the breeze
  };
  addEventListener('pointerup', lift, { passive: true });
  addEventListener('pointercancel', lift, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    if (mode === 'pointer') mode = 'rest';
  });
  addEventListener(
    'scroll',
    () => {
      originDirty = true;
      if (!running) wake(); // coming back up to the hero
    },
    { passive: true },
  );

  // -- size, visibility, reduced motion changes
  new ResizeObserver((entries) => {
    const box = entries[0]?.contentRect;
    if (box) resize(box.width, box.height);
  }).observe(stage);

  new IntersectionObserver(
    (entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) wake();
      else sleep();
    },
    { threshold: 0 },
  ).observe(hero);

  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));

  reduceQuery.addEventListener('change', () => {
    if (reduceQuery.matches) {
      sleep();
      ctx.clearRect(0, 0, width, height);
      canvas.classList.remove('is-on');
      stage.classList.remove('has-cloak');
      if (glare) glare.style.translate = '';
    } else {
      canvas.classList.add('is-on');
      stage.classList.add('has-cloak');
      wake();
    }
  });

  canvas.classList.add('is-on');
  stage.classList.add('has-cloak'); // landing.css lowers the plain CSS glow underneath, so the cloud carries the light
  wake();
}

/** One soft light: a smooth bell of the foreground colour, opaque at the centre and fully clear at the edge. */
function makeSprite(color: string): HTMLCanvasElement {
  const size = 128;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const g = sprite.getContext('2d')!;
  const bell = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, a] of [[0, 1], [0.2, 0.92], [0.4, 0.71], [0.6, 0.41], [0.8, 0.13], [1, 0]]) bell.addColorStop(at, `rgba(0,0,0,${a})`); // (1 - u^2)^2: no ring, no edge
  g.fillStyle = bell;
  g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'source-in'; // keep the bell as the alpha, paint it in the page colour
  g.fillStyle = color;
  g.fillRect(0, 0, size, size);
  return sprite;
}
