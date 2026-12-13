import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CLOAK,
  alphaAt,
  consumeSteps,
  createField,
  driftPoint,
  easeToward,
  glowWeight,
  glowRadius,
  gridStep,
  shouldRunCloak,
  springStep,
  stepField,
  type Field,
  type Pointer,
} from './cloak-math.ts';

/** A one-particle field at (100,100) with its home at (100,100), for the physics tests. */
const one = (over: Partial<Record<'x' | 'y' | 'vx' | 'vy' | 'w', number>> = {}): Field => ({
  n: 1,
  x: Float32Array.of(over.x ?? 100),
  y: Float32Array.of(over.y ?? 100),
  vx: Float32Array.of(over.vx ?? 0),
  vy: Float32Array.of(over.vy ?? 0),
  hx: Float32Array.of(100),
  hy: Float32Array.of(100),
  r: Float32Array.of(2),
  w: Float32Array.of(over.w ?? 1),
});
const still = (x: number, y: number): Pointer => ({ x, y, vx: 0, vy: 0 });

test('gridStep follows the spec (min side / 30, never below 9) and is coarser on touch screens', () => {
  assert.equal(gridStep(1440, 900, false), 30);
  assert.equal(gridStep(200, 120, false), 9);
  assert.ok(gridStep(1440, 900, true) > gridStep(1440, 900, false));
});

test('glowWeight is brightest at the glare centre, fades out, and stays within 0..1', () => {
  const centre = glowWeight(0.5, 0.4);
  assert.ok(centre > 0.95 && centre <= 1);
  assert.ok(glowWeight(0.5, 0.4) > glowWeight(0.7, 0.4));
  assert.ok(glowWeight(0.7, 0.4) > glowWeight(0.95, 0.4));
  assert.equal(glowWeight(0.02, 0.98), 0);
  for (const nx of [0, 0.25, 0.5, 0.75, 1]) for (const ny of [0, 0.4, 1]) {
    const w = glowWeight(nx, ny);
    assert.ok(w >= 0 && w <= 1, `${nx},${ny} -> ${w}`);
  }
});

test('createField lays dots on a regular grid, only where there is glare, and is deterministic', () => {
  const a = createField(1440, 900, 30);
  const b = createField(1440, 900, 30);
  assert.ok(a.n > 100, 'enough dots to read as a cloak');
  assert.ok(a.n < 48 * 30, 'dots outside the glare are left out');
  assert.deepEqual([...a.x.slice(0, a.n)], [...b.x.slice(0, b.n)]);
  for (let i = 0; i < a.n; i++) {
    assert.ok(a.hx[i] >= 0 && a.hx[i] <= 1440 && a.hy[i] >= 0 && a.hy[i] <= 900);
    assert.ok(a.r[i] >= CLOAK.rMin && a.r[i] <= CLOAK.rMax);
    assert.ok(a.w[i] > 0 && a.w[i] <= 1);
    assert.equal(a.x[i], a.hx[i]);
    assert.equal(a.vx[i], 0);
  }
});

test('the field stays small on a 4K screen', () => {
  assert.ok(createField(3840, 2160, gridStep(3840, 2160, false)).n <= 2400);
});

test('with no pointer a dot at home does not move', () => {
  const f = one();
  for (let i = 0; i < 100; i++) stepField(f, null, 270);
  assert.equal(f.x[0], 100);
  assert.equal(f.y[0], 100);
});

test('the pointer pushes a dot inside its radius straight away from it', () => {
  const f = one();
  stepField(f, still(70, 100), 270); // pointer 30px to the left
  assert.ok(f.x[0] > 100, 'pushed right');
  assert.ok(Math.abs(f.y[0] - 100) < 1e-4, 'no sideways drift on the ray');
  const g = one();
  stepField(g, still(100, 160), 270); // pointer below
  assert.ok(g.y[0] < 100, 'pushed up');
});

test('the pointer does nothing beyond its radius', () => {
  const f = one();
  stepField(f, still(100 - 271, 100), 270);
  assert.equal(f.x[0], 100);
});

test('push is strongest at the pointer and falls off smoothly', () => {
  const nearV = (d: number) => {
    const f = one();
    stepField(f, still(100 - d, 100), 270);
    return f.vx[0];
  };
  assert.ok(nearV(10) > nearV(100) && nearV(100) > nearV(200) && nearV(200) > nearV(260));
});

test('a displaced dot knits back to its home and settles', () => {
  const f = one({ x: 160, y: 140 });
  for (let i = 0; i < 400; i++) stepField(f, null, 270);
  assert.ok(Math.hypot(f.x[0] - 100, f.y[0] - 100) < 0.05);
  assert.ok(Math.hypot(f.vx[0], f.vy[0]) < 0.01);
});

test('it is jelly: a released dot overshoots its home before it settles', () => {
  const f = one({ x: 160, y: 100 });
  let crossed = false;
  let farthestPast = 0;
  for (let i = 0; i < 200; i++) {
    stepField(f, null, 270);
    if (f.x[0] < 100) {
      crossed = true;
      farthestPast = Math.max(farthestPast, 100 - f.x[0]);
    }
  }
  assert.ok(crossed, 'swung through home');
  assert.ok(farthestPast > 2 && farthestPast < 30, `overshoot ${farthestPast}px is visible but not wild`);
});

test('a moving pointer drags nearby dots along its direction; a still one does not', () => {
  const moving = one();
  stepField(moving, { x: 100, y: 100 - 40, vx: 0, vy: 12 }, 270); // pointer above, moving down
  const resting = one();
  stepField(resting, still(100, 100 - 40), 270);
  assert.ok(moving.vy[0] > resting.vy[0], 'swept along with the pointer');
});

test('a hard, fast sweep never produces NaN or runaway speed', () => {
  const f = createField(1440, 900, 30);
  for (let s = 0; s < 600; s++) {
    stepField(f, { x: (s * 37) % 1440, y: (s * 53) % 900, vx: 200, vy: -200 }, 270);
  }
  for (let i = 0; i < f.n; i++) {
    assert.ok(Number.isFinite(f.x[i]) && Number.isFinite(f.y[i]));
    assert.ok(Math.hypot(f.vx[i], f.vy[i]) <= CLOAK.maxSpeed + 1e-3);
  }
});

test('alpha is full at home, gone when far from it, and falls in between', () => {
  const home = one();
  assert.ok(Math.abs(alphaAt(home, 0) - CLOAK.maxAlpha) < 1e-6);
  const mid = one({ x: 100 + CLOAK.reach / 2 });
  const far = one({ x: 100 + CLOAK.reach });
  assert.ok(alphaAt(mid, 0) > 0 && alphaAt(mid, 0) < alphaAt(home, 0));
  assert.equal(alphaAt(far, 0), 0);
});

test('a dim dot (weak glare) is drawn dimmer', () => {
  assert.ok(alphaAt(one({ w: 0.3 }), 0) < alphaAt(one({ w: 1 }), 0));
});

test('consumeSteps runs the physics at a fixed 60 Hz whatever the screen refresh', () => {
  const STEP = 1000 / 60;
  assert.equal(consumeSteps(0, STEP + 0.01).steps, 1);
  assert.equal(consumeSteps(0, STEP * 2 + 0.01).steps, 2);
  assert.equal(consumeSteps(0, 8).steps, 0); // a 120 Hz frame is half a step
  const second = consumeSteps(consumeSteps(0, 8).acc, 9);
  assert.equal(second.steps, 1, 'two 120 Hz frames add up to one step');
});

test('consumeSteps caps a long stall (hidden tab) instead of fast-forwarding', () => {
  const r = consumeSteps(0, 5000);
  assert.ok(r.steps <= CLOAK.maxSteps);
  assert.ok(r.acc < 1000 / 60 + 1e-6, 'no backlog is kept');
});

test('easeToward is frame-rate independent', () => {
  const oneFrame = easeToward(0, 100, 1000 / 60);
  const twoHalves = easeToward(easeToward(0, 100, 1000 / 120), 100, 1000 / 120);
  assert.ok(Math.abs(oneFrame - twoHalves) < 1e-6);
  assert.ok(Math.abs(oneFrame - 100 * CLOAK.pointerEase) < 1e-6);
});

test('springStep overshoots then settles (the glare leans like jelly)', () => {
  let pos = 0;
  let vel = 0;
  let max = 0;
  for (let i = 0; i < 300; i++) {
    [pos, vel] = springStep(pos, vel, 20, CLOAK.leanSpring, CLOAK.leanDamping);
    max = Math.max(max, pos);
  }
  assert.ok(max > 20.2, 'overshoots the target');
  assert.ok(Math.abs(pos - 20) < 0.01 && Math.abs(vel) < 0.01, 'settles');
});

test('driftPoint wanders slowly inside the glare and never leaves the stage', () => {
  let prev = driftPoint(0, 1440, 900);
  for (let t = 0; t < 120000; t += 250) {
    const p = driftPoint(t, 1440, 900);
    assert.ok(p.x > 0.15 * 1440 && p.x < 0.85 * 1440 && p.y > 0.15 * 900 && p.y < 0.75 * 900, `${t}: ${p.x},${p.y}`);
    assert.ok(Math.hypot(p.x - prev.x, p.y - prev.y) < 60, 'slow enough to look like a breeze, not a cursor');
    prev = p;
  }
});

test('shouldRunCloak: off for reduced motion, data saver and 2g; a 3g-class link still gets it (1.7 KB, no video)', () => {
  const ok = { reducedMotion: false, saveData: false };
  assert.equal(shouldRunCloak(ok), true);
  assert.equal(shouldRunCloak({ ...ok, reducedMotion: true }), false);
  assert.equal(shouldRunCloak({ ...ok, saveData: true }), false);
  assert.equal(shouldRunCloak({ ...ok, effectiveType: 'slow-2g' }), false);
  assert.equal(shouldRunCloak({ ...ok, effectiveType: '2g' }), false);
  assert.equal(shouldRunCloak({ ...ok, effectiveType: '3g' }), true);
  assert.equal(shouldRunCloak({ ...ok, effectiveType: '4g' }), true);
});

test('glowRadius makes neighbouring lights overlap, so the cloud reads as one glare and never as a grid of dots', () => {
  for (const step of [9, 30, 41, 72]) {
    assert.ok(glowRadius(step) >= 1.5 * step, `${step}: radius ${glowRadius(step)}`);
  }
  assert.ok(glowRadius(30) > glowRadius(20));
});
