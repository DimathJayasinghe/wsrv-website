// Pure physics for the hero "cloak": a cloud of soft lights that part around the pointer like jelly and knit back.
// No DOM here, so node:test can run it (cloak-math.test.ts). The canvas and the pointer live in cloak.ts.
// The model is the prompt the owner supplied (home position, a push inside a radius, a spring back, friction, alpha from
// how far a dot is from home), tuned softer: less friction so a released dot overshoots, and a moving pointer drags dots
// along. Everything advances in fixed 60 Hz steps so a 120 Hz screen does not run the physics twice as fast.

export const CLOAK = {
  /** Pointer reach as a share of the shorter side of the stage (the spec's 0.34). */
  radiusFactor: 0.34,
  /** Grid step = shorter side / divisor, never below minStep (spec: 22; finer here so the lights blend into a smooth glare). */
  divisor: 30,
  minStep: 9,
  /** Step multiplier on touch screens, to keep the field small. */
  coarseFactor: 1.35,
  push: 4.2,
  spring: 0.024,
  /** The spec uses 0.86. A damping ratio near 0.3 (this value) lets a released dot swing past home once: jelly. */
  damping: 0.905,
  /** How much of the pointer's own velocity a dot picks up, so a swipe sweeps dust along. */
  drag: 0.05,
  maxSpeed: 14,
  /** A light fades out once it is this many px from home (spec: 70). Shorter here: the cloud is soft, so the parting must read. */
  reach: 56,
  /** Opacity of one light at home in the brightest part of the glare. Many overlap, so each is faint: the headline sits on top. */
  maxAlpha: 0.05,
  /** Each light is drawn this many grid steps wide (radius), so neighbours overlap and no grid shows. */
  glowOverlap: 1.9,
  pointerEase: 0.16,
  /** Size factor of a light, so the cloud is not perfectly even. */
  rMin: 0.85,
  rMax: 1.25,
  /** Dots whose glare weight is below this are not created at all. */
  minWeight: 0.04,
  hz: 60,
  /** After a stall (a hidden tab), run at most this many steps instead of fast-forwarding. */
  maxSteps: 4,
  /** The glare leans toward the pointer: a spring too, so it trails and settles. */
  leanSpring: 0.014,
  leanDamping: 0.92,
  leanMax: 26,
} as const;

const STEP_MS = 1000 / CLOAK.hz;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Radius in px of one light for a given grid step. Always well over one step, so the lights blend into a single glare. */
export const glowRadius = (step: number): number => step * CLOAK.glowOverlap;

export function gridStep(width: number, height: number, coarse: boolean): number {
  const base = Math.max(CLOAK.minStep, Math.min(width, height) / CLOAK.divisor);
  return coarse ? base * CLOAK.coarseFactor : base;
}

/**
 * How much dust the glare carries at a point of the stage (0..1, coordinates as shares of width and height).
 * One soft ellipse over the place where the CSS glow in landing.css is brightest. It does not need to match the
 * gradient exactly: the CSS glow sits underneath and this decides where the dust is visible.
 */
export function glowWeight(nx: number, ny: number): number {
  const d = Math.hypot((nx - 0.5) / 0.4, (ny - 0.4) / 0.3);
  const t = clamp01(1 - d);
  return t * t * (3 - 2 * t);
}

/** A small deterministic generator, so the same screen always gets the same dots. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Struct of arrays: one pass over typed arrays per step, no per-dot objects, no garbage. */
export interface Field {
  n: number;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  hx: Float32Array;
  hy: Float32Array;
  r: Float32Array;
  w: Float32Array;
}

export function createField(width: number, height: number, step: number): Field {
  const cols = Math.max(1, Math.floor(width / step));
  const rows = Math.max(1, Math.floor(height / step));
  const offX = (width - cols * step) / 2 + step / 2;
  const offY = (height - rows * step) / 2 + step / 2;
  const cap = cols * rows;
  const f: Field = {
    n: 0,
    x: new Float32Array(cap),
    y: new Float32Array(cap),
    vx: new Float32Array(cap),
    vy: new Float32Array(cap),
    hx: new Float32Array(cap),
    hy: new Float32Array(cap),
    r: new Float32Array(cap),
    w: new Float32Array(cap),
  };
  const rand = mulberry32(0x5eed1e55);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const hx = offX + col * step;
      const hy = offY + row * step;
      const w = glowWeight(hx / width, hy / height);
      const r = CLOAK.rMin + rand() * (CLOAK.rMax - CLOAK.rMin); // drawn for every cell so a dot keeps its size when others are filtered
      if (w < CLOAK.minWeight) continue;
      const i = f.n++;
      f.x[i] = f.hx[i] = hx;
      f.y[i] = f.hy[i] = hy;
      f.r[i] = r;
      f.w[i] = w;
    }
  }
  return f;
}

/** The pointer: position in stage px, and its velocity in px per physics step. */
export interface Pointer {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Advance every dot by one fixed step. `radius` is the pointer's reach in px. Pass null when no pointer is present. */
export function stepField(f: Field, p: Pointer | null, radius: number): void {
  const { x, y, vx, vy, hx, hy } = f;
  const { push, spring, damping, drag, maxSpeed } = CLOAK;
  for (let i = 0; i < f.n; i++) {
    let ax = (hx[i] - x[i]) * spring;
    let ay = (hy[i] - y[i]) * spring;
    if (p) {
      const dx = x[i] - p.x;
      const dy = y[i] - p.y;
      const d = Math.hypot(dx, dy);
      if (d < radius) {
        const k = 1 - d / radius;
        const fall = k * k;
        if (d > 1e-6) {
          ax += (dx / d) * fall * push;
          ay += (dy / d) * fall * push;
        }
        ax += p.vx * fall * drag;
        ay += p.vy * fall * drag;
      }
    }
    let nvx = (vx[i] + ax) * damping;
    let nvy = (vy[i] + ay) * damping;
    const speed = Math.hypot(nvx, nvy);
    if (speed > maxSpeed) {
      nvx *= maxSpeed / speed;
      nvy *= maxSpeed / speed;
    }
    vx[i] = nvx;
    vy[i] = nvy;
    x[i] += nvx;
    y[i] += nvy;
  }
}

/** Opacity of light i: full at home, linearly gone at `reach` px away, scaled by how strong the glare is there. */
export function alphaAt(f: Field, i: number): number {
  const away = Math.hypot(f.x[i] - f.hx[i], f.y[i] - f.hy[i]);
  return CLOAK.maxAlpha * f.w[i] * Math.max(0, 1 - away / CLOAK.reach);
}

/** Turn a frame's elapsed time into whole physics steps. Returns the steps to run and the time to carry over. */
export function consumeSteps(acc: number, dtMs: number): { steps: number; acc: number } {
  const total = acc + Math.min(dtMs, 100);
  const steps = Math.floor(total / STEP_MS);
  if (steps > CLOAK.maxSteps) return { steps: CLOAK.maxSteps, acc: 0 };
  return { steps, acc: total - steps * STEP_MS };
}

/** Move `cur` toward `target` by the share a 60 Hz frame would, whatever the real frame time. */
export function easeToward(cur: number, target: number, dtMs: number, k: number = CLOAK.pointerEase): number {
  return cur + (target - cur) * (1 - Math.pow(1 - k, dtMs / STEP_MS));
}

/** One step of a damped spring. Returns [position, velocity]. */
export function springStep(pos: number, vel: number, target: number, k: number, damping: number): [number, number] {
  const v = (vel + (target - pos) * k) * damping;
  return [pos + v, v];
}

/** Where a virtual pointer wanders when there is no real one (before the first move, and on touch screens). */
export function driftPoint(tMs: number, width: number, height: number): { x: number; y: number } {
  return {
    x: width * (0.5 + 0.27 * Math.sin(tMs * 0.00035 + 0.6)),
    y: height * (0.4 + 0.2 * Math.sin(tMs * 0.00052)),
  };
}

export interface CloakEnv {
  reducedMotion: boolean;
  saveData: boolean;
  effectiveType?: string;
}

/**
 * The cloak runs unless motion is reduced, data is saved or the link is 2g. Unlike the hero video (ADR 0004) it is a 1.7 KB
 * chunk that costs the CPU a few microseconds a frame, so an ordinary 3g-class mobile link, which is common on real phones, keeps it.
 */
export function shouldRunCloak(env: CloakEnv): boolean {
  if (env.reducedMotion || env.saveData) return false;
  if (env.effectiveType === '2g' || env.effectiveType === 'slow-2g') return false;
  return true;
}
