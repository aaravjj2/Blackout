# Iteration 6 Plan

**Jam Day:** 2 (April 19) | **Iteration:** 6

## Current State Assessment
Game has all 10 levels, all enemy types, polish effects. 60fps. BUT:
- Never tested past Level 1 — mirror puzzles, Watcher, level transitions could crash
- LightRenderer creates/destroys a Phaser texture EVERY FRAME (memory leak risk)
- Main menu is plain text — no atmosphere for judges
- Exit door is static — needs pulse to guide players in darkness

## Highest-Leverage Improvement
**Reliability first.** If a judge crashes on Level 3, nothing else matters.
Then fix the LightRenderer (performance integrity) and main menu (judge first impression).

## Implementation Steps
1. Write level-load audit test — boot all 10 levels, screenshot each, catch crashes
2. Fix LightRenderer — use persistent CanvasTexture, stop addCanvas/removeCanvas per frame
3. Main menu atmosphere — warm glow entity, pulsing, title inside light radius
4. Exit door pulse — subtle breathing animation, visible in darkness as beacon

## Success Criteria
- All 10 levels load without errors
- LightRenderer uses persistent texture (no per-frame create/destroy)
- Main menu screenshot looks atmospheric
- Exit pulses visibly
- 60fps maintained, build succeeds
