export class Hud {
  constructor(root) {
    this.root = root;
    this.stateEl = root.querySelector('[data-ui="state"]');
    this.hintEl = root.querySelector('[data-ui="hint"]');
  }

  setState(state) {
    if (this.stateEl) {
      this.stateEl.textContent = `state: ${state}`;
    }

    if (!this.hintEl) {
      return;
    }

    if (state === 'menu') {
      this.hintEl.textContent = 'Press Enter or tap to play';
      return;
    }

    if (state === 'paused') {
      this.hintEl.textContent = 'Paused (Esc to resume)';
      return;
    }

    if (state === 'gameover') {
      this.hintEl.textContent = 'Game Over (R to restart)';
      return;
    }

    this.hintEl.textContent = 'Esc pauses';
  }
}
