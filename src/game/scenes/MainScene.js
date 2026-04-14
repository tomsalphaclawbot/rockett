import * as THREE from '/vendor/three.module.js';

export class MainScene {
  constructor({ renderer }) {
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070b1a');

    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1000);
    this.camera.position.set(0, 1.2, 6);

    this.ambientLight = new THREE.AmbientLight('#9fb6ff', 0.8);
    this.keyLight = new THREE.DirectionalLight('#9dd6ff', 1.2);
    this.keyLight.position.set(4, 8, 5);

    this.scene.add(this.ambientLight);
    this.scene.add(this.keyLight);

    this.ship = this.createShipPlaceholder();
    this.scene.add(this.ship);

    this.starField = this.createStarField();
    this.scene.add(this.starField);

    this.prevSpin = 0;
    this.currSpin = 0;
    this.state = 'boot';
  }

  createShipPlaceholder() {
    const geometry = new THREE.ConeGeometry(0.45, 1.4, 16);
    const material = new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      metalness: 0.1,
      roughness: 0.25,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(0, 0, 0);
    return mesh;
  }

  createStarField() {
    const starCount = 1000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i += 1) {
      const radius = 20 + Math.random() * 180;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const offset = i * 3;

      positions[offset] = radius * Math.sin(phi) * Math.cos(theta);
      positions[offset + 1] = radius * Math.cos(phi);
      positions[offset + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: '#b7dcff',
      size: 0.35,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
    });

    return new THREE.Points(geometry, material);
  }

  resize({ width, height }) {
    const safeHeight = Math.max(1, height);
    this.camera.aspect = width / safeHeight;
    this.camera.updateProjectionMatrix();
  }

  setState(state) {
    this.state = state;
  }

  update(dt) {
    this.prevSpin = this.currSpin;

    let spinSpeed = 0.2;

    if (this.state === 'playing') {
      spinSpeed = 1.0;
    } else if (this.state === 'paused') {
      spinSpeed = 0;
    } else if (this.state === 'gameover') {
      spinSpeed = 1.8;
    }

    this.currSpin += spinSpeed * dt;
    this.starField.rotation.y += 0.08 * dt;
    this.starField.rotation.x += 0.03 * dt;
  }

  render(alpha) {
    const rotationY = this.prevSpin + (this.currSpin - this.prevSpin) * alpha;
    this.ship.rotation.y = rotationY;

    this.renderer.render(this.scene, this.camera);
  }
}
