import { InputSystem } from '/src/game/systems/InputSystem.mjs';

const controlSurface = document.getElementById('control-surface');
const outputNode = document.getElementById('input-output');

const inputSystem = new InputSystem(controlSurface, {
  maxInputRadius: 170,
  sensitivity: { x: 1, y: 1 },
  deadzone: 0.1,
  smoothing: 14,
  invertY: false,
});

inputSystem.start();

let previousTimestamp = performance.now();

function formatControlLine(label, value) {
  return `${label.padEnd(14)} ${value}`;
}

function frame(timestamp) {
  const dtSeconds = Math.min(0.1, (timestamp - previousTimestamp) / 1000);
  previousTimestamp = timestamp;

  const controls = inputSystem.update(dtSeconds);
  const debug = inputSystem.getDebugState();

  outputNode.textContent = [
    formatControlLine('steerX', controls.steerX.toFixed(3)),
    formatControlLine('steerY', controls.steerY.toFixed(3)),
    formatControlLine('strength', controls.steerStrength.toFixed(3)),
    formatControlLine('active', String(controls.inputActive)),
    formatControlLine('pointerType', controls.pointerType),
    '',
    formatControlLine('rawX', debug.rawAxis.x.toFixed(3)),
    formatControlLine('rawY', debug.rawAxis.y.toFixed(3)),
    formatControlLine('targetX', debug.targetAxis.x.toFixed(3)),
    formatControlLine('targetY', debug.targetAxis.y.toFixed(3)),
  ].join('\n');

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

window.addEventListener('beforeunload', () => {
  inputSystem.stop();
});
