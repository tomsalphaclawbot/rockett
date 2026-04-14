const DEFAULT_SENSITIVITY = { x: 1, y: 1 };

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function clampAxis(value) {
  return clamp(value, -1, 1);
}

export function magnitude2D(x, y) {
  return Math.sqrt((x * x) + (y * y));
}

export function normalizeSensitivity(sensitivity = DEFAULT_SENSITIVITY) {
  if (typeof sensitivity === 'number') {
    return { x: sensitivity, y: sensitivity };
  }

  return {
    x: sensitivity?.x ?? DEFAULT_SENSITIVITY.x,
    y: sensitivity?.y ?? DEFAULT_SENSITIVITY.y,
  };
}

export function applyRadialDeadzone(x, y, deadzone = 0) {
  const safeDeadzone = clamp(deadzone, 0, 0.99);
  const length = magnitude2D(x, y);

  if (length <= safeDeadzone) {
    return { x: 0, y: 0, magnitude: 0 };
  }

  if (length === 0) {
    return { x: 0, y: 0, magnitude: 0 };
  }

  const scaledMagnitude = clamp((length - safeDeadzone) / (1 - safeDeadzone), 0, 1);
  const scale = scaledMagnitude / length;

  return {
    x: x * scale,
    y: y * scale,
    magnitude: scaledMagnitude,
  };
}

export function normalizePointerDelta({
  deltaX = 0,
  deltaY = 0,
  radius = 180,
  sensitivity = DEFAULT_SENSITIVITY,
  deadzone = 0,
  invertY = false,
} = {}) {
  const safeRadius = Math.max(1, radius);
  const baseX = clampAxis(deltaX / safeRadius);
  const baseY = clampAxis(-(deltaY / safeRadius));

  const resolvedSensitivity = normalizeSensitivity(sensitivity);

  const scaledX = clampAxis(baseX * resolvedSensitivity.x);
  const scaledY = clampAxis(baseY * (invertY ? -resolvedSensitivity.y : resolvedSensitivity.y));

  const radial = applyRadialDeadzone(scaledX, scaledY, deadzone);

  return {
    raw: {
      x: baseX,
      y: baseY,
      magnitude: clamp(magnitude2D(baseX, baseY), 0, 1),
    },
    axis: {
      x: clampAxis(radial.x),
      y: clampAxis(radial.y),
      magnitude: clamp(radial.magnitude, 0, 1),
    },
  };
}

export function smoothingAlpha(rate, deltaTimeSeconds) {
  const dt = Math.max(0, Number.isFinite(deltaTimeSeconds) ? deltaTimeSeconds : 0);

  if (rate <= 0) {
    return 1;
  }

  return clamp(1 - Math.exp(-rate * dt), 0, 1);
}

export function lerp(current, target, alpha) {
  return current + ((target - current) * alpha);
}

export function smoothAxis(currentAxis, targetAxis, rate, deltaTimeSeconds) {
  const alpha = smoothingAlpha(rate, deltaTimeSeconds);

  const x = lerp(currentAxis.x, targetAxis.x, alpha);
  const y = lerp(currentAxis.y, targetAxis.y, alpha);

  return {
    x: clampAxis(x),
    y: clampAxis(y),
    magnitude: clamp(magnitude2D(x, y), 0, 1),
  };
}
