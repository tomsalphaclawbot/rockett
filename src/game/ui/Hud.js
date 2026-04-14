export class Hud {
  constructor(root) {
    this.root = root;
    this.stateEl = root.querySelector('[data-ui="state"]');
    this.hintEl = root.querySelector('[data-ui="hint"]');
    this.speedEl = root.querySelector('[data-ui="speed"]');
    this.starCountEl = root.querySelector('[data-ui="star-count"]');
    this.pointerTypeEl = root.querySelector('[data-ui="pointer-type"]');

    this.debugPanel = root.querySelector('[data-ui="debug-panel"]');
    this.debugToggle = root.querySelector('[data-ui="debug-toggle"]');
    this.densityInput = root.querySelector('[data-ui="density"]');
    this.speedScaleInput = root.querySelector('[data-ui="speed-scale"]');

    this.handleToggleClick = null;
    this.handleDensityInput = null;
    this.handleSpeedScaleInput = null;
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

    this.hintEl.textContent = 'Esc pauses • Space boosts • G toggles debug';
  }

  setMetrics({ speed, visibleStars, pointerType }) {
    if (this.speedEl) {
      this.speedEl.textContent = `${Math.round(speed || 0)} u/s`;
    }

    if (this.starCountEl) {
      const value = Number.isFinite(visibleStars) ? visibleStars : 0;
      this.starCountEl.textContent = value.toLocaleString();
    }

    if (this.pointerTypeEl) {
      this.pointerTypeEl.textContent = pointerType || 'none';
    }
  }

  bindDebugControls({ onToggle, onDensityChange, onSpeedScaleChange }) {
    if (this.debugToggle && onToggle) {
      this.handleToggleClick = () => onToggle();
      this.debugToggle.addEventListener('click', this.handleToggleClick);
    }

    if (this.densityInput && onDensityChange) {
      this.handleDensityInput = () => onDensityChange(Number(this.densityInput.value));
      this.densityInput.addEventListener('input', this.handleDensityInput);
      this.handleDensityInput();
    }

    if (this.speedScaleInput && onSpeedScaleChange) {
      this.handleSpeedScaleInput = () => onSpeedScaleChange(Number(this.speedScaleInput.value));
      this.speedScaleInput.addEventListener('input', this.handleSpeedScaleInput);
      this.handleSpeedScaleInput();
    }
  }

  unbindDebugControls() {
    if (this.debugToggle && this.handleToggleClick) {
      this.debugToggle.removeEventListener('click', this.handleToggleClick);
      this.handleToggleClick = null;
    }

    if (this.densityInput && this.handleDensityInput) {
      this.densityInput.removeEventListener('input', this.handleDensityInput);
      this.handleDensityInput = null;
    }

    if (this.speedScaleInput && this.handleSpeedScaleInput) {
      this.speedScaleInput.removeEventListener('input', this.handleSpeedScaleInput);
      this.handleSpeedScaleInput = null;
    }
  }

  toggleDebugPanel(forceState) {
    if (!this.debugPanel) {
      return;
    }

    const nextHidden = typeof forceState === 'boolean'
      ? !forceState
      : !this.debugPanel.hidden;

    this.debugPanel.hidden = nextHidden;
  }
}
