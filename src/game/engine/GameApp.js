import * as THREE from '/vendor/three.module.js';

import { GameLoop } from './GameLoop.js';
import { GameStateMachine, GAME_STATES } from './GameStateMachine.js';
import { MainScene } from '../scenes/MainScene.js';
import { ResizeSystem } from '../systems/ResizeSystem.js';
import { Hud } from '../ui/Hud.js';

export class GameApp {
  constructor({ root, uiRoot }) {
    this.root = root;
    this.uiRoot = uiRoot;

    this.stateMachine = new GameStateMachine(GAME_STATES.BOOT);
    this.stateTimer = 0;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'game-canvas';
    this.canvas.setAttribute('aria-label', 'Rockett game canvas');

    this.root.append(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new MainScene({ renderer: this.renderer });
    this.hud = new Hud(this.uiRoot);

    this.loop = new GameLoop({
      update: (dt) => this.update(dt),
      render: (alpha) => this.render(alpha),
      fixedTimeStep: 1 / 60,
    });

    this.resizeSystem = new ResizeSystem({
      onResize: (size) => this.resize(size),
    });

    this.cleanupStateListener = this.stateMachine.onChange(({ nextState }) => {
      this.stateTimer = 0;
      this.scene.setState(nextState);
      this.hud.setState(nextState);
    });

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
  }

  start() {
    window.addEventListener('keydown', this.handleKeyDown);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);

    this.stateMachine.transition(GAME_STATES.MENU);
    this.loop.start();
  }

  destroy() {
    this.loop.stop();
    this.resizeSystem.destroy();
    this.cleanupStateListener();

    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);

    this.renderer.dispose();
  }

  handleKeyDown(event) {
    const state = this.stateMachine.current;

    if (event.key === 'Enter' && (state === GAME_STATES.MENU || state === GAME_STATES.GAMEOVER)) {
      this.stateMachine.transition(GAME_STATES.PLAYING);
      return;
    }

    if (event.key === 'r' || event.key === 'R') {
      if (state === GAME_STATES.GAMEOVER) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      }
      return;
    }

    if (event.key === 'Escape') {
      if (state === GAME_STATES.PLAYING) {
        this.stateMachine.transition(GAME_STATES.PAUSED);
      } else if (state === GAME_STATES.PAUSED) {
        this.stateMachine.transition(GAME_STATES.PLAYING);
      }
    }
  }

  handlePointerDown() {
    if (this.stateMachine.current === GAME_STATES.MENU) {
      this.stateMachine.transition(GAME_STATES.PLAYING);
    }
  }

  resize({ width, height, devicePixelRatio }) {
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.scene.resize({ width, height });
  }

  update(dt) {
    this.stateTimer += dt;

    if (this.stateMachine.current === GAME_STATES.PLAYING && this.stateTimer > 18) {
      this.stateMachine.transition(GAME_STATES.GAMEOVER);
    }

    if (this.stateMachine.current === GAME_STATES.GAMEOVER && this.stateTimer > 3) {
      this.stateMachine.transition(GAME_STATES.MENU);
    }

    this.scene.update(dt);
  }

  render(alpha) {
    this.scene.render(alpha);
  }
}
