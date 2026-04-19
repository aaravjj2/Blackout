import { SPEED_TABLE, RADIUS_TABLE } from './constants.js';

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpTable(table: [number, number][], value: number): number {
  if (value <= table[0][0]) return table[0][1];
  if (value >= table[table.length - 1][0]) return table[table.length - 1][1];

  for (let i = 0; i < table.length - 1; i++) {
    if (value >= table[i][0] && value <= table[i + 1][0]) {
      const t = (value - table[i][0]) / (table[i + 1][0] - table[i][0]);
      return lerp(table[i][1], table[i + 1][1], t);
    }
  }
  return table[table.length - 1][1];
}

export function getSpeed(brightness: number): number {
  return lerpTable(SPEED_TABLE, brightness);
}

export function getLightRadius(brightness: number): number {
  return lerpTable(RADIUS_TABLE, brightness);
}

export function dist(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

export function normalize(x: number, y: number): { x: number; y: number } {
  const len = Math.sqrt(x * x + y * y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: x / len, y: y / len };
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function pointInRect(px: number, py: number, rect: Rect): boolean {
  return px >= rect.x && px <= rect.x + rect.w &&
         py >= rect.y && py <= rect.y + rect.h;
}

export function circleRectCollision(
  cx: number, cy: number, cr: number, rect: Rect
): boolean {
  const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return (dx * dx + dy * dy) < (cr * cr);
}
