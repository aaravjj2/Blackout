# CLAUDE.md — Blackout Game Agent OS
# Pixel Forge Jam 2026 | April 18–25
# Stack: TypeScript · Phaser 3 · Web Audio API · Vite

## 🎯 Mission
Build and continuously polish BLACKOUT — a browser stealth-action game —
to win Pixel Forge Jam 2026.

Jam: https://pixelforgejam.org
Submission: https://itch.io/jam/pixelforge
Deadline: April 25, 2026 @ 11:59pm

## ⚠️ CRITICAL JAM RULES (never violate)
- NO AI-generated content (no AI art, no AI audio) — disqualification
- All assets must be made during jam period OR properly credited pre-made assets
- Must include a short theme note in submission explaining how game uses the theme
- Browser-playable build required (Vite → Vercel or itch.io HTML upload)
- Theme is revealed April 18 at jam start — check THEME.txt each loop

## 🎮 What Blackout Is
- Browser-based stealth-action, top-down 2D
- Player IS the light source — brightness controls speed/visibility/danger
- Hold Space = dim (safe, slow, blind) | Release = normal | Shift = brilliant (fast, deadly)
- 10 linear levels | 5 enemy types | ~15 min to complete
- Stack: TypeScript + Phaser 3 + Web Audio API + Vite
- Target: 60fps in Chrome on mid-range laptop

## 🏆 Win Strategy
**Community vote (get into top 15):**
- Gameplay GIF on itch.io page: darkness → warm glow → moths converge → player dims → moths stop
- Post WIP in Pixel Forge Discord on Days 2, 4, 6 (moths converging = most shareable)
- Play and rate other entries during voting period
- Loop generates Playwright screenshots for the itch.io page automatically

**Judges (top 5 from top 15):**
- Darkness rendering quality: warm gradient, soft falloff — not harsh or flat
- Web Audio reactivity: brightness drives audio frequency in real-time
- Minimal UI: no clutter, no tutorial text — darkness teaches
- Final screen text: last thing judges see — make it land

## 🧠 Karpathy Principles (Non-Negotiable)
1. **Think Before Coding** — state assumptions, surface ambiguities, never barrel forward wrong
2. **Simplicity First** — 100 lines > 1000. No unnecessary abstractions. Delete dead code.
3. **Surgical Changes** — touch ONLY code relevant to the current task
4. **Verify Everything** — never claim something works without running it

## 🔁 Default Behavior: Hackathon Loop
When started with no task, run `/blackout-loop` immediately.
Runs forever until user says "stop".

## 📐 Definition of Done (ship criteria — all must be true)
**Functional:**
- [ ] All 10 levels completable without bugs
- [ ] Restart from death < 1 second
- [ ] 60fps in Chrome on mid-range laptop
- [ ] Mobile touch controls functional
- [ ] Audio works (requires first user gesture on mobile — tap to start overlay)

**Quality:**
- [ ] Darkness rendering: warm gradient, soft falloff
- [ ] Audio brightness reactivity noticeable to first-time player
- [ ] Death feels fast, not punishing (< 1s back to playing)
- [ ] Level 1 understandable with zero text read

**Shipped:**
- [ ] Deployed to Vercel, embedded on itch.io page
- [ ] Gameplay GIF in page header (Playwright recording or ffmpeg)
- [ ] Controls listed on page
- [ ] Theme note written and accurate
- [ ] All assets credited (or original)
- [ ] Posted in Pixel Forge Discord

## 🗂️ Source Structure
```
src/
  scenes/      ← Phaser scenes (Boot, Game, Death, LevelComplete, End)
  entities/    ← Player, Moth, Shade, Watcher, Void, Mirror
  systems/     ← LightRenderer, AudioEngine, CollisionSystem, PatternSystem
  audio/       ← Web Audio API wrappers
  ui/          ← HUD (minimal), death screen, level complete
  levels/      ← Level 1–10 layout data
  utils/       ← Math helpers, constants, easing
public/assets/
  sprites/     ← All pixel art sprites (hand-drawn, no AI)
  audio/       ← All sound assets (hand-made or CC0 credited)
  fonts/       ← Bitmap font if used
```

## 🎨 Visual Standards (Pixel Art / Rendering)
- Internal resolution: 960×540, scales to viewport
- Darkness: black base layer + radial gradient for player glow (warm amber/gold)
- Player glow: warm, soft falloff — NOT a hard circle
- Enemy visuals: Moths (8×8px, white-gray, 2-frame flutter), Shades (tall, semi-transparent blue)
- All pixel art is hand-drawn (Aseprite or equivalent) — NO AI art
- Screen shake on death and Void contact
- Particle bursts on death, Void contact, mirror reflect

## 🔊 Audio Standards
- Web Audio API only (no external library)
- Brightness value fed directly into audio frequency in real-time
- At Brilliant: audible high-frequency hum
- All sounds: ambient drone, death, level-complete, Watcher thud/screech, mirror reflect
- "Tap to start" overlay unlocks AudioContext on first user gesture (required for mobile)

## 🛑 Anti-Patterns (Never Do)
- Never use AI-generated art or audio (disqualification)
- Never skip the 60fps performance check
- Never remove the "tap to start" overlay (mobile audio will break)
- Never claim a level is done without actually playing through it
- Never let context exceed 75% without /compact
- Never commit broken builds

## 📝 Commit Convention
feat: day N — <one-line summary>
