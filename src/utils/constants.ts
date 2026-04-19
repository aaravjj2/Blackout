// Game dimensions
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

// Brightness thresholds
export const BRIGHTNESS_SNUFFED = 0.1;
export const BRIGHTNESS_DIM = 0.4;
export const BRIGHTNESS_NORMAL = 0.6;
export const BRIGHTNESS_BRIGHT = 0.9;

// Speed multipliers per brightness state
export const SPEED_TABLE: [number, number][] = [
  [0.0, 40],   // Snuffed: 20% of base
  [0.1, 100],  // Dim: 50%
  [0.4, 160],  // Normal: 80%
  [0.6, 200],  // Normal: 100%
  [0.7, 280],  // Bright: 140%
  [0.9, 340],  // Brilliant: 170%
];

// Light radius per brightness state
export const RADIUS_TABLE: [number, number][] = [
  [0.0, 30],
  [0.1, 80],
  [0.4, 160],
  [0.6, 160],
  [0.7, 260],
  [0.9, 380],
];

// Brightness ramp speeds
export const DIM_RAMP_SPEED = 0.5;     // per second, ramping down
export const BRIGHT_RAMP_SPEED = 0.8;  // per second, ramping up
export const RELEASE_RAMP_SPEED = 1.0; // per second, returning to normal

// Colors
export const COLOR_DARKNESS = 0x0A0806;
export const COLOR_DARKNESS_ALPHA = 0.96;
export const COLOR_WALL = 0x1A1816;
export const COLOR_WALL_OUTLINE = 0x2E2B28;
export const COLOR_FLOOR = 0x0D0B09;
export const COLOR_EXIT = 0x1D9E75;
export const COLOR_PLAYER_CENTER = '#FFDC80';
export const COLOR_PLAYER_MID = '#FFC878';
export const COLOR_PLAYER_OUTER = '#FFB450';
export const COLOR_UI_TEXT = '#F5F0E8';
export const COLOR_UI_MUTED = '#6B6560';

// Player
export const PLAYER_SIZE = 10;

// Moths
export const MOTH_SIZE = 8;
export const MOTH_SPEED_RATIO = 0.85; // 85% of player normal speed
export const MOTH_BASE_SPEED = 160 * MOTH_SPEED_RATIO;
export const MOTH_SEPARATION = 20;
export const MOTH_ALERT_RADIUS_DIM = 80;
export const MOTH_ALERT_RADIUS_MAX = 500; // at brilliant
