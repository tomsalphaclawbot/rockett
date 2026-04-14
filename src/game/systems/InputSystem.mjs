import { UnifiedPointerInput } from '../input/UnifiedPointerInput.mjs';

export class InputSystem {
  constructor(element, options = {}) {
    this.inputManager = new UnifiedPointerInput(element, options);
  }

  start() {
    this.inputManager.connect();
  }

  stop() {
    this.inputManager.disconnect();
  }

  update(deltaTimeSeconds) {
    this.inputManager.update(deltaTimeSeconds);

    return this.getControls();
  }

  getControls() {
    const state = this.inputManager.getState();

    return {
      steerX: state.axis.x,
      steerY: state.axis.y,
      steerStrength: state.axis.magnitude,
      inputActive: state.active,
      pointerType: state.pointerType,
      rawSteerX: state.rawAxis.x,
      rawSteerY: state.rawAxis.y,
    };
  }

  configure(partialOptions) {
    this.inputManager.setOptions(partialOptions);
  }

  getDebugState() {
    return this.inputManager.getState();
  }
}
