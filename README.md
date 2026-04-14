# rockett

Generated automatically by scripts/new-project-bootstrap.sh.

## What this includes

- Node + Express app (server.js) with:
  - GET /
  - GET /health
- Dockerfile
- docker-compose.yml (restart unless-stopped)
- Local test stub (test/health.test.js)
- Host-level Cloudflare tunnel config example (ops/cloudflared.host.example.yml)

## Cloudflare tunnel (host-level) placeholders

Update these placeholders before production use:
- ops/cloudflared.host.example.yml -> tunnel: <tunnel-uuid>
- credentials-file path: /Users/openclaw/.cloudflared/<tunnel-uuid>.json

Run tunnel from the host (not compose):
cloudflared tunnel --config ~/.cloudflared/config-rockett.yml run <tunnel-uuid>

## Local development

```bash
npm install
npm start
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

## Git

This folder is initialized as its own git repository.

```bash
git status
```
