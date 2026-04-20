import { type Rect, dist, normalize } from '../utils/helpers.js';

export class VoidEntity {
  x: number;
  y: number;
  radius = 20; // detection radius for visual
  contactRadius = 12; // actual contact radius

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  update(dt: number, playerX: number, playerY: number, walls: Rect[]): void {
    // Slow drift vaguely toward player (very low attraction)
    const d = dist(this.x, this.y, playerX, playerY);
    if (d > 0 && d < 400) {
      const dir = normalize(playerX - this.x, playerY - this.y);
      // Very slow: 30% of player normal speed, with tiny attraction
      const speed = 48 * 0.3; // 30% of 160
      const attraction = 0.1; // very weak pull
      let newX = this.x + dir.x * speed * attraction * dt;
      let newY = this.y + dir.y * speed * attraction * dt;

      // Wall collision
      let blocked = false;
      for (const wall of walls) {
        const nx = Math.max(wall.x, Math.min(newX, wall.x + wall.w));
        const ny = Math.max(wall.y, Math.min(newY, wall.y + wall.h));
        const dx = newX - nx;
        const dy = newY - ny;
        if (dx * dx + dy * dy < this.contactRadius * this.contactRadius) {
          blocked = true;
          break;
        }
      }

      if (!blocked) {
        this.x = Math.max(this.contactRadius, Math.min(960 - this.contactRadius, newX));
        this.y = Math.max(this.contactRadius, Math.min(540 - this.contactRadius, newY));
      }
    }
  }

  checkPlayerContact(px: number, py: number): boolean {
    return dist(this.x, this.y, px, py) < this.contactRadius;
  }
}
