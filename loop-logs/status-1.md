# Iteration 1 Status

**Jam Day:** 2 (April 19)
**Iteration:** 1

## What Was Built
- Phaser 4 + TypeScript + Vite project from scratch
- Player entity: WASD movement, brightness axis (Space=dim, Shift=bright), smooth ramping
- Darkness rendering: Canvas compositing with warm radial gradient - THE signature visual
- Moth AI: Vector attraction scaled by brightness, separation, wall collision
- Death/restart: Contact = death, "extinguished." text, Space to restart, <1s
- Web Audio: Player oscillator tone scaling with brightness frequency
- Tap-to-start overlay for mobile AudioContext unlock
- Level 1 corridor layout with walls and exit
- Brightness arc HUD indicator

## Test Results
- **12/12 Playwright tests PASS**
- TypeScript compiles clean
- Build succeeds (1.36MB bundle)
- 60fps: **16.63ms avg frame time** (under 16.67ms target!)
- Screenshots captured: tap overlay, game running, dim state, bright state

## Current FPS
16.63ms average (60fps target met)

## Deploy URL
Not deployed yet

## Top 3 Risks vs PRD
1. **Day 1 was missed** — we combined Day 1+2 but still need Day 3 work (Shades, levels 2-4, scene transitions)
2. **No scene management yet** — only GameScene exists, no MainMenu/Death/LevelComplete transitions
3. **Audio is minimal** — only player tone, no moth/ambient sounds yet

## What MUST Happen Next Iteration
- Shades entity with patrol paths
- Level transition system (LevelTransitionScene)
- Levels 2-4 layouts
- Main menu scene
- Level complete flow (exit detection works, but no transition)
