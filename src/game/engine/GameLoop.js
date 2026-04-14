export class GameLoop {
  constructor({
    update,
    render,
    fixedTimeStep = 1 / 60,
    maxDelta = 0.25,
  }) {
    this.update = update;
    this.render = render;
    this.fixedTimeStep = fixedTimeStep;
    this.maxDelta = maxDelta;

    this.running = false;
    this.lastTimeSeconds = 0;
    this.accumulator = 0;
    this.rafId = null;

    this.tick = this.tick.bind(this);
  }

  start() {
    if (this.running) {
      return;
    }

    this.running = true;
    this.lastTimeSeconds = performance.now() / 1000;
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  tick(nowMs) {
    if (!this.running) {
      return;
    }

    const nowSeconds = nowMs / 1000;
    const frameDelta = Math.min(nowSeconds - this.lastTimeSeconds, this.maxDelta);
    this.lastTimeSeconds = nowSeconds;
    this.accumulator += frameDelta;

    while (this.accumulator >= this.fixedTimeStep) {
      this.update(this.fixedTimeStep);
      this.accumulator -= this.fixedTimeStep;
    }

    const alpha = this.accumulator / this.fixedTimeStep;
    this.render(alpha);

    this.rafId = requestAnimationFrame(this.tick);
  }
}
