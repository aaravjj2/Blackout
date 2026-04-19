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

// Level 1 — The Corridor: long corridor with 2 moths
export const LEVEL_1: LevelData = {
  id: 1,
  width: 960,
  height: 540,
  walls: [
    // Top wall
    { x: 0, y: 0, w: 960, h: 150 },
    // Bottom wall
    { x: 0, y: 390, w: 960, h: 150 },
    // Left wall
    { x: 0, y: 0, w: 50, h: 540 },
    // Right wall with gap for exit
    { x: 880, y: 0, w: 80, h: 220 },
    { x: 880, y: 320, w: 80, h: 220 },
    // Some obstacles in the corridor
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

export const ALL_LEVELS: LevelData[] = [LEVEL_1];
