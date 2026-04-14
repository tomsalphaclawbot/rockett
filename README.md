# rockett

Rockett now includes a minimal Three.js game shell scaffold with a deterministic loop and state machine.

## What this includes

- Node + Express app (server.js) with:
  - static hosting for `/public`, `/src`, and Three.js ESM vendor files
  - GET `/health`
- Three.js shell under `src/game/`:
  - `engine/` (app bootstrap, fixed-step loop, state machine)
  - `scenes/` (placeholder 3D scene)
  - `systems/` (resize handling)
  - `ui/` (state/hint HUD bindings)
- Fixed timestep update loop (`1/60`) + render interpolation (`alpha`)
- Game states: `boot`, `menu`, `playing`, `paused`, `gameover`
- Dockerfile
- docker-compose.yml (restart unless-stopped)
- Local test stub (test/health.test.js)
- Host-level Cloudflare tunnel config example (ops/cloudflared.host.example.yml)

## Design notes (RKT-001)

- No bundler yet, by design. We serve ESM modules directly so this shell stays simple and easy to evolve.
- State and loop are isolated in `engine/` so upcoming gameplay/input work can plug in without rewiring bootstrapping.
- The scene uses placeholder geometry and stars only to validate the renderer + lifecycle path end-to-end.

## Local development

```bash
npm install
npm run dev
```

Open:
- http://localhost:8080/
- http://localhost:8080/health

Controls:
- `Enter` or tap: start from menu
- `Esc`: pause/resume
- `R`: restart from game over

## Run with Docker Compose

```bash
docker compose up -d --build
docker compose ps
```

## Quick checks

```bash
curl -fsS http://localhost:3666/
curl -fsS http://localhost:3666/health
```

## Input layer (RKT-020)

New reusable modules:
- `src/game/input/UnifiedPointerInput.mjs`
- `src/game/systems/InputSystem.mjs`

Quick usage in gameplay loop:

```js
import { InputSystem } from '/src/game/systems/InputSystem.mjs';

const input = new InputSystem(canvasElement, {
  maxInputRadius: 180,
  sensitivity: { x: 1, y: 1 },
  deadzone: 0.08,
  smoothing: 14,
});

input.start();

// Per frame
const controls = input.update(deltaSeconds);
// controls.steerX, controls.steerY, controls.steerStrength, controls.inputActive
```

## Run tests

```bash
npm test
```

## Cloudflare tunnel (host-level) placeholders

Update these placeholders before production use:
- ops/cloudflared.host.example.yml -> tunnel: <tunnel-uuid>
- credentials-file path: /Users/openclaw/.cloudflared/<tunnel-uuid>.json

Run tunnel from the host (not compose):
cloudflared tunnel --config ~/.cloudflared/config-rockett.yml run <tunnel-uuid>
