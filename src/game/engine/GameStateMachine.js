const VALID_STATES = ['boot', 'menu', 'playing', 'paused', 'gameover'];

export class GameStateMachine {
  constructor(initialState = 'boot') {
    if (!VALID_STATES.includes(initialState)) {
      throw new Error(`Invalid initial state: ${initialState}`);
    }

    this.state = initialState;
    this.listeners = new Set();
  }

  get current() {
    return this.state;
  }

  transition(nextState) {
    if (!VALID_STATES.includes(nextState)) {
      throw new Error(`Invalid state transition target: ${nextState}`);
    }

    if (nextState === this.state) {
      return;
    }

    const previousState = this.state;
    this.state = nextState;

    for (const listener of this.listeners) {
      listener({ previousState, nextState });
    }
  }

  onChange(listener) {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const GAME_STATES = Object.freeze(VALID_STATES.reduce((acc, state) => {
  acc[state.toUpperCase()] = state;
  return acc;
}, {}));
