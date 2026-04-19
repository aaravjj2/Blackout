import { type Rect, circleRectCollision } from '../utils/helpers.js';

export interface ShadeData {
  x: number;
  y: number;
  patrolType: 'linear' | 'elliptical';
  patrolPath: { x: number; y: number }[];
  speed: number;
}

export class Shade {
  x: number;
  y: number;
  speed: number;
  patrolPath: { x: number; y: number }[];
  currentTarget: number; // index into patrolPath
  width = 12;
  height = 28;

  constructor(data: ShadeData) {
    this.x = data.x;
    this.y = data.y;
    this.speed = data.speed;
    this.patrolPath = data.patrolPath;
    this.currentTarget = 0;
  }

  update(dt: number, walls: Rect[]): void {
    if (this.patrolPath.length === 0) return;

    const target = this.patrolPath[this.currentTarget];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const d = Math.sqrt(dx * dx + dy * dy);

    if (d < 2) {
      // Reached target, go to next
      this.currentTarget = (this.currentTarget + 1) % this.patrolPath.length;
      return;
    }

    const nx = dx / d;
    const ny = dy / d;
    let newX = this.x + nx * this.speed * dt;
    let newY = this.y + ny * this.speed * dt;

    // Wall collision
    for (const wall of walls) {
      if (circleRectCollision(newX, newY, this.width / 2, wall)) {
        newX = this.x;
        newY = this.y;
        // Reverse patrol direction on wall hit
        this.currentTarget = (this.currentTarget + 1) % this.patrolPath.length;
        return;
      }
    }

    this.x = newX;
    this.y = newY;
  }

  checkPlayerCollision(px: number, py: number, pr: number): boolean {
    // Simple AABB vs circle
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const nearestX = Math.max(this.x - halfW, Math.min(px, this.x + halfW));
    const nearestY = Math.max(this.y - halfH, Math.min(py, this.y + halfH));
    const dx = px - nearestX;
    const dy = py - nearestY;
    return (dx * dx + dy * dy) < (pr * pr);
  }
}
