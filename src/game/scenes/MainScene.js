import * as THREE from '/vendor/three.module.js';
import { InfiniteStarfield } from './InfiniteStarfield.js';

function smooth(current, target, delta, responsiveness) {
  return current + (target - current) * (1 - Math.exp(-responsiveness * delta));
}

export class MainScene {
  constructor({ renderer }) {
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#070b1a');
    this.scene.fog = new THREE.Fog('#070b1a', 40, 1000);

    this.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 2000);
    this.camera.position.set(0, 0.5, 7);

    this.ambientLight = new THREE.AmbientLight('#9fb6ff', 0.9);
    this.keyLight = new THREE.DirectionalLight('#9dd6ff', 1.25);
    this.keyLight.position.set(4, 8, 5);

    this.scene.add(this.ambientLight);
    this.scene.add(this.keyLight);

    this.ship = this.createShipPlaceholder();
    this.scene.add(this.ship);

    this.starfield = new InfiniteStarfield(this.scene, {
      initialSpeed: 80,
    });

    this.state = 'boot';
    this.currentSpeed = 80;
    this.targetSpeed = 80;
    this.pointerX = 0;
    this.pointerY = 0;
  }

  createShipPlaceholder() {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.45, 2.4, 16),
      new THREE.MeshStandardMaterial({
        color: '#e8eefc',
        emissive: '#10234c',
        roughness: 0.3,
        metalness: 0.2,
      }),
    );

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.62, 16),
      new THREE.MeshStandardMaterial({
        color: '#f9fbff',
        emissive: '#1d3768',
        roughness: 0.2,
      }),
    );
    nose.position.y = 1.5;

    const group = new THREE.Group();
    group.add(body);
    group.add(nose);
    group.position.set(0, -0.4, -6.5);
    group.rotation.x = Math.PI * 0.5;

    return group;
  }

  resize({ width, height }) {
    const safeHeight = Math.max(1, height);
    this.camera.aspect = width / safeHeight;
    this.camera.updateProjectionMatrix();
  }

  setState(state) {
    this.state = state;
  }

  setDensity(scale) {
    this.starfield.setDensity(scale);
  }

  setSpeedScale(scale) {
    this.starfield.setSpeedScale(scale);
  }

  getStats() {
    const stats = this.starfield.getStats();
    return {
      ...stats,
      frameHint: this.state,
    };
  }

  update(dt, controls = {}) {
    const steerX = controls.steerX ?? 0;
    const steerY = controls.steerY ?? 0;
    const boost = controls.boost ? 1 : 0;

    this.pointerX = smooth(this.pointerX, steerX, dt, 8);
    this.pointerY = smooth(this.pointerY, steerY, dt, 8);

    let baseSpeed = 50;
    if (this.state === 'playing') {
      baseSpeed = 90;
    } else if (this.state === 'gameover') {
      baseSpeed = 150;
    } else if (this.state === 'paused') {
      baseSpeed = 0;
    }

    const steerSpeed = (1 - THREE.MathUtils.clamp((this.pointerY + 1) * 0.5, 0, 1)) * 180;
    this.targetSpeed = baseSpeed + steerSpeed + boost * 90;
    this.currentSpeed = smooth(this.currentSpeed, this.targetSpeed, dt, 2.6);

    this.starfield.tick(dt, this.currentSpeed);

    this.ship.position.x = smooth(this.ship.position.x, this.pointerX * 2.2, dt, 4.8);
    this.ship.position.y = smooth(this.ship.position.y, -0.4 - this.pointerY * 1.2, dt, 4.2);
    this.ship.rotation.y = smooth(this.ship.rotation.y, -this.pointerX * 0.25, dt, 3.8);
    this.ship.rotation.z = smooth(this.ship.rotation.z, -this.pointerX * 0.2, dt, 4.4);
    this.ship.rotation.x = smooth(this.ship.rotation.x, Math.PI * 0.5 + this.pointerY * 0.08, dt, 4.4);

    this.camera.position.x = smooth(this.camera.position.x, this.pointerX * 0.7, dt, 2.8);
    this.camera.position.y = smooth(this.camera.position.y, this.pointerY * 0.5, dt, 2.4);
    this.camera.lookAt(this.ship.position.x * 0.3, this.ship.position.y * 0.2, -40);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.starfield.dispose();
  }
}
