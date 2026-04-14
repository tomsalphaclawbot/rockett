import { GameApp } from './game/engine/GameApp.js';

const root = document.querySelector('#game-root');
const uiRoot = document.querySelector('#game-ui');

if (!root || !uiRoot) {
  throw new Error('Missing game root elements in index.html');
}

const game = new GameApp({ root, uiRoot });
game.start();

window.addEventListener('beforeunload', () => {
  game.destroy();
});
