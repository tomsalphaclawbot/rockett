const test = require('node:test');
const assert = require('node:assert/strict');

async function loadInputMath() {
  return import('../src/game/input/InputMath.mjs');
}

test('normalizePointerDelta normalizes drag into steering axis with deadzone', async () => {
  const { normalizePointerDelta } = await loadInputMath();

  const result = normalizePointerDelta({
    deltaX: 50,
    deltaY: 0,
    radius: 100,
    deadzone: 0.2,
    sensitivity: { x: 1, y: 1 },
  });

  assert.equal(result.raw.x, 0.5);
  assert.ok(Math.abs(result.raw.y) < 1e-9);
  assert.ok(Math.abs(result.axis.x - 0.375) < 1e-6);
  assert.ok(Math.abs(result.axis.y) < 1e-9);
});

test('normalizePointerDelta zeros tiny movement inside deadzone', async () => {
  const { normalizePointerDelta } = await loadInputMath();

  const result = normalizePointerDelta({
    deltaX: 7,
    deltaY: 0,
    radius: 100,
    deadzone: 0.1,
  });

  assert.equal(result.axis.x, 0);
  assert.equal(result.axis.y, 0);
  assert.equal(result.axis.magnitude, 0);
});

test('normalizePointerDelta supports scalar sensitivity and y inversion', async () => {
  const { normalizePointerDelta } = await loadInputMath();

  const result = normalizePointerDelta({
    deltaX: 25,
    deltaY: 25,
    radius: 100,
    sensitivity: 2,
    invertY: true,
  });

  assert.ok(Math.abs(result.axis.x - 0.5) < 1e-6);
  assert.ok(Math.abs(result.axis.y - 0.5) < 1e-6);
});

test('smoothAxis is framerate-independent for same elapsed time', async () => {
  const { smoothAxis } = await loadInputMath();

  const target = { x: 1, y: 0, magnitude: 1 };

  let current60 = { x: 0, y: 0, magnitude: 0 };
  for (let i = 0; i < 60; i += 1) {
    current60 = smoothAxis(current60, target, 8, 1 / 60);
  }

  let current30 = { x: 0, y: 0, magnitude: 0 };
  for (let i = 0; i < 30; i += 1) {
    current30 = smoothAxis(current30, target, 8, 1 / 30);
  }

  assert.ok(Math.abs(current60.x - current30.x) < 1e-3);
  assert.ok(current60.x > 0.99);
});

test('smoothAxis rate zero snaps immediately to target', async () => {
  const { smoothAxis } = await loadInputMath();

  const current = { x: 0, y: 0, magnitude: 0 };
  const target = { x: 0.5, y: -0.25, magnitude: 0.559 };

  const next = smoothAxis(current, target, 0, 1 / 60);

  assert.equal(next.x, 0.5);
  assert.equal(next.y, -0.25);
});
