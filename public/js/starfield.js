import * as THREE from 'three';

const DEFAULT_LAYER_CONFIG = [
  {
    key: 'far',
    count: 1000,
    radius: 260,
    depth: 1800,
    size: 0.11,
    speedFactor: 0.22,
    opacity: 0.55,
    color: 0x93a9ff,
    streakStrength: 0.012,
  },
  {
    key: 'mid',
    count: 600,
    radius: 200,
    depth: 1300,
    size: 0.16,
    speedFactor: 0.42,
    opacity: 0.72,
    color: 0xcad8ff,
    streakStrength: 0.02,
  },
  {
    key: 'near',
    count: 320,
    radius: 150,
    depth: 900,
    size: 0.23,
    speedFactor: 0.75,
    opacity: 0.9,
    color: 0xffffff,
    streakStrength: 0.031,
  },
];

const HIDDEN_POS = 100000;

const TMP_POINT = { x: 0, y: 0 };

function randomPointInDisc(radius, target = TMP_POINT) {
  const angle = Math.random() * Math.PI * 2;
  const dist = Math.sqrt(Math.random()) * radius;
  target.x = Math.cos(angle) * dist;
  target.y = Math.sin(angle) * dist;
  return target;
}

function createLayer(cfg) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({
    color: cfg.color,
    transparent: true,
    opacity: cfg.opacity,
    depthWrite: false,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, cfg.count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;

  const positions = new Float32Array(cfg.count * 3);
  const sizes = new Float32Array(cfg.count);

  for (let i = 0; i < cfg.count; i += 1) {
    const point = randomPointInDisc(cfg.radius);
    const z = -Math.random() * cfg.depth;

    const idx = i * 3;
    positions[idx] = point.x;
    positions[idx + 1] = point.y;
    positions[idx + 2] = z;
    sizes[i] = cfg.size * (0.6 + Math.random() * 1.2);
  }

  return {
    cfg,
    mesh,
    positions,
    sizes,
    activeCount: cfg.count,
    recycleDistance: cfg.depth * 1.18,
  };
}

export class InfiniteStarfield {
  constructor(scene, options = {}) {
    this.group = new THREE.Group();
    this.group.name = 'InfiniteStarfield';
    scene.add(this.group);

    const layers = options.layers || DEFAULT_LAYER_CONFIG;

    this.layers = layers.map((cfg) => {
      const layer = createLayer(cfg);
      this.group.add(layer.mesh);
      return layer;
    });

    this.dummy = new THREE.Object3D();
    this.hiddenDummy = new THREE.Object3D();
    this.hiddenDummy.position.set(HIDDEN_POS, HIDDEN_POS, HIDDEN_POS);
    this.hiddenDummy.updateMatrix();

    this.forwardCull = options.forwardCull ?? 8;
    this.speed = options.initialSpeed ?? 70;
    this.speedScale = 1;
    this.densityScale = 1;
  }

  setSpeed(speed) {
    this.speed = Math.max(0, speed);
  }

  setSpeedScale(scale) {
    this.speedScale = THREE.MathUtils.clamp(scale, 0.2, 3);
  }

  setDensity(scale) {
    this.densityScale = THREE.MathUtils.clamp(scale, 0.15, 2);
  }

  getVisibleCount() {
    return this.layers.reduce((sum, layer) => sum + layer.activeCount, 0);
  }

  getStats() {
    return {
      speed: this.speed,
      speedScale: this.speedScale,
      densityScale: this.densityScale,
      visibleStars: this.getVisibleCount(),
    };
  }

  tick(deltaSeconds, speedOverride) {
    if (typeof speedOverride === 'number') {
      this.setSpeed(speedOverride);
    }

    const effectiveSpeed = this.speed * this.speedScale;

    for (const layer of this.layers) {
      const { cfg, mesh, positions, sizes } = layer;
      const maxCount = cfg.count;
      const activeCount = Math.max(1, Math.floor(maxCount * this.densityScale));
      layer.activeCount = activeCount;

      const layerSpeed = effectiveSpeed * cfg.speedFactor;
      const streak = 1 + Math.min(8, effectiveSpeed * cfg.streakStrength);

      for (let i = 0; i < maxCount; i += 1) {
        if (i >= activeCount) {
          mesh.setMatrixAt(i, this.hiddenDummy.matrix);
          continue;
        }

        const idx = i * 3;
        let x = positions[idx];
        let y = positions[idx + 1];
        let z = positions[idx + 2] + layerSpeed * deltaSeconds;

        if (z > this.forwardCull) {
          z -= layer.recycleDistance;
          while (z > this.forwardCull) {
            z -= layer.recycleDistance;
          }

          const next = randomPointInDisc(cfg.radius);
          x = next.x;
          y = next.y;
          sizes[i] = cfg.size * (0.6 + Math.random() * 1.2);
        }

        positions[idx] = x;
        positions[idx + 1] = y;
        positions[idx + 2] = z;

        const baseSize = sizes[i];
        this.dummy.position.set(x, y, z);
        this.dummy.scale.set(baseSize, baseSize, baseSize * streak);
        this.dummy.updateMatrix();
        mesh.setMatrixAt(i, this.dummy.matrix);
      }

      mesh.count = activeCount;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    for (const layer of this.layers) {
      this.group.remove(layer.mesh);
      layer.mesh.geometry.dispose();
      layer.mesh.material.dispose();
    }
  }
}

export function createInfiniteStarfield(scene, options) {
  return new InfiniteStarfield(scene, options);
}
