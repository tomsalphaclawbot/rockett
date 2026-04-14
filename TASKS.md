# Rockett - TASKS.md

Working task board for AI agents building Rockett (3D endless forward-flight space game).

## Project Objective
Build a cross-platform browser game (desktop + mobile, mouse + touch) where a rocket flies forward through infinite space with starfield motion, obstacles, scoring, and polished controls/performance.

## Agent Lanes
- **Graphics Agent**: rendering, shaders, starfield, camera feel
- **Gameplay Agent**: game loop, movement, collisions, scoring, difficulty
- **Input Agent**: mouse/touch controls, pointer handling, UX
- **Performance Agent**: optimization, profiling, mobile tuning
- **Platform Agent**: build/dev tooling, CI, asset pipeline, deploy checks
- **QA Agent**: test plans, device/browser matrix, regression checks

---

## EPIC A - Foundation & Architecture

### [ ] RKT-001 Scaffold Three.js Game Shell
**Owner:** Platform Agent  
**Depends on:** none

Subtasks:
- [ ] Create `/src/game/` structure (engine, scenes, systems, ui).
- [ ] Add Three.js renderer bootstrapping with resize handling.
- [ ] Add game state machine (`boot`, `menu`, `playing`, `paused`, `gameover`).
- [ ] Add deterministic update loop (fixed timestep + render interpolation).
- [ ] Wire game canvas into existing Express/static app.

Acceptance:
- [ ] `npm run dev` shows a running 3D scene with stable update/render loop.

### [ ] RKT-002 Config & Feature Flags
**Owner:** Platform Agent  
**Depends on:** RKT-001

Subtasks:
- [ ] Create central config module (graphics quality, target FPS, input sensitivity).
- [ ] Add runtime flags (debug HUD, wireframe, mobile mode).
- [ ] Add environment-based defaults (`dev`, `prod`).

Acceptance:
- [ ] Config changes affect runtime behavior without code rewrites.

---

## EPIC B - Core Gameplay

### [ ] RKT-010 Rocket Movement + Forward Flight
**Owner:** Gameplay Agent  
**Depends on:** RKT-001

Subtasks:
- [ ] Implement constant forward motion illusion.
- [ ] Add yaw/pitch steering with smoothing.
- [ ] Add speed boost and damping model.
- [ ] Add camera follow rig (chase + subtle lag).

Acceptance:
- [ ] Rocket feels responsive and motion is smooth at 60/30fps.

### [ ] RKT-011 Infinite Starfield System
**Owner:** Graphics Agent  
**Depends on:** RKT-001

Subtasks:
- [ ] Build instanced/GPU-efficient starfield layers (near/mid/far).
- [ ] Add parallax + streak effect at speed.
- [ ] Add spawn/recycle logic so space appears infinite.

Acceptance:
- [ ] No visible seams/pops in forward travel.

### [ ] RKT-012 Obstacles + Collision + Scoring
**Owner:** Gameplay Agent  
**Depends on:** RKT-010, RKT-011

Subtasks:
- [ ] Implement pooled obstacle spawner with difficulty ramp.
- [ ] Add collision detection and hit response.
- [ ] Add score model (distance + survival + near-miss bonus).
- [ ] Add game over + restart flow.

Acceptance:
- [ ] Full playable loop exists (start -> play -> lose -> restart).

---

## EPIC C - Input (Mouse + Touch)

### [x] RKT-020 Unified Input Layer
**Owner:** Input Agent  
**Depends on:** RKT-001

Subtasks:
- [x] Implement Pointer Events input manager.
- [x] Normalize mouse/touch into shared control signals.
- [x] Add sensitivity, deadzone, and smoothing settings.
- [x] Ensure controls are frame-rate independent.

Acceptance:
- [x] Same gameplay logic works from mouse and touch without branching hacks.

### [ ] RKT-021 Touch Controls UX
**Owner:** Input Agent  
**Depends on:** RKT-020

Subtasks:
- [ ] Add virtual joystick/drag steering region for mobile.
- [ ] Add CSS `touch-action` rules to prevent scroll/gesture conflicts.
- [ ] Add on-screen boost button for touch users.
- [ ] Add haptic feedback hook where available.

Acceptance:
- [ ] Game is playable one-handed on phone without accidental page scrolling.

### [ ] RKT-022 Desktop Pointer Lock Mode
**Owner:** Input Agent  
**Depends on:** RKT-020

Subtasks:
- [ ] Add optional pointer lock on desktop click-to-play.
- [ ] Graceful fallback if pointer lock unavailable.
- [ ] Add escape/unlock UX cues.

Acceptance:
- [ ] Desktop precision mode works and feels natural.

---

## EPIC D - Visual Polish + Audio

### [ ] RKT-030 VFX Pass (Thrust, Hit, Speed)
**Owner:** Graphics Agent  
**Depends on:** RKT-010, RKT-011, RKT-012

Subtasks:
- [ ] Add rocket exhaust particles and bloom-friendly glow.
- [ ] Add hit sparks/explosions.
- [ ] Add speed-line intensity by velocity.
- [ ] Add subtle camera shake on impact.

Acceptance:
- [ ] Visual feedback clearly communicates speed and danger.

### [ ] RKT-031 UI/HUD Pass
**Owner:** Gameplay Agent  
**Depends on:** RKT-012

Subtasks:
- [ ] Add score, speed, health/shield HUD.
- [ ] Add pause and restart controls.
- [ ] Add start/menu screen with instructions for mouse + touch.

Acceptance:
- [ ] New players can start and understand controls in <15 seconds.

### [ ] RKT-032 Audio Pass
**Owner:** Graphics Agent  
**Depends on:** RKT-012

Subtasks:
- [ ] Add engine hum with speed-dependent pitch.
- [ ] Add collision/explosion SFX.
- [ ] Add lightweight ambient space track.
- [ ] Add mute and volume control.

Acceptance:
- [ ] Audio reacts to gameplay state and can be fully muted.

---

## EPIC E - Performance & Compatibility

### [ ] RKT-040 Asset Pipeline (glTF/Draco/KTX2)
**Owner:** Platform Agent  
**Depends on:** RKT-001

Subtasks:
- [ ] Add glTF loader flow for ship/obstacle assets.
- [ ] Enable Draco mesh compression decode path.
- [ ] Enable KTX2/Basis texture transcode path.
- [ ] Document asset prep/export steps in `/docs/assets.md`.

Acceptance:
- [ ] Asset load time and memory footprint are measured and improved.

### [ ] RKT-041 Runtime Optimization Pass
**Owner:** Performance Agent  
**Depends on:** RKT-011, RKT-012, RKT-030

Subtasks:
- [ ] Add object pooling for all repeated objects.
- [ ] Add dynamic resolution scaler targeting stable frame rate.
- [ ] Add quality tiers (low/med/high/auto).
- [ ] Add perf HUD (fps, frame time, draw calls).

Acceptance:
- [ ] Stable 60fps desktop, stable 30-60fps on modern phones.

### [ ] RKT-042 Cross-Platform QA Matrix
**Owner:** QA Agent  
**Depends on:** RKT-020, RKT-021, RKT-041

Subtasks:
- [ ] Validate Chrome/Safari/Firefox/Edge desktop.
- [ ] Validate iOS Safari + Android Chrome touch controls.
- [ ] Log/input bugs by device + browser + orientation.
- [ ] Add regression checklist in `/docs/qa-matrix.md`.

Acceptance:
- [ ] No blocker issues on target browsers/devices.

---

## EPIC F - Delivery & Operations

### [ ] RKT-050 CI + Smoke Tests
**Owner:** Platform Agent  
**Depends on:** RKT-001

Subtasks:
- [ ] Add lint + unit tests + build check to CI.
- [ ] Add Playwright smoke test (page loads + render loop starts).
- [ ] Add health check + static asset cache headers validation.

Acceptance:
- [ ] Every push has automated pass/fail signal.

### [ ] RKT-051 Release Readiness + Launch Checklist
**Owner:** QA Agent  
**Depends on:** all major epics

Subtasks:
- [ ] Final performance validation report.
- [ ] Final control UX validation (mouse + touch).
- [ ] Accessibility basics (contrast, reduced motion option).
- [ ] Publish launch notes + known issues.

Acceptance:
- [ ] Project is launch-ready with known risks documented.

---

## Stretch Goals (Post-v1)
- [ ] RKT-060 Procedural sectors (nebula regions, asteroid fields, gates).
- [ ] RKT-061 Power-ups and unlockable rocket skins.
- [ ] RKT-062 Leaderboard backend + anti-cheat heuristics.
- [ ] RKT-063 Optional WebGPU renderer path.
- [ ] RKT-064 Co-op ghost run / replay system.

## Immediate Next 3 Tasks (Start Here)
1. [ ] RKT-001 Scaffold Three.js game shell
2. [ ] RKT-020 Unified input layer (Pointer Events)
3. [ ] RKT-011 Infinite starfield system
