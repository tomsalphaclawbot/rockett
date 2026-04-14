import {
  normalizePointerDelta,
  smoothAxis,
} from './InputMath.mjs';

const DEFAULT_OPTIONS = {
  maxInputRadius: 180,
  sensitivity: { x: 1, y: 1 },
  deadzone: 0.08,
  smoothing: 14,
  invertY: false,
};

function mergeSensitivity(currentSensitivity, nextSensitivity) {
  if (typeof nextSensitivity === 'undefined') {
    return currentSensitivity;
  }

  if (typeof nextSensitivity === 'number') {
    return nextSensitivity;
  }

  const currentObject = typeof currentSensitivity === 'number'
    ? { x: currentSensitivity, y: currentSensitivity }
    : (currentSensitivity ?? {});

  return {
    ...currentObject,
    ...nextSensitivity,
  };
}

function nowMilliseconds() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }

  return Date.now();
}

export class UnifiedPointerInput {
  constructor(element, options = {}) {
    if (!element) {
      throw new Error('UnifiedPointerInput requires a target element');
    }

    this.element = element;
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
      sensitivity: mergeSensitivity(DEFAULT_OPTIONS.sensitivity, options.sensitivity),
    };

    this.activePointerId = null;
    this.pointerType = 'none';
    this.pointerActive = false;

    this.anchor = { x: 0, y: 0 };
    this.position = { x: 0, y: 0 };

    this.rawAxis = { x: 0, y: 0, magnitude: 0 };
    this.targetAxis = { x: 0, y: 0, magnitude: 0 };
    this.axis = { x: 0, y: 0, magnitude: 0 };

    this.lastUpdateMs = null;
    this.bound = false;

    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handlePointerCancel = this.handlePointerCancel.bind(this);
    this.handleLostCapture = this.handleLostCapture.bind(this);
  }

  setOptions(partial = {}) {
    this.options = {
      ...this.options,
      ...partial,
      sensitivity: mergeSensitivity(this.options.sensitivity, partial.sensitivity),
    };

    this.recomputeTargetFromCurrentPointer();
  }

  connect() {
    if (this.bound) {
      return;
    }

    this.bound = true;

    this.element.style.touchAction = 'none';
    this.element.style.userSelect = 'none';

    this.element.addEventListener('pointerdown', this.handlePointerDown);
    this.element.addEventListener('pointermove', this.handlePointerMove);
    this.element.addEventListener('pointerup', this.handlePointerUp);
    this.element.addEventListener('pointercancel', this.handlePointerCancel);
    this.element.addEventListener('lostpointercapture', this.handleLostCapture);
  }

  disconnect() {
    if (!this.bound) {
      return;
    }

    this.bound = false;

    this.element.removeEventListener('pointerdown', this.handlePointerDown);
    this.element.removeEventListener('pointermove', this.handlePointerMove);
    this.element.removeEventListener('pointerup', this.handlePointerUp);
    this.element.removeEventListener('pointercancel', this.handlePointerCancel);
    this.element.removeEventListener('lostpointercapture', this.handleLostCapture);

    this.reset();
  }

  reset() {
    this.activePointerId = null;
    this.pointerType = 'none';
    this.pointerActive = false;
    this.rawAxis = { x: 0, y: 0, magnitude: 0 };
    this.targetAxis = { x: 0, y: 0, magnitude: 0 };
    this.axis = { x: 0, y: 0, magnitude: 0 };
    this.lastUpdateMs = null;
  }

  update(deltaTimeSeconds = null) {
    const timestamp = nowMilliseconds();

    let dtSeconds = deltaTimeSeconds;
    if (!Number.isFinite(dtSeconds)) {
      if (this.lastUpdateMs === null) {
        dtSeconds = 0;
      } else {
        dtSeconds = Math.max(0, (timestamp - this.lastUpdateMs) / 1000);
      }
    }

    this.lastUpdateMs = timestamp;

    this.axis = smoothAxis(
      this.axis,
      this.targetAxis,
      this.options.smoothing,
      dtSeconds,
    );

    return this.getState();
  }

  getState() {
    return {
      active: this.pointerActive,
      pointerType: this.pointerType,
      rawAxis: { ...this.rawAxis },
      targetAxis: { ...this.targetAxis },
      axis: { ...this.axis },
    };
  }

  handlePointerDown(event) {
    if (this.activePointerId !== null) {
      return;
    }

    this.activePointerId = event.pointerId;
    this.pointerType = event.pointerType || 'mouse';
    this.pointerActive = true;

    this.anchor = { x: event.clientX, y: event.clientY };
    this.position = { x: event.clientX, y: event.clientY };

    if (typeof this.element.setPointerCapture === 'function') {
      this.element.setPointerCapture(event.pointerId);
    }

    this.recomputeTargetFromCurrentPointer();
  }

  handlePointerMove(event) {
    if (event.pointerId !== this.activePointerId) {
      return;
    }

    this.position = { x: event.clientX, y: event.clientY };
    this.recomputeTargetFromCurrentPointer();
  }

  handlePointerUp(event) {
    if (event.pointerId !== this.activePointerId) {
      return;
    }

    this.releasePointer(event.pointerId);
  }

  handlePointerCancel(event) {
    if (event.pointerId !== this.activePointerId) {
      return;
    }

    this.releasePointer(event.pointerId);
  }

  handleLostCapture(event) {
    if (event.pointerId !== this.activePointerId) {
      return;
    }

    this.releasePointer(event.pointerId);
  }

  releasePointer(pointerId) {
    if (typeof this.element.releasePointerCapture === 'function') {
      try {
        this.element.releasePointerCapture(pointerId);
      } catch {
        // Some browsers throw if capture has already been released.
      }
    }

    this.activePointerId = null;
    this.pointerType = 'none';
    this.pointerActive = false;
    this.rawAxis = { x: 0, y: 0, magnitude: 0 };
    this.targetAxis = { x: 0, y: 0, magnitude: 0 };
  }

  recomputeTargetFromCurrentPointer() {
    if (!this.pointerActive) {
      this.rawAxis = { x: 0, y: 0, magnitude: 0 };
      this.targetAxis = { x: 0, y: 0, magnitude: 0 };
      return;
    }

    const deltaX = this.position.x - this.anchor.x;
    const deltaY = this.position.y - this.anchor.y;

    const normalized = normalizePointerDelta({
      deltaX,
      deltaY,
      radius: this.options.maxInputRadius,
      sensitivity: this.options.sensitivity,
      deadzone: this.options.deadzone,
      invertY: this.options.invertY,
    });

    this.rawAxis = normalized.raw;
    this.targetAxis = normalized.axis;
  }
}
