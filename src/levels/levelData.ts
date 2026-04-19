import type { Rect } from '../utils/helpers.js';

export interface ShadeData {
  x: number;
  y: number;
  patrolType: 'linear' | 'elliptical';
  patrolPath: { x: number; y: number }[];
  speed: number;
}

export interface LevelData {
  id: number;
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
}

// Level 1 — The Corridor
export const LEVEL_1: LevelData = {
  id: 1,
  width: 960,
  height: 540,
  walls: [
    { x: 0, y: 0, w: 960, h: 150 },
    { x: 0, y: 390, w: 960, h: 150 },
    { x: 0, y: 0, w: 50, h: 540 },
    { x: 880, y: 0, w: 80, h: 220 },
    { x: 880, y: 320, w: 80, h: 220 },
    { x: 300, y: 150, w: 40, h: 80 },
    { x: 600, y: 310, w: 40, h: 80 },
  ],
  playerStart: { x: 100, y: 270 },
  exit: { x: 880, y: 220, w: 30, h: 100 },
  moths: [
    { x: 400, y: 250 },
    { x: 650, y: 300 },
  ],
  shades: [],
  voids: [],
  watcher: null,
  collectibles: [],
};

// Level 2 — The Chamber (open room, collect 3 orbs)
export const LEVEL_2: LevelData = {
  id: 2,
  width: 640,
  height: 640,
  walls: [
    { x: 0, y: 0, w: 640, h: 40 },
    { x: 0, y: 600, w: 640, h: 40 },
    { x: 0, y: 0, w: 40, h: 640 },
    { x: 600, y: 0, w: 40, h: 280 },
    { x: 600, y: 360, w: 40, h: 280 },
    // Internal obstacles
    { x: 180, y: 180, w: 60, h: 60 },
    { x: 400, y: 400, w: 60, h: 60 },
    { x: 280, y: 300, w: 80, h: 40 },
  ],
  playerStart: { x: 80, y: 320 },
  exit: { x: 600, y: 280, w: 30, h: 80 },
  moths: [
    { x: 200, y: 150 },
    { x: 450, y: 200 },
    { x: 350, y: 450 },
    { x: 150, y: 500 },
  ],
  shades: [],
  voids: [],
  watcher: null,
  collectibles: [
    { x: 150, y: 150 },
    { x: 480, y: 300 },
    { x: 300, y: 520 },
  ],
};

// Level 3 — The Patrol (corridor with chambers, shades introduced)
export const LEVEL_3: LevelData = {
  id: 3,
  width: 960,
  height: 540,
  walls: [
    // Outer walls
    { x: 0, y: 0, w: 960, h: 40 },
    { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 },
    { x: 920, y: 0, w: 40, h: 540 },
    // Left chamber divider
    { x: 300, y: 40, w: 30, h: 180 },
    { x: 300, y: 320, w: 30, h: 180 },
    // Right chamber divider
    { x: 630, y: 40, w: 30, h: 180 },
    { x: 630, y: 320, w: 30, h: 180 },
    // Internal obstacles
    { x: 500, y: 200, w: 40, h: 140 },
  ],
  playerStart: { x: 80, y: 270 },
  exit: { x: 870, y: 220, w: 30, h: 100 },
  moths: [
    { x: 450, y: 150 },
    { x: 700, y: 400 },
  ],
  shades: [
    {
      x: 450, y: 270,
      patrolType: 'linear',
      patrolPath: [
        { x: 350, y: 270 },
        { x: 580, y: 270 },
      ],
      speed: 100,
    },
    {
      x: 750, y: 150,
      patrolType: 'linear',
      patrolPath: [
        { x: 750, y: 100 },
        { x: 750, y: 440 },
      ],
      speed: 80,
    },
  ],
  voids: [],
  watcher: null,
  collectibles: [],
};

// Level 4 — The Maze (3x3 grid corridors, shades + moths)
export const LEVEL_4: LevelData = {
  id: 4,
  width: 960,
  height: 540,
  walls: [
    // Outer walls
    { x: 0, y: 0, w: 960, h: 40 },
    { x: 0, y: 500, w: 960, h: 40 },
    { x: 0, y: 0, w: 40, h: 540 },
    { x: 920, y: 0, w: 40, h: 200 },
    { x: 920, y: 340, w: 40, h: 200 },
    // Grid walls creating maze
    // Row 1 horizontal walls
    { x: 200, y: 140, w: 200, h: 25 },
    { x: 520, y: 100, w: 25, h: 100 },
    // Row 2 horizontal walls
    { x: 100, y: 280, w: 150, h: 25 },
    { x: 400, y: 260, w: 200, h: 25 },
    { x: 700, y: 280, w: 150, h: 25 },
    // Row 3 partial walls
    { x: 250, y: 400, w: 25, h: 100 },
    { x: 600, y: 380, w: 200, h: 25 },
    // Extra obstacles
    { x: 500, y: 140, w: 80, h: 25 },
  ],
  playerStart: { x: 80, y: 80 },
  exit: { x: 920, y: 200, w: 30, h: 140 },
  moths: [
    { x: 300, y: 200 },
    { x: 600, y: 400 },
    { x: 800, y: 150 },
  ],
  shades: [
    {
      x: 300, y: 400,
      patrolType: 'linear',
      patrolPath: [
        { x: 150, y: 400 },
        { x: 450, y: 400 },
      ],
      speed: 90,
    },
    {
      x: 600, y: 200,
      patrolType: 'linear',
      patrolPath: [
        { x: 600, y: 150 },
        { x: 600, y: 350 },
      ],
      speed: 85,
    },
    {
      x: 800, y: 350,
      patrolType: 'linear',
      patrolPath: [
        { x: 700, y: 350 },
        { x: 850, y: 350 },
      ],
      speed: 95,
    },
    {
      x: 150, y: 180,
      patrolType: 'elliptical',
      patrolPath: [
        { x: 150, y: 160 },
        { x: 200, y: 200 },
        { x: 150, y: 240 },
        { x: 100, y: 200 },
      ],
      speed: 75,
    },
  ],
  voids: [],
  watcher: null,
  collectibles: [],
};

export const ALL_LEVELS: LevelData[] = [LEVEL_1, LEVEL_2, LEVEL_2, LEVEL_3, LEVEL_4];
