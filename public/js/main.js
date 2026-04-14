import * as THREE from 'three';
import { createInfiniteStarfield } from './starfield.js';

const canvas = document.getElementById('app');
const speedValue = document.getElementById('speed-value');
const starCountValue = document.getElementById('star-count');
const frameTimeValue = document.getElementById('frame-time');
const debugPanel = document.getElementById('debug-panel');
const densityInput = document.getElementById('density');
const speedScaleInput = document.getElementById('speed-scale');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x01040c);
scene.fog = new THREE.Fog(0x01040c, 40, 1000);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.position.set(0, 0, 7);

const ambient = new THREE.AmbientLight(0x8ba3ff, 0.9);
scene.add(ambient);

const key = new THREE.DirectionalLight(0xffffff, 1.2);
key.position.set(5, 2, 4);
scene.add(key);

const rocket = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.CylinderGeometry(0.28, 0.45, 2.4, 16),
  new THREE.MeshStandardMaterial({
    color: 0xe8eefc,
    emissive: 0x10234c,
    roughness: 0.3,
    metalness: 0.2,
  }),
);
const nose = new THREE.Mesh(
  new THREE.ConeGeometry(0.28, 0.62, 16),
  new THREE.MeshStandardMaterial({
    color: 0xf9fbff,
    emissive: 0x1d3768,
    roughness: 0.2,
  }),
);
nose.position.y = 1.5;
rocket.add(body, nose);
rocket.position.set(0, -0.5, -6.5);
rocket.rotation.x = Math.PI * 0.5;
scene.add(rocket);

const starfield = createInfiniteStarfield(scene, {
  initialSpeed: 70,
});

let currentSpeed = 70;
let targetSpeed = 90;
let pointerX = 0;
let pointerY = 0;
let debugOpen = false;

const clock = new THREE.Clock();

function smooth(current, target, delta, responsiveness) {
  return current + (target - current) * (1 - Math.exp(-responsiveness * delta));
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

window.addEventListener('resize', onResize);

window.addEventListener('pointermove', (event) => {
  const nx = event.clientX / window.innerWidth;
  const ny = event.clientY / window.innerHeight;

  pointerX = nx * 2 - 1;
  pointerY = ny * 2 - 1;

  targetSpeed = 60 + (1 - ny) * 240;
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    targetSpeed = Math.min(380, targetSpeed + 90);
  }

  if (event.code === 'KeyG') {
    debugOpen = !debugOpen;
    debugPanel.hidden = !debugOpen;
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') {
    targetSpeed = Math.max(80, targetSpeed - 90);
  }
});

densityInput.addEventListener('input', () => {
  starfield.setDensity(Number(densityInput.value));
});

speedScaleInput.addEventListener('input', () => {
  starfield.setSpeedScale(Number(speedScaleInput.value));
});

window.RockettStarfieldDebug = {
  showDebugPanel(value = true) {
    debugOpen = Boolean(value);
    debugPanel.hidden = !debugOpen;
  },
  setDensity(value) {
    densityInput.value = String(value);
    starfield.setDensity(Number(value));
  },
  setSpeedScale(value) {
    speedScaleInput.value = String(value);
    starfield.setSpeedScale(Number(value));
  },
  stats() {
    return starfield.getStats();
  },
};

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const frameMs = delta * 1000;

  currentSpeed = smooth(currentSpeed, targetSpeed, delta, 2.6);
  starfield.tick(delta, currentSpeed);

  rocket.position.x = smooth(rocket.position.x, pointerX * 2.2, delta, 4.8);
  rocket.position.y = smooth(rocket.position.y, -0.5 - pointerY * 1.2, delta, 4.2);
  rocket.rotation.y = smooth(rocket.rotation.y, -pointerX * 0.25, delta, 3.8);
  rocket.rotation.z = smooth(rocket.rotation.z, -pointerX * 0.2, delta, 4.4);
  rocket.rotation.x = smooth(rocket.rotation.x, Math.PI * 0.5 + pointerY * 0.08, delta, 4.4);

  camera.position.x = smooth(camera.position.x, pointerX * 0.7, delta, 2.8);
  camera.position.y = smooth(camera.position.y, pointerY * 0.5, delta, 2.4);
  camera.lookAt(rocket.position.x * 0.3, rocket.position.y * 0.2, -40);

  renderer.render(scene, camera);

  speedValue.textContent = `${Math.round(currentSpeed)} u/s`;
  starCountValue.textContent = `${starfield.getVisibleCount().toLocaleString()}`;
  frameTimeValue.textContent = `${frameMs.toFixed(1)} ms`;

  requestAnimationFrame(animate);
}

animate();
