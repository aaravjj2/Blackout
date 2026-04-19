# Iteration 1 Plan

**Jam Day:** 2 (April 19)
**Iteration:** 1

## Status
- Day 1 work (April 18) was missed entirely - project is fresh Vite template
- Day 2 work (April 19) should be: Moths, collision, death/restart
- Nothing has been built

## What This Iteration Builds
Combined Day 1 + Day 2 critical path to get a playable, atmospheric game loop:

1. **Phaser 3 setup** - Install phaser, rewrite entry point, create BootScene + GameScene
2. **Player entity** - WASD movement, brightness axis (Space=dim, Shift=bright), smooth ramping
3. **Darkness rendering** - Canvas compositing with warm radial gradient (THE signature visual)
4. **Level 1 layout** - Corridor with walls, wall collision
5. **Moth AI** - Vector attraction toward player scaled by brightness
6. **Death + restart** - Contact = death, "extinguished." text, space to restart, <1s
7. **Basic audio** - Player tone oscillator scaling with brightness, tap-to-start overlay

## Success Criteria
- Player moves through dark corridor with warm glow
- Space dims (slow, small glow), Shift brightens (fast, big glow)
- Moths visible, chase player when bright, lose interest when dim
- Touching a moth = death, space to restart instantly
- Audio hum scales with brightness
- 60fps in Chrome
