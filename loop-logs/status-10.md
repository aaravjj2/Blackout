# Iteration 10 Status

**Jam Day:** 3 (April 20)
**Deploy URL:** https://blackout-liard.vercel.app

## What Was Built
- **Level 1 redesigned** — "The Awakening": winding path with 5 moths (was 2 in a corridor)
  - Starting alcove gives safe space to learn movement
  - Walls create turns that force encounters with moths
  - 5 moths staggered: early visible → mid gauntlet → exit guard
- **Moth glow** — each moth emits tiny warm glow in LightRenderer (visible in darkness)
- **Moth flutter animation** — size oscillates per-moth with unique phase
- **Floor grid** — subtle 48px grid lines for spatial reference
- **Watcher render bug fix** — was drawing on shadeGraphics (cleared each frame); now uses dedicated watcherGraphics

## Test Results
- **18/18 Playwright tests PASS**
- Zero console errors
- 60.6 FPS (16.51ms avg)
- Build OK, deployed

## Visual Review
- Floor grid adds depth without clutter
- Moth glow makes moths visible in darkness — atmospheric
- Moth flutter adds life to the creatures
- Level 1 now has teaching moments: walk → see moth → moth approaches → dim → sneak past

## Jam Schedule
- Today is Day 3 (April 20). PRD says Day 4-5: polish
- All gameplay complete, deployed, GIF exists
- Still need: itch.io page, Discord post, theme note

## If submitted right now: "This would place ~8-12th"
Level 1 is now engaging and teaches the core mechanic. Moth glow is a visual signature. Missing: the itch.io page hook for community discovery.

## Top 3 Things Next
1. Improve Level 2-3 layouts to maintain the teaching curve
2. Build itch.io page content (description, controls, GIF embed)
3. Add exit portal visual effect (warp/particles) for satisfying level completion
