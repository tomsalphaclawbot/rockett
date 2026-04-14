# rockett

Rockett now includes a minimal Three.js game shell scaffold with deterministic simulation, unified mouse/touch input, and an infinite layered starfield.

## What this includes

- Node + Express app (server.js) with:
  - static hosting for `/public`, `/src`, and Three.js ESM vendor files
  - GET `/health`
- Three.js shell under `src/game/`:
  - `engine/` (app bootstrap, fixed-step loop, state machine)
  - `scenes/` (rocket placeholder + infinite starfield)
  - `systems/` (resize + input)
  - `ui/` (state, metrics, debug controls)
- Fixed timestep update loop (`1/60`) + render interpolation (`alpha`)
- Game states: `boot`, `menu`, `playing`, `paused`, `gameover`
- Unified Pointer Events input layer (mouse/touch/pen)
- Infinite 3-layer instanced starfield with density/speed tuning
- Dockerfile
- docker-compose.yml (restart unless-stopped)
- Local tests under `test/`
- Host-level Cloudflare tunnel config example (`ops/cloudflared.host.example.yml`)

## Controls

- `Enter` or tap: start from menu
- `Esc`: pause/resume
- `R`: restart from game over
- Drag pointer/touch to steer
- Hold `Space` to boost
- `G`: toggle debug panel

## Input layer (RKT-020)

Reusable modules:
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
const controls = input.update(deltaSeconds);
```

## Starfield debug/tuning

- Use debug panel (button or `G`) to tune:
  - density
  - speed multiplier

## Local development

```bash
npm install
npm run dev
```

Open:
- http://localhost:8080/
- http://localhost:8080/health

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

## Run tests

```bash
npm test
```

## Cloudflare tunnel (host-level) placeholders

Update these placeholders before production use:
- ops/cloudflared.host.example.yml -> tunnel: `<tunnel-uuid>`
- credentials-file path: `/Users/openclaw/.cloudflared/<tunnel-uuid>.json`

Run tunnel from the host (not compose):

```bash
cloudflared tunnel --config ~/.cloudflared/config-rockett.yml run <tunnel-uuid>
```
