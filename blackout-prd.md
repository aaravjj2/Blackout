# Blackout — Product Requirements Document
**Version:** 1.0  
**Author:** Aarav  
**Jam:** Pixel Forge Jam 2026 (April 18–25)  
**Platform:** Browser (HTML5 Canvas), itch.io  
**Stack:** TypeScript · Phaser 3 · Web Audio API · Vite  
**Team size:** Solo  
**Status:** Pre-production

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Concept & Vision](#2-concept--vision)
3. [Game Overview](#3-game-overview)
4. [Core Mechanic Design](#4-core-mechanic-design)
5. [Enemy Design](#5-enemy-design)
6. [Level Design](#6-level-design)
7. [Audio System](#7-audio-system)
8. [Visual & Rendering System](#8-visual--rendering-system)
9. [UI & HUD](#9-ui--hud)
10. [Progression & Feel](#10-progression--feel)
11. [Technical Architecture](#11-technical-architecture)
12. [Scope & Constraints](#12-scope--constraints)
13. [7-Day Build Plan](#13-7-day-build-plan)
14. [Win Conditions & Jam Strategy](#14-win-conditions--jam-strategy)
15. [Itch.io Page Strategy](#15-itchio-page-strategy)
16. [Risk Register](#16-risk-register)
17. [Definition of Done](#17-definition-of-done)

---

## 1. Executive Summary

**Blackout** is a browser-based stealth-action game for Pixel Forge Jam 2026. The player controls a glowing entity navigating a pitch-black world. The twist: the player IS the light source, and every enemy in the game is attracted to, feeds on, or is disrupted by that light. The single mechanical axis — brightness — controls speed, visibility, and danger simultaneously, creating constant tension with zero tutorial needed.

The game is designed to win via two vectors:
1. **Community vote** — the gameplay GIF (tiny warm glow swarmed by moths in darkness) is an instant click-through hook on itch.io
2. **Judge quality bar** — the Web Audio reactive system, polished darkness rendering, and tight 15-minute level arc hit the craft standard that judges reward in the top 5

---

## 2. Concept & Vision

### 2.1 The Core Inversion

Every stealth game puts you in darkness hiding from light. Blackout inverts this completely: you cannot turn off your light. You ARE the light. This single reversal makes the player feel both powerful and hunted simultaneously — an emotional state that's rare and memorable.

### 2.2 Tone

Cold, quiet, beautiful, and tense. Not horror. Not action. The feeling of being a candle in a cathedral — you illuminate something vast and ancient that was doing fine without you, and now it knows you're there.

### 2.3 Reference Points

- **Hotline Miami** — moment-to-moment tension, instant death, fast restart
- **Noctua (indie)** — light as resource
- **Thomas Was Alone** — minimal visual style that still feels emotionally resonant
- **Nothing** is a direct mechanical competitor. This is novel.

### 2.4 One-Sentence Pitch

> "The darkness isn't empty. It's hungry. And you're the only light for miles."

---

## 3. Game Overview

| Attribute | Value |
|---|---|
| Genre | Stealth-action, top-down |
| Perspective | Top-down 2D |
| Controls | Keyboard (WASD + hold Space to dim) or mouse |
| Session length | 15–20 minutes to complete all 10 levels |
| Levels | 10, linear |
| Deaths | Instant, fast restart (< 1 second) |
| Browser target | Chrome, Firefox, Safari — HTML5 Canvas |
| Resolution | 960×540 internal, scales to viewport |
| Framerate target | 60 FPS |

### 3.1 Player Fantasy

The player should feel like a fugitive who cannot hide completely — always slightly visible, always one mistake from death, but impossibly skilled when they learn to control their brightness with precision. Expert play should look like rapid, deliberate pulsing of light — a strobe of bravery and stealth.

### 3.2 What the Player Does Each Second

- Reads the darkened room through brief brightness flashes
- Moves through corridors avoiding enemies they can barely see
- Makes real-time decisions about when to dim (safe, slow, blind) vs shine (fast, visible, deadly)
- Routes their own glow through mirror obstacles to unlock paths
- Manages the anxiety of the Watcher in later levels

---

## 4. Core Mechanic Design

### 4.1 The Brightness Axis

Brightness is the single input that drives all gameplay. It is a continuous value, not a toggle.

| State | Brightness Value | Movement Speed | Vision Radius | Enemy Alertness |
|---|---|---|---|---|
| Snuffed | 0–0.1 | 20% | 30px | None — enemies lose track |
| Dim | 0.1–0.4 | 50% | 80px | Low — Moths barely stir |
| Normal | 0.4–0.7 | 100% | 160px | Medium — Moths alert, move toward player |
| Bright | 0.7–0.9 | 140% | 260px | High — all nearby enemies converge |
| Brilliant | 0.9–1.0 | 170% | 380px | Critical — everything on screen pathfinds to player |

**Input mapping:**
- Default state: Normal (0.6)
- Hold `Space` or hold `Left Mouse`: ramps down toward Dim over 0.4 seconds
- Release: ramps back up to Normal over 0.3 seconds
- `Shift` or `Right Mouse`: ramps up toward Brilliant over 0.3 seconds (deliberate burst)

The ramp speeds are asymmetric by design. Dimming is slightly slower than brightening — it means the player can flash-bright quickly to read the room, but cannot instantly hide if they made a mistake.

### 4.2 Brightness as Audio

Brightness value is fed directly into the Web Audio system. At Brilliant, the player emits a faint but audible high-frequency hum. This is not ambient — this is the signal that enemies "hear." The audio and the visual danger indicator are the exact same system. This makes the mechanic feel viscerally embodied.

### 4.3 Movement

- WASD or arrow keys for movement
- Speed is a direct multiplier of brightness (see table above)
- No collision with enemies — contact = instant death
- Smooth acceleration/deceleration (ease-in-out, not instant)
- Player cannot move off-screen. Levels are contained spaces.

### 4.4 Mirror Interaction

Some levels contain Mirror objects (see Enemy Design §5.3). When the player's light ray hits a mirror surface:
- A reflected beam is cast in the mirror's preset angle
- This beam can trigger Light Sensors (doors, switches)
- This beam can also attract Moths in the direction of the reflection (useful misdirection)
- Player can route their own glow deliberately to solve locked passages

Mirror interaction requires the player to be at a specific brightness threshold (>0.5) to cast a beam strong enough to trigger sensors.

### 4.5 The Void Drain

Void enemies (§5.4) absorb light on contact. This permanently degrades the player's maximum brightness by one tier until the next level. Three Void contacts = player is locked to Snuffed-only = effectively unable to navigate = death.

This creates a resource management layer in later levels: the player must avoid Voids or accept degraded capability for the rest of the level.

---

## 5. Enemy Design

### 5.1 Moths

**Behavior:** Pure attraction toward brightness. No intelligence. Cluster together naturally due to shared target.

**Speed:** 85% of player's Normal speed. They can catch a Dimmed player if they're close enough.

**Vision:** No vision. Pure attraction radius based on brightness value.

**Alert radius:** Scales linearly with player brightness. At Brilliant, alerts any Moth on screen. At Dim, only Moths within 80px.

**Death:** None. Moths are permanent hazards. Contact = player death.

**Count per level:** 2 (tutorial) → 6 (mid) → 12 (late)

**Design purpose:** These are the baseline noise floor of danger. They teach the brightness axis. They also serve as environmental hazards that can be pointed at other things — a player who gets good at routing Moths with their own glow flickers is a genuinely skilled player.

**Visual:** Small (~8×8px), white-gray, with a faint trail. Slight wing-flutter animation (2-frame cycle).

### 5.2 Shades

**Behavior:** Fixed patrol paths. Do not react to light at all. Contact = instant death.

**Speed:** 60% of player Normal speed.

**Vision:** None. Entirely predictable patrol routes.

**Design purpose:** These are static obstacles the player routes around, not enemies they evade. They exist in pure Dim-mode — the contrast with Moths. Against Moths you manage brightness. Against Shades you manage position and timing.

**Patrol patterns:**
- Linear back-and-forth
- Circular/elliptical
- L-shaped corner patrol

**Visual:** Tall, dark, semi-transparent humanoid silhouette. Very faint blue outline. No face. Slow, deliberate animation.

### 5.3 Mirrors

**Classification:** Object/hazard, not an enemy per se.

**Behavior:** Stationary. Reflect the player's light beam when brightness > 0.5.

**Variants:**
- Fixed-angle mirror (single preset reflection direction)
- Pivot mirror (player can rotate by interacting with it — costs 0.3 seconds of standing still)

**Design purpose:** These introduce the puzzle layer without requiring complex UI. Routing your own glow through mirrors to open a door while simultaneously trying not to flood the room with light that attracts Moths is the game at its most elegant.

**Visual:** Rectangular silver/chrome tile. Brief prismatic flash when beam strikes it.

### 5.4 Voids

**Behavior:** Slow drift. Move vaguely toward player but with very low attraction coefficient. Feel less like predators and more like environmental fog.

**Speed:** 30% of player Normal.

**Contact effect:** Degrades max brightness tier by 1. Does NOT kill instantly (unlike all other enemies). This is a deliberate design choice — Void contact is a resource drain, not a death sentence. It lets players take a calculated hit.

**Visual:** Amorphous black shape, slightly darker than the surrounding darkness. Visible only in proximity (within 60px of player's light radius). Edges ripple slowly.

**Design purpose:** Introduces permanent resource management. Forces players to make a trade-off between safe pathing (longer, more exposed to Moths) and risky pathing (shorter, risks Void contact).

### 5.5 The Watcher

**Behavior:** One per late-game level. Massive (~40×40px). Tracks the player by the shape and movement of their light, not the intensity. Cannot be hidden from by dimming — only by putting a wall or obstacle between player and Watcher.

**Speed:** 45% of player Normal. Slow and inevitable.

**Aggro trigger:** Line of sight to any part of player's light radius. Once aggro'd, pursues for 8 seconds regardless of whether player hides. Loses aggro after 8 seconds of no LOS.

**Design purpose:** Forces players to think in three dimensions: brightness, position, and cover. Against Moths you manage brightness. Against Shades you manage timing. Against The Watcher you manage geometry. All three together = the final levels.

**Visual:** Large, vaguely humanoid, with its own faint cold-blue glow. This is the only other light source in the game. Its presence means the darkness isn't total — the player can see its silhouette from a distance.

**Audio:** Low rhythmic thud when moving. Stops completely when it pauses to scan. The silence is more frightening than the sound.

---

## 6. Level Design

### 6.1 Level Structure Philosophy

Each level introduces one new element. No level teaches two things at once. The first two levels are pure joy — no death pressure. Difficulty escalates through enemy count and combination, not through obscure mechanics.

**Target completion time per level:** 60–180 seconds for a skilled player, up to 5 minutes for first-timers.

**Total game length:** 15–20 minutes first playthrough. 8–10 minutes on mastery.

### 6.2 Level Specifications

#### Level 1 — The Corridor
- **Room:** Single long corridor, 960×200px playfield
- **Enemies:** 2 Moths
- **New mechanic:** Brightness axis (dim/normal/bright)
- **Goal:** Reach the exit door at the far end
- **Teaching moment:** Player learns that dimming makes Moths disinterested. They don't need to know why — they feel it.
- **No death possible in first 5 seconds** — Moths start far enough away that the player can explore freely before any threat exists

#### Level 2 — The Chamber
- **Room:** Open square room, 640×640px
- **Enemies:** 4 Moths
- **New mechanic:** None — consolidation level
- **Goal:** Collect 3 orbs scattered around the room, then reach exit
- **Teaching moment:** Player learns to use Brilliant briefly to see orb positions, then dim to navigate. The "flash to read, dim to move" rhythm is established here.

#### Level 3 — The Patrol
- **Room:** Corridor with two chambers connected
- **Enemies:** 2 Shades (patrol), 2 Moths
- **New mechanic:** Shades
- **Goal:** Navigate through patrol zones to exit
- **Teaching moment:** Shades don't react to light. Player discovers they can be Brilliant near a Shade safely — but that brightness alerts the Moths. Enemies are systems that interact.

#### Level 4 — The Maze
- **Room:** Small maze, 3×3 grid of corridors
- **Enemies:** 4 Shades (patrol), 3 Moths
- **New mechanic:** None — combination level
- **Goal:** Find path through maze to exit
- **Teaching moment:** Map-reading in darkness. Flash-reading the layout. Dim navigation through tight corridors with Shades.

#### Level 5 — The Mirror Room
- **Room:** Open chamber with 3 fixed mirrors and a locked door
- **Enemies:** 3 Moths
- **New mechanic:** Mirrors, Light Sensors
- **Goal:** Route beam through mirrors to hit sensor, unlock door, reach exit
- **Teaching moment:** Player discovers they can use their own brightness as a tool. The Moths will follow the reflected beam — this can be used to misdirect.

#### Level 6 — The Reflection Puzzle
- **Room:** Two-chamber puzzle space with pivot mirrors
- **Enemies:** 4 Moths, 2 Shades
- **New mechanic:** Pivot mirrors
- **Goal:** Two-step mirror puzzle — must rotate a pivot mirror to route beam to sensor
- **Teaching moment:** Standing still to rotate a mirror while Moths are active. Tension between puzzle-solving and survival.

#### Level 7 — The Drain
- **Room:** Winding corridor, moderately complex
- **Enemies:** 3 Voids, 3 Moths
- **New mechanic:** Voids
- **Goal:** Reach exit without collecting too many Void contacts
- **Teaching moment:** Voids are in the narrow sections. Player must choose: dim and slow (safe from Moths, but Voids drift and might catch you) or bright and fast (Moths alert, but you outrun Voids). No objectively correct answer.

#### Level 8 — The Degraded Run
- **Room:** Medium open space, multiple exit points (only one is real)
- **Enemies:** 4 Voids, 4 Moths, 1 Shade
- **New mechanic:** None — pressure test
- **Goal:** Find real exit before too many Void contacts
- **Teaching moment:** Playing with degraded brightness ceiling. If player has taken 2 Void hits, they are locked to Dim-only — they must navigate to the exit almost completely blind. Forces creative problem-solving.

#### Level 9 — The Watcher
- **Room:** Large open chamber, 960×640px, with scattered pillar obstacles
- **Enemies:** 1 Watcher, 3 Moths, 2 Voids
- **New mechanic:** The Watcher
- **Goal:** Reach exit at opposite corner
- **Teaching moment:** Player discovers Watcher reacts to light shape, not intensity. Dimming doesn't help. Hiding behind pillars does. First time they feel genuinely hunted by something intelligent.

#### Level 10 — The Extinguishing
- **Room:** Complex multi-chamber final level, 1280×640px
- **Enemies:** 1 Watcher, 8 Moths, 4 Voids, 3 Shades, 2 mirror puzzles
- **New mechanic:** None — everything combined
- **Goal:** Survive the full level. Reach the only dark room in the game — the exit, which is a room with NO light. No enemies. Peace.
- **Tone beat:** The final moment should feel like relief. The player extinguishes themselves (steps into the dark exit room) and that is the win state. The brightness flickers out. A single ambient tone fades in. The screen reads: "You were always the brightest thing here."

---

## 7. Audio System

### 7.1 Architecture

All audio is generated procedurally via Web Audio API. No audio files. This keeps the project asset-light and means all sounds are dynamically responsive to game state.

### 7.2 Player Sound

The player emits a continuous tone that scales with brightness. This is the diegetic representation of their light — in this world, light sounds like something.

| Brightness | Frequency | Waveform | Gain |
|---|---|---|---|
| Snuffed | — | — | 0 (silent) |
| Dim | 180 Hz | Sine | 0.04 |
| Normal | 320 Hz | Sine | 0.08 |
| Bright | 520 Hz | Sine + light triangle blend | 0.14 |
| Brilliant | 840 Hz | Sine + triangle | 0.22 |

The tone is run through a low-pass filter (cutoff 900 Hz) to prevent harshness. A slow LFO (0.3 Hz) applies gentle tremolo to the Brilliant state — the light "flickers" audibly.

### 7.3 Moth Sound

Each Moth emits a very faint wing-flutter sound (noise burst oscillating at 40–80 Hz) when within 200px of the player. Volume scales with proximity. When 3+ Moths are close simultaneously, a subtle harmonic builds — auditory warning of being surrounded.

### 7.4 Shade Sound

Silent normally. On patrol turn (direction change), a faint low "step" (sine wave pulse at 60 Hz, 80ms duration). This gives a skilled player an audio cue for Shade positions even when outside their vision radius.

### 7.5 Void Sound

A slow, low "breath" — sine wave at 40 Hz, with a 2-second attack/release envelope, cycling. Only audible within 100px. Unsettling, not violent. Like something patient.

### 7.6 The Watcher Sound

Low rhythmic thud when moving: bass pulse at 55 Hz, 200ms, every 1.2 seconds. Complete silence when the Watcher pauses to scan. This silence is intentional — it signals alertness and creates more fear than any sound could.

When The Watcher detects the player (aggro trigger): a single high-pitched screech (sawtooth at 1200 Hz, 300ms, then rapid decay). This is the panic signal. It plays once per aggro event.

### 7.7 Environmental Audio

Ambient: very low drone (sine at 30 Hz, barely audible — felt more than heard). This is the "silence" of the world before the player arrived. It grounds the audio space.

Mirror reflection: brief prismatic chord (C5 + E5, triangle wave, 150ms, fast decay). Subtle confirmation that a beam has connected.

Light Sensor trigger: ascending two-note pulse (G4 then C5, sine, 80ms each). Door unlock.

### 7.8 Goal/Win State Audio

When the player reaches the final dark room in Level 10: all sounds fade over 2 seconds. A single note (A4, sine, very soft) fades in. Holds for 3 seconds. Fades out. Silence.

---

## 8. Visual & Rendering System

### 8.1 Darkness Overlay Technique

The core visual effect is implemented using Canvas 2D compositing — NOT a Phaser shader, NOT an overlay sprite with cutouts. This is important for performance and flexibility.

**Implementation:**

```javascript
// Step 1: Draw the game world normally to main canvas
ctx.drawImage(worldCanvas, 0, 0);

// Step 2: Create a darkness layer
const darknessCanvas = document.createElement('canvas');
darknessCanvas.width = gameWidth;
darknessCanvas.height = gameHeight;
const dCtx = darknessCanvas.getContext('2d');

// Fill with near-black (not pure black — slightly warm #0A0806)
dCtx.fillStyle = 'rgba(10, 8, 6, 0.96)';
dCtx.fillRect(0, 0, gameWidth, gameHeight);

// Cut out the player's light radius using destination-out
dCtx.globalCompositeOperation = 'destination-out';

// Radial gradient for soft light falloff
const gradient = dCtx.createRadialGradient(
  playerX, playerY, 0,
  playerX, playerY, lightRadius
);
gradient.addColorStop(0, 'rgba(255, 220, 160, 1.0)');   // warm center
gradient.addColorStop(0.4, 'rgba(255, 200, 120, 0.9)');
gradient.addColorStop(0.75, 'rgba(255, 180, 80, 0.5)');
gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0)');         // transparent edge

dCtx.fillStyle = gradient;
dCtx.beginPath();
dCtx.arc(playerX, playerY, lightRadius, 0, Math.PI * 2);
dCtx.fill();

// Step 3: Composite darkness layer onto main canvas
ctx.globalCompositeOperation = 'source-over';
ctx.drawImage(darknessCanvas, 0, 0);
```

This renders a warm, soft-edged circle of light in total darkness. The warm color tint (#FFDC80 at center → transparent at edge) makes the player feel like a flame, not a flashlight.

### 8.2 Light Radius Values

| Brightness State | Light Radius (px at 960×540) |
|---|---|
| Snuffed | 30 |
| Dim | 80 |
| Normal | 160 |
| Bright | 260 |
| Brilliant | 380 |

Transitions between radii are smoothly interpolated (lerp factor 0.15 per frame at 60fps).

### 8.3 The Watcher's Light

The Watcher has its own cold-blue glow (hex #8AB4E8 center, transparent edge), radius 120px. This is rendered using the same compositing technique but applied to a separate layer composited before the player's light. The contrast between warm (player) and cold (Watcher) makes them visually distinct at a glance.

### 8.4 World Visuals

The underlying world is drawn simply — geometric shapes, no detailed art required. This is a 7-day project.

- **Walls:** Dark charcoal (#1A1816), outlined with a barely-visible 1px warm-gray line (#2E2B28)
- **Floor:** Near-black (#0D0B09) — only visible within the player's light radius
- **Exits:** Softly glowing teal rectangle (#1D9E75) — visible even in darkness to give players direction
- **Moths:** White-gray circles (~8px), with a 3px motion trail
- **Shades:** Dark rectangular silhouettes (~12×28px), very slight blue-tint
- **Voids:** Amorphous blob (bezier path), pure black, barely distinguishable from darkness — intentional
- **Mirrors:** Silver rectangles with a single bright specular pixel

### 8.5 Screen Shake

On player death: brief screen shake (4px amplitude, 0.3s duration, exponential decay).
On Void contact: lighter shake (2px, 0.15s) — a "hit" feeling without a death reaction.
On Mirror beam connect: no shake — a subtle prismatic particle instead.

### 8.6 Particle Effects

- Player death: 8–12 warm-color particles burst outward from player position, fade over 0.5s
- Void contact: 4–6 dark particles pulled inward toward the Void
- Mirror beam: 3–4 white prismatic particles at reflection point

Particles are implemented as simple Phaser GameObjects with custom update logic — no particle plugin dependency.

### 8.7 Art Style

Pixel-adjacent geometric. Everything is squares, circles, and simple paths. No detailed pixel art required. The darkness does the heavy aesthetic lifting — the world underneath doesn't need to be beautiful because you can barely see it.

**Color palette:**
- Background: #0A0806 (near-black warm)
- Player warm light: #FFDC80 → #FFB840 → transparent
- Watcher cold light: #8AB4E8 → transparent
- Exits/safe zones: #1D9E75
- UI text: #F5F0E8
- UI muted: #6B6560

---

## 9. UI & HUD

### 9.1 Design Principle

Almost none. The game state is communicated through the world, not the interface. Players should never need to look away from the gameplay area.

### 9.2 In-Game HUD

**Brightness indicator:** A subtle arc in the bottom-left corner (not a bar — too video-gamey). The arc fills warm/amber as brightness increases. At Brilliant it pulses slightly. Radius ~24px, always visible.

**Void damage indicator:** Small dots in the top-left, 3 total. Each Void contact dims one dot. When all 3 are dimmed: a faint red tint appears at screen edges for 0.5s, warning the player they are one contact from being permanently dimmed.

**Level counter:** Tiny number in the top-right corner. That's it. No level name, no progress bar.

**Nothing else.** No score. No timer. No health bar.

### 9.3 Death Screen

Extremely minimal. The screen doesn't flash or transition dramatically. The warm light simply... goes out. Darkness for 0.3 seconds. Then a single line of text fades in at center:

`extinguished.`

Below it, after 0.8 seconds:

`[space] to rekindle`

The restart is instant. Under 1 second from death to back in the level.

### 9.4 Level Complete Screen

The player steps into the exit (teal door). The screen doesn't cut — the light fades slowly over 1.5 seconds. A brief text appears:

`darkness holds.`

Then the next level loads (fade-in from black, no loading screen).

### 9.5 Main Menu

Near-total darkness. A single warm glow at center — the player "entity" sitting still. Title text: `BLACKOUT` in small, spaced-out letters just inside the light radius.

Two options below:
- `begin`
- `how to play` (brief, one-screen)

No version number. No credits on main menu. No options menu for jam build.

### 9.6 How to Play Screen

One screen. No scroll.

```
move          WASD / arrows
dim           hold space / left click  
brighten      shift / right click

moths fear nothing. they are drawn to light.
stay dim. stay slow. stay alive.
```

That's the entire tutorial text. The rest is taught in Level 1.

### 9.7 Final Screen (Level 10 Complete)

Black screen. No player glow. A single line fades in after 3 seconds of silence:

`You were always the brightest thing here.`

No restart prompt. Just that line. Players who finish should sit with it for a moment.

Below, after 5 seconds:

`[space] to return to darkness`

Which brings them back to the main menu.

---

## 10. Progression & Feel

### 10.1 Difficulty Curve

```
Level:    1    2    3    4    5    6    7    8    9    10
Tension:  1    2    3    4    5    6    6    7    8    10
Enemy ct: 2    4    4    7    3    6    6    8    6    15+
New sys:  *         *         *    *    *         *
```

Tension deliberately plateaus at Level 6–7 before spiking at 9 and 10. The plateau gives players confidence before the final escalation breaks it.

### 10.2 The "Aha" Moments

Every great jam game has one moment where the player says "oh, THAT'S what this is." Blackout has three designed-in:

1. **Level 2, first time dimming near a Moth swarm:** Player realizes the Moths are backing off. They test it deliberately. They understand the axis. This is the game.
2. **Level 5, routing a mirror beam:** Player uses their own glow as a tool for the first time. The mechanic inverts — light isn't just danger, it's agency.
3. **Level 9, first Watcher encounter:** Player tries to hide by dimming, Watcher still comes. They panic, run, hide behind a pillar — it stops. They learn geometry beats intensity. This is a genuine "oh no" moment followed by "oh I see."

### 10.3 Death & Restart Philosophy

Death is fast, restarting is faster, judgment is absent. No "YOU DIED" splash. No fanfare. The light goes out. You rekindle. The game respects the player's time.

Checkpoints: none in the jam build. Levels are short enough (60–180s) that full restarts are fine. If a level ever feels too long to restart from scratch, it should be split.

### 10.4 Skill Expression

A first-time player who completes the game is doing well. A skilled player does something different: they flash-read rooms with precise brightness bursts, use Moths as misdirection tools, route mirror beams preemptively, and navigate Level 10 with almost no deaths. The skill ceiling is real and visible from the first run — players can see the better version of themselves playing.

---

## 11. Technical Architecture

### 11.1 Tech Stack

| Component | Technology | Rationale |
|---|---|---|
| Engine | Phaser 3.60+ | Familiar from Momentum Mirror. HTML5 Canvas, scene management, input, physics primitives |
| Language | TypeScript (strict) | Same as Momentum Mirror. Type safety pays off under jam pressure |
| Build tool | Vite | Hot reload, fast HMR, small output bundle |
| Audio | Web Audio API (raw) | No library. Already implemented in Momentum Mirror. Full control. |
| Physics | None (custom) | Enemies use simple vector math and distance checks. No Matter.js needed — this is not a physics game. |
| Pathfinding | Custom grid BFS | Simple enough for the level sizes. No EasyStar.js dependency needed. |
| Deployment | Vite build → Vercel | Same pipeline as Momentum Mirror |

### 11.2 Scene Structure

```
BootScene
  └── Preloads assets, initializes audio context
MainMenuScene
  └── Title, begin, how-to-play
HowToPlayScene
  └── Single screen, returns to menu
GameScene (primary)
  ├── LevelLoader
  ├── Player
  ├── EnemyManager
  │   ├── MothGroup
  │   ├── ShadeGroup
  │   ├── VoidGroup
  │   └── Watcher
  ├── LightRenderer
  ├── AudioEngine
  ├── MirrorSystem
  └── HUD
LevelTransitionScene
  └── Fade, brief text, load next level
EndScene
  └── Final text, return to menu
```

### 11.3 Player Class

```typescript
interface PlayerState {
  x: number;
  y: number;
  brightness: number;          // 0.0 – 1.0, live value
  targetBrightness: number;    // where brightness is ramping toward
  maxBrightness: number;       // degraded by Void contact, starts at 1.0
  voidContacts: number;        // 0–3, caps at 3
  speed: number;               // calculated from brightness curve
  lightRadius: number;         // calculated from brightness curve
  alive: boolean;
}
```

### 11.4 LightRenderer

Runs as a post-process step after all game objects are drawn. Manages:
- Darkness canvas (off-screen)
- Player radial gradient cutout
- Watcher cold-glow cutout
- Mirror beam rendering (line from player through mirror to terminal point)
- Compositing onto main canvas

The LightRenderer is the most critical system. It must run at 60fps. Budget: <2ms per frame.

### 11.5 AudioEngine

```typescript
class AudioEngine {
  private ctx: AudioContext;
  private playerOscillator: OscillatorNode;
  private playerGain: GainNode;
  private playerFilter: BiquadFilterNode;
  private playerLFO: OscillatorNode;
  private ambientDrone: OscillatorNode;
  
  updateBrightness(brightness: number): void;
  playMothProximity(count: number, proximity: number): void;
  playShadeStep(): void;
  playVoidContact(): void;
  playMirrorReflect(): void;
  playSensorTrigger(): void;
  playWatcherAggro(): void;
  playDeath(): void;
  playWin(): void;
  fadeToSilence(duration: number): void;
}
```

### 11.6 Enemy Base Class

```typescript
abstract class Enemy {
  abstract update(player: PlayerState, dt: number): void;
  abstract checkCollision(player: PlayerState): boolean;
  
  protected x: number;
  protected y: number;
  protected speed: number;
}
```

Each enemy type extends this with its own update logic. Enemy logic is deliberately kept simple — no complex state machines.

### 11.7 MirrorSystem

```typescript
interface Mirror {
  x: number;
  y: number;
  angle: number;       // reflection normal angle in radians
  isPivot: boolean;    // can player rotate this?
}

interface LightSensor {
  x: number;
  y: number;
  targetObjectId: string;  // door/switch to trigger
  isActive: boolean;
}
```

Beam casting: raycast from player position in direction of mirror surface, reflect off mirror's normal, cast to wall or sensor. Uses simple vector reflection math — no physics engine.

### 11.8 Level Data Format

```typescript
interface LevelData {
  id: number;
  width: number;
  height: number;
  walls: Rect[];
  playerStart: Vector2;
  exit: Rect;
  moths: Vector2[];
  shades: ShadeData[];       // includes patrol path
  voids: Vector2[];
  watcher: Vector2 | null;
  mirrors: Mirror[];
  sensors: LightSensor[];
  doors: DoorData[];
  collectibles: Vector2[];   // for Level 2 orbs
}
```

Level data is plain TypeScript objects — no external files. Defined in `src/levels/LevelData.ts`. Same pattern as Momentum Mirror.

### 11.9 Performance Targets

| System | Budget |
|---|---|
| LightRenderer | < 2ms/frame |
| Enemy update (all) | < 1ms/frame |
| Audio updates | < 0.5ms/frame |
| Total frame budget | < 16.67ms (60fps) |

Constraint: The darkness compositing is the main performance risk. Must be profiled on Day 1.

---

## 12. Scope & Constraints

### 12.1 In Scope (Jam Build)

- 10 levels, linear
- 5 enemy types (Moth, Shade, Mirror, Void, Watcher)
- Full brightness axis mechanic
- Complete Web Audio reactive system
- Main menu, how-to-play, death/win screens
- Browser-playable HTML5 build
- Mobile touch support (tap-hold to dim, double-tap to brighten)

### 12.2 Out of Scope (Post-Jam)

- Level editor
- Custom level sharing
- Online leaderboard
- Controller support
- Save/resume mid-game
- Settings menu (audio volume, etc.)
- Achievements
- Any story beyond the final screen text

### 12.3 Hard Constraints

- No AI-generated art or audio
- Browser-playable (no download required)
- Must credit all pre-made assets if any are used
- Theme note must accompany submission (explain how Blackout interprets the jam theme)

### 12.4 Quality Bar

A submission that "works" is not the goal. The minimum acceptable bar is:
- The darkness rendering feels beautiful and atmospheric
- Death-to-restart is under 1 second
- Audio reactivity is clearly noticeable to a first-time player
- Level 1 requires zero instructions to understand

---

## 13. 7-Day Build Plan

### Day 1 — Light
**Goal:** The game looks and feels incredible with nothing else implemented.

Tasks:
- Vite + Phaser 3 + TypeScript project setup (30 min — reuse Momentum Mirror config)
- Canvas compositing darkness overlay with radial gradient cutout
- Player movement (WASD, smooth acceleration)
- Brightness axis: hold Space to dim, Shift to brighten, smooth ramp
- Light radius interpolates with brightness
- Web Audio player tone (basic — just the oscillator scaling with brightness)
- **Done when:** Moving a glowing dot through pitch darkness feels atmospheric

**Risk:** Compositing performance. If < 60fps on Day 1, switch to Phaser's built-in graphics pipeline with a mask.

---

### Day 2 — Moths
**Goal:** The core tension loop is alive.

Tasks:
- Moth entity: vector attraction toward player scaled by brightness
- Boid-lite flocking (shared target + slight separation force)
- Death on contact: light-out animation, death screen, instant restart
- Lives removed — instant restart is the system
- Web Audio moth proximity flutter
- Level 1 layout in LevelData.ts
- Basic wall collision (player and moths)
- **Done when:** Level 1 is playable and tense

---

### Day 3 — Shades + Level Structure
**Goal:** Full level loading system and second enemy type.

Tasks:
- Shade entity: patrol path system (linear and elliptical variants)
- LevelLoader: reads LevelData, instantiates all objects
- LevelTransitionScene: fade + text + load next
- Levels 1–4 layouts and data
- HUD: brightness arc indicator, Void damage dots (placeholder)
- Main menu scene (basic — just title and begin button)
- **Done when:** Levels 1–4 playable end-to-end

---

### Day 4 — Mirrors + Voids
**Goal:** The puzzle layer and resource management layer are in.

Tasks:
- MirrorSystem: raycast reflection, beam rendering
- LightSensor + door unlock
- Pivot mirror interaction (stand + interact key)
- Void entity: slow drift, contact brightness degradation
- Void damage HUD dots functional
- Levels 5–8 layouts and data
- Audio: mirror reflect chord, sensor trigger, Void contact
- **Done when:** Levels 5–8 playable with all mechanics functional

---

### Day 5 — The Watcher + Audio Pass
**Goal:** Final enemy type and full audio system.

Tasks:
- Watcher entity: LOS detection, shape-tracking aggro, pillar-blocking
- Watcher cold-blue glow in LightRenderer
- Watcher audio: thud, silence, aggro screech
- Full AudioEngine class: all sounds implemented
- Level 9 layout
- Level 10 layout (the final level — design carefully)
- End screen with final text
- **Done when:** All 10 levels exist, game is completable start to finish

---

### Day 6 — Polish
**Goal:** The game feels professional.

Tasks:
- Screen shake (death, Void contact)
- Particle bursts (death, Void contact, mirror reflect)
- Moth wing-flutter animation
- Shade silhouette animation
- Mobile touch controls (tap-hold to dim, double-tap to brighten)
- Death screen text and restart flow refinement
- Level complete screen text refinement
- Audio tuning pass (all volume levels, frequency balancing)
- **Done when:** The game feels alive, not just functional

---

### Day 7 — Ship
**Goal:** Live on itch.io before the 11:59pm deadline.

Tasks:
- `npm run build` + Vite output
- Deploy to Vercel (same as Momentum Mirror pipeline)
- itch.io page:
  - Title and tagline
  - Gameplay GIF (record 30-second clip showing darkness + moths + mirror routing)
  - Controls listed
  - Theme note written
  - Credits section
- Test in Chrome, Firefox, Safari on phone
- Post in Pixel Forge Discord with WIP GIF
- Submit to jam page
- **Done when:** Submitted

---

## 14. Win Conditions & Jam Strategy

### 14.1 Community Vote Strategy (get into top 15)

The community vote determines who the judges even see. The itch.io page is the conversion funnel.

**GIF strategy:** The thumbnail/GIF needs to show:
1. Pitch darkness
2. A small warm glow moving
3. Moths converging
4. Player dimming and disappearing
5. Moths stop. Darkness. Tension.

This 5-second loop is more compelling than any amount of description text.

**Discord engagement:** Post WIP screenshots in the Pixel Forge Discord on Days 2, 4, and 6. Day 2 (moths converging on glow) is the most shareable moment. Ask for feedback sincerely. Reply to others' games with real feedback — the community votes for people they've interacted with.

**Play during voting period:** Play every game submitted (or as many as possible). Leave thoughtful ratings. The voting period is social, not just competitive.

### 14.2 Judge Quality Strategy (top 5 from top 15)

Judges at this level are looking for games that feel complete and intentional.

**Craft signals:**
- The darkness rendering quality (not just "it works" but the warmth of the gradient, the soft falloff)
- The audio reactivity (first-time players notice and mention it in ratings — it's rare in jam games)
- The minimal UI (judges reward restraint)
- The final screen text (judges remember it — it's the last thing they experience)

**Theme note:** Write the theme note assuming the judge is reading it. Connect the game's core inversion (player IS the light) to whatever the theme word is. This is 3–4 sentences. Don't undersell it.

### 14.3 Theme Flexibility Map

| Theme word | Blackout connection |
|---|---|
| Shadow | You cast no shadow. You ARE the shadow of something else. |
| Signal | Your brightness is a signal. You cannot turn it off. |
| Hollow | The world is hollow — empty, dark, echoing. You fill it with light against your will. |
| Flicker | Your brightness flickers between states. Mastery is controlling the flicker. |
| Alone | You are the only warm thing in a cold world. Everything has noticed. |
| Echo | Your light echoes off mirrors. The echo is both tool and danger. |
| Fade | Void contacts degrade your light. The game is a slow fade. |
| Void | The Void enemies. The darkness itself. The absence of everything. |
| Beacon | You are an involuntary beacon. The whole game is fighting your own nature. |
| Burn | You burn. Everything moths do to flames. |

---

## 15. Itch.io Page Strategy

### 15.1 Title & Tagline

**Title:** BLACKOUT  
**Tagline:** The darkness isn't empty. It's hungry. And you're the only light for miles.

### 15.2 Description (full)

```
You are light.

Not a hero carrying a torch. Not a soldier with a flashlight. You are the light itself — 
a glowing entity navigating a pitch-black world that has learned, over centuries of 
total darkness, to eat anything that shines.

Hold space to dim yourself. Move slower, see less, survive longer.

Release and you shine. You run fast. You see the room. Everything converges on you.

This is the only mechanic. Everything else follows from it.

— 10 levels
— 5 enemy types, each responding to your light differently
— no UI. no tutorial. the darkness teaches.
— ~15 minutes to complete

Built in 7 days for Pixel Forge Jam 2026.
```

### 15.3 Controls (on page)

```
move        WASD / arrows
dim         hold Space / hold left click
brighten    Shift / right click
```

### 15.4 Credits

```
Everything by [your name]
Built with Phaser 3 + TypeScript + Web Audio API
[Any credited pre-made assets listed here]
```

### 15.5 Tags

`stealth` `atmospheric` `dark` `light` `minimalist` `jam` `pixel` `top-down` `web`

---

## 16. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Compositing performance < 60fps | Medium | High | Profile Day 1. Fallback: Phaser mask instead of raw canvas composite. |
| Watcher AI too complex | Low | Medium | Simplify to "pursue player if LOS, else wander." Doesn't need to be sophisticated. |
| Level design feels unfair | Medium | High | Playtest Level 7–10 every day from Day 5. Adjust enemy counts ruthlessly. |
| Web Audio context blocked on mobile | Medium | Medium | Add "tap to start" overlay to unlock AudioContext on first user gesture. |
| Mirror raycast edge cases | Low | Low | Limit beams to straight lines only (no angle chain reflections). One bounce max. |
| 7 days runs out before Level 10 | Low | High | Levels 1–8 are the jam. Levels 9–10 are the judges' impression. Protect Day 5. |
| Theme announced doesn't fit | Very Low | Medium | See §14.3 — Blackout fits ~15 theme words. |

---

## 17. Definition of Done

The game is complete and ready to submit when all of the following are true:

**Functional:**
- [ ] All 10 levels are completable without bugs
- [ ] Restart works from death screen in under 1 second
- [ ] Browser build runs at 60fps in Chrome on a mid-range laptop
- [ ] Mobile touch controls functional
- [ ] Audio works (requires first user gesture on mobile)

**Quality:**
- [ ] Darkness rendering has warm gradient, soft falloff — not harsh or flat
- [ ] Audio brightness reactivity is noticeable to a first-time player
- [ ] Death feels fast, not punishing
- [ ] Level 1 is understandable with zero instructions read

**Shipped:**
- [ ] Deployed to Vercel, itch.io page live
- [ ] Gameplay GIF embedded in page header
- [ ] Controls listed on page
- [ ] Theme note written and submitted
- [ ] All pre-made assets credited (or none used)
- [ ] Posted in Pixel Forge Discord

---

*PRD version 1.0 — complete for jam submission. No further sections required.*
