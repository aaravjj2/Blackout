import type { Rect } from '../utils/helpers.js';
import type { Mirror, LightSensor, Door } from '../systems/MirrorSystem.js';

export interface ShadeData {
  x: number;
  y: number;
  patrolType: 'linear' | 'elliptical';
  patrolPath: { x: number; y: number }[];
  speed: number;
}

export interface LevelData {
  id: number;
  name: string;
  width: number;
  height: number;
  walls: Rect[];
  playerStart: { x: number; y: number };
  exit: Rect;
  moths: { x: number; y: number }[];
  shades: ShadeData[];
  voids: { x: number; y: number }[];
  watcher: { x: number; y: number } | null;
  collectibles: { x: number; y: number }[];
  mirrors: Mirror[];
  sensors: LightSensor[];
  doors: Door[];
}

// Level 1 — The Awakening (teaches brightness ↔ moths)
const LEVEL_1: LevelData = {
  id: 1, name: 'The Awakening', width: 960, height: 540,
  walls: [
    // Outer boundary
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 },
    // Exit wall with gap
    { x: 880, y: 0, w: 80, h: 180 }, { x: 880, y: 340, w: 80, h: 200 },
    // Starting alcove wall (gives player a safe space to learn movement)
    { x: 40, y: 200, w: 120, h: 20 },
    // First turn — forces player toward moth cluster
    { x: 240, y: 40, w: 20, h: 180 },
    // Mid-corridor wall — creates two paths, moths patrol between them
    { x: 380, y: 280, w: 20, h: 220 },
    // Second obstacle — moths cluster near here
    { x: 520, y: 40, w: 20, h: 200 },
    // Final gauntlet wall — player must squeeze past moths
    { x: 660, y: 300, w: 20, h: 200 },
    // Cover near exit (player can dim and hide)
    { x: 760, y: 40, w: 20, h: 120 },
  ],
  playerStart: { x: 100, y: 120 },
  exit: { x: 880, y: 180, w: 30, h: 160 },
  // 5 moths: staggered placement creates teaching moments
  // Moth 1: visible from start, teaches "light attracts"
  // Moth 2-3: mid-level, teaches "dim to sneak past"
  // Moth 4-5: near exit, final gauntlet
  moths: [
    { x: 200, y: 300 },   // Early — visible, approachable
    { x: 350, y: 180 },   // Mid — patrols between walls
    { x: 500, y: 350 },   // Mid — opposite side
    { x: 700, y: 200 },   // Late — guards final stretch
    { x: 780, y: 380 },   // Exit guard
  ],
  shades: [], voids: [], watcher: null, collectibles: [],
  mirrors: [], sensors: [], doors: [],
};

// Level 2 — The Chamber (full viewport, collectible orbs + moths)
const LEVEL_2: LevelData = {
  id: 2, name: 'The Chamber', width: 960, height: 540,
  walls: [
    // Outer boundary
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 },
    // Exit wall with gap
    { x: 880, y: 0, w: 80, h: 180 }, { x: 880, y: 360, w: 80, h: 180 },
    // Interior pillars (obstacles creating paths)
    { x: 200, y: 140, w: 50, h: 50 },
    { x: 400, y: 300, w: 50, h: 50 },
    { x: 600, y: 160, w: 50, h: 50 },
    { x: 700, y: 380, w: 50, h: 50 },
    // Divider creating two paths
    { x: 460, y: 40, w: 25, h: 160 },
    { x: 460, y: 340, w: 25, h: 160 },
  ],
  playerStart: { x: 100, y: 270 },
  exit: { x: 880, y: 180, w: 30, h: 180 },
  moths: [{ x: 250, y: 200 }, { x: 500, y: 150 }, { x: 650, y: 350 }, { x: 350, y: 420 }],
  shades: [], voids: [], watcher: null,
  collectibles: [{ x: 160, y: 120 }, { x: 530, y: 270 }, { x: 750, y: 200 }],
  mirrors: [], sensors: [], doors: [],
};

// Level 3 — The Patrol
const LEVEL_3: LevelData = {
  id: 3, name: 'The Patrol', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 920, y: 0, w: 40, h: 540 },
    { x: 300, y: 40, w: 30, h: 180 }, { x: 300, y: 320, w: 30, h: 180 },
    { x: 630, y: 40, w: 30, h: 180 }, { x: 630, y: 320, w: 30, h: 180 },
    { x: 500, y: 200, w: 40, h: 140 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 870, y: 220, w: 30, h: 100 },
  moths: [{ x: 450, y: 150 }, { x: 700, y: 400 }],
  shades: [
    { x: 450, y: 270, patrolType: 'linear', patrolPath: [{ x: 350, y: 270 }, { x: 580, y: 270 }], speed: 100 },
    { x: 750, y: 150, patrolType: 'linear', patrolPath: [{ x: 750, y: 100 }, { x: 750, y: 440 }], speed: 80 },
  ],
  voids: [], watcher: null, collectibles: [],
  mirrors: [], sensors: [], doors: [],
};

// Level 4 — The Maze
const LEVEL_4: LevelData = {
  id: 4, name: 'The Maze', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 920, y: 0, w: 40, h: 200 },
    { x: 920, y: 340, w: 40, h: 200 },
    { x: 200, y: 140, w: 200, h: 25 }, { x: 520, y: 100, w: 25, h: 100 },
    { x: 100, y: 280, w: 150, h: 25 }, { x: 400, y: 260, w: 200, h: 25 },
    { x: 700, y: 280, w: 150, h: 25 },
    { x: 250, y: 400, w: 25, h: 100 }, { x: 600, y: 380, w: 200, h: 25 },
    { x: 500, y: 140, w: 80, h: 25 },
  ],
  playerStart: { x: 80, y: 80 },
  exit: { x: 920, y: 200, w: 30, h: 140 },
  moths: [{ x: 300, y: 200 }, { x: 600, y: 400 }, { x: 800, y: 150 }],
  shades: [
    { x: 300, y: 400, patrolType: 'linear', patrolPath: [{ x: 150, y: 400 }, { x: 450, y: 400 }], speed: 90 },
    { x: 600, y: 200, patrolType: 'linear', patrolPath: [{ x: 600, y: 150 }, { x: 600, y: 350 }], speed: 85 },
    { x: 800, y: 350, patrolType: 'linear', patrolPath: [{ x: 700, y: 350 }, { x: 850, y: 350 }], speed: 95 },
    { x: 150, y: 180, patrolType: 'elliptical', patrolPath: [{ x: 150, y: 160 }, { x: 200, y: 200 }, { x: 150, y: 240 }, { x: 100, y: 200 }], speed: 75 },
  ],
  voids: [], watcher: null, collectibles: [],
  mirrors: [], sensors: [], doors: [],
};

// Level 5 — The Mirror Room
const LEVEL_5: LevelData = {
  id: 5, name: 'The Mirror Room', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 880, y: 0, w: 80, h: 200 },
    { x: 880, y: 340, w: 80, h: 200 },
    // Internal obstacles
    { x: 300, y: 150, w: 80, h: 25 }, { x: 600, y: 350, w: 80, h: 25 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 880, y: 200, w: 30, h: 140 },
  moths: [{ x: 250, y: 200 }, { x: 500, y: 300 }, { x: 700, y: 200 }],
  shades: [], voids: [], watcher: null, collectibles: [],
  mirrors: [
    { x: 350, y: 270, angle: Math.PI / 4, isPivot: false, width: 20, height: 6 },
    { x: 550, y: 200, angle: -Math.PI / 6, isPivot: false, width: 20, height: 6 },
    { x: 700, y: 350, angle: Math.PI / 3, isPivot: false, width: 20, height: 6 },
  ],
  sensors: [
    { x: 840, y: 270, doorId: 'exit-door', isActive: false, radius: 30 },
  ],
  doors: [
    { id: 'exit-door', rect: { x: 860, y: 200, w: 20, h: 140 }, isOpen: false },
  ],
};

// Level 6 — The Reflection Puzzle (pivot mirrors)
const LEVEL_6: LevelData = {
  id: 6, name: 'The Reflection', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 880, y: 0, w: 80, h: 180 },
    { x: 880, y: 360, w: 80, h: 180 },
    // Divider between chambers
    { x: 450, y: 40, w: 30, h: 180 }, { x: 450, y: 320, w: 30, h: 180 },
    // Internal obstacles
    { x: 200, y: 250, w: 100, h: 25 }, { x: 650, y: 200, w: 80, h: 25 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 880, y: 180, w: 30, h: 180 },
  moths: [{ x: 200, y: 150 }, { x: 350, y: 400 }, { x: 600, y: 300 }, { x: 750, y: 150 }],
  shades: [
    { x: 600, y: 400, patrolType: 'linear', patrolPath: [{ x: 500, y: 400 }, { x: 800, y: 400 }], speed: 80 },
    { x: 300, y: 350, patrolType: 'linear', patrolPath: [{ x: 300, y: 250 }, { x: 300, y: 450 }], speed: 75 },
  ],
  voids: [], watcher: null, collectibles: [],
  mirrors: [
    { x: 250, y: 270, angle: Math.PI / 4, isPivot: true, width: 20, height: 6 },
    { x: 600, y: 270, angle: -Math.PI / 3, isPivot: false, width: 20, height: 6 },
  ],
  sensors: [
    { x: 840, y: 270, doorId: 'exit-door', isActive: false, radius: 30 },
  ],
  doors: [
    { id: 'exit-door', rect: { x: 860, y: 180, w: 20, h: 180 }, isOpen: false },
  ],
};

// Level 7 — The Drain (voids introduced)
const LEVEL_7: LevelData = {
  id: 7, name: 'The Drain', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 880, y: 0, w: 80, h: 200 },
    { x: 880, y: 340, w: 80, h: 200 },
    // Winding corridor walls
    { x: 200, y: 40, w: 25, h: 180 },
    { x: 200, y: 320, w: 25, h: 180 },
    { x: 450, y: 40, w: 25, h: 220 },
    { x: 450, y: 360, w: 25, h: 140 },
    { x: 650, y: 140, w: 25, h: 220 },
    { x: 650, y: 440, w: 25, h: 60 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 880, y: 200, w: 30, h: 140 },
  moths: [{ x: 300, y: 150 }, { x: 500, y: 400 }, { x: 750, y: 250 }],
  shades: [], watcher: null, collectibles: [],
  voids: [{ x: 320, y: 270 }, { x: 550, y: 200 }, { x: 750, y: 350 }],
  mirrors: [], sensors: [], doors: [],
};

// Level 8 — The Degraded Run (multiple voids + moths + shade)
const LEVEL_8: LevelData = {
  id: 8, name: 'The Degraded', width: 960, height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 }, { x: 880, y: 0, w: 80, h: 160 },
    { x: 880, y: 240, w: 80, h: 60 }, { x: 880, y: 380, w: 80, h: 160 },
    // Internal walls creating multiple paths
    { x: 200, y: 150, w: 25, h: 200 },
    { x: 400, y: 40, w: 25, h: 200 },
    { x: 400, y: 340, w: 25, h: 160 },
    { x: 600, y: 100, w: 25, h: 150 },
    { x: 600, y: 350, w: 25, h: 150 },
    { x: 750, y: 200, w: 25, h: 140 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 880, y: 300, w: 30, h: 80 },
  moths: [{ x: 150, y: 150 }, { x: 300, y: 400 }, { x: 500, y: 250 }, { x: 700, y: 400 }],
  shades: [
    { x: 500, y: 300, patrolType: 'linear', patrolPath: [{ x: 450, y: 300 }, { x: 580, y: 300 }], speed: 85 },
  ],
  voids: [{ x: 300, y: 200 }, { x: 500, y: 450 }, { x: 700, y: 150 }, { x: 800, y: 350 }],
  watcher: null, collectibles: [],
  mirrors: [], sensors: [], doors: [],
};

// Level 9 — The Watcher
const LEVEL_9: LevelData = {
  id: 9, name: 'The Watcher', width: 960, height: 640,
  walls: [
    { x: 0, y: 0, w: 960, h: 40 }, { x: 0, y: 600, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 640 }, { x: 880, y: 0, w: 80, h: 250 },
    { x: 880, y: 390, w: 80, h: 250 },
    // Scattered pillar obstacles (for hiding from Watcher)
    { x: 200, y: 180, w: 60, h: 60 },
    { x: 400, y: 350, w: 60, h: 60 },
    { x: 600, y: 150, w: 60, h: 60 },
    { x: 700, y: 450, w: 60, h: 60 },
    { x: 300, y: 500, w: 60, h: 60 },
    { x: 550, y: 520, w: 60, h: 60 },
  ],
  playerStart: { x: 80, y: 80 },
  exit: { x: 880, y: 250, w: 30, h: 140 },
  moths: [{ x: 300, y: 250 }, { x: 600, y: 400 }, { x: 750, y: 200 }],
  shades: [], watcher: { x: 480, y: 320 },
  voids: [{ x: 350, y: 450 }, { x: 650, y: 300 }],
  collectibles: [],
  mirrors: [], sensors: [], doors: [],
};

// Level 10 — The Extinguishing (final level, everything combined)
const LEVEL_10: LevelData = {
  id: 10, name: 'The Extinguishing', width: 1280, height: 640,
  walls: [
    { x: 0, y: 0, w: 1280, h: 40 }, { x: 0, y: 600, w: 1280, h: 40 },
    { x: 0, y: 0, w: 40, h: 640 },
    // Exit area (the dark room)
    { x: 1200, y: 0, w: 40, h: 260 },
    { x: 1200, y: 380, w: 40, h: 260 },
    // Chamber dividers
    { x: 350, y: 40, w: 25, h: 200 }, { x: 350, y: 360, w: 25, h: 240 },
    { x: 700, y: 40, w: 25, h: 160 }, { x: 700, y: 320, w: 25, h: 280 },
    { x: 1000, y: 40, w: 25, h: 200 }, { x: 1000, y: 400, w: 25, h: 200 },
    // Pillars and obstacles
    { x: 200, y: 350, w: 50, h: 50 },
    { x: 500, y: 200, w: 50, h: 50 },
    { x: 500, y: 450, w: 50, h: 50 },
    { x: 850, y: 300, w: 50, h: 50 },
    { x: 1100, y: 150, w: 50, h: 50 },
    { x: 1100, y: 450, w: 50, h: 50 },
  ],
  playerStart: { x: 80, y: 320 },
  exit: { x: 1200, y: 260, w: 40, h: 120 },
  moths: [
    { x: 200, y: 200 }, { x: 400, y: 400 }, { x: 600, y: 150 },
    { x: 800, y: 450 }, { x: 900, y: 200 }, { x: 1050, y: 350 },
    { x: 300, y: 500 }, { x: 750, y: 300 },
  ],
  shades: [
    { x: 500, y: 300, patrolType: 'linear', patrolPath: [{ x: 450, y: 300 }, { x: 650, y: 300 }], speed: 80 },
    { x: 800, y: 200, patrolType: 'linear', patrolPath: [{ x: 800, y: 100 }, { x: 800, y: 500 }], speed: 75 },
    { x: 1100, y: 350, patrolType: 'linear', patrolPath: [{ x: 1050, y: 350 }, { x: 1150, y: 350 }], speed: 85 },
  ],
  watcher: { x: 600, y: 320 },
  voids: [{ x: 250, y: 400 }, { x: 550, y: 150 }, { x: 900, y: 500 }, { x: 1050, y: 200 }],
  collectibles: [],
  mirrors: [
    { x: 400, y: 150, angle: Math.PI / 4, isPivot: false, width: 20, height: 6 },
    { x: 900, y: 400, angle: -Math.PI / 3, isPivot: false, width: 20, height: 6 },
  ],
  sensors: [],
  doors: [],
};

export const ALL_LEVELS: LevelData[] = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5, LEVEL_6, LEVEL_7, LEVEL_8, LEVEL_9, LEVEL_10];
