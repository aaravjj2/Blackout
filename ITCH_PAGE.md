# Blackout — itch.io Page Content

## Title
BLACKOUT

## Short Description (subtitle)
the darkness isn't empty. it's hungry.

## Full Description

You are the light.

In a world consumed by darkness, your brightness is both your weapon and your curse. Moths are drawn to your glow. Shades patrol the shadows. Voids drain your light. And something ancient watches from the dark.

Hold SPACE to dim — become invisible, but blind.
Release to glow — see your path, but attract everything that hunts.
Press SHIFT to burn brilliant — move fast, light the way, but every moth in the room will find you.

10 levels. No tutorial. No text. The darkness teaches.

## Controls

| Action | Keyboard | Mobile |
|--------|----------|--------|
| Move | WASD / Arrow keys | Drag to move |
| Dim (hide) | Hold SPACE | Hold touch |
| Brighten (run) | Hold SHIFT | Double-tap |

## Theme Note (Pixel Forge Jam 2026)

The theme is expressed through the core mechanic: the player IS the light source. Brightness controls everything — your speed, your visibility, your danger. The brighter you are, the more the world reacts. Moths converge. Sounds intensify. The darkness pushes back.

The game uses Web Audio API to make brightness audible — oscillator frequency shifts in real-time as you dim and brighten. The darkness rendering uses canvas compositing with warm radial gradients, creating an atmospheric experience where the light itself is the gameplay.

## Credits

- Design & Code: Aarav
- All art: Hand-drawn pixel art (no AI)
- All audio: Procedural Web Audio API (no AI)
- Built with: TypeScript, Phaser, Vite

## Tags
stealth, atmospheric, horror, pixel-art, darkness, webgl, browser-game

## Screenshots
Use files from /screenshots/ folder — especially:
- screenshots/04-bright-state.png (bright mode with moths visible)
- screenshots/03-dim-state.png (dim mode, barely visible)
- screenshots/gameplay.gif (animated GIF of gameplay)
