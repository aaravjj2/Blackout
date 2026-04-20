import { type Rect, dist, normalize } from '../utils/helpers.js';

type WatcherState = 'idle' | 'pursuing' | 'scanning';

export class Watcher {
  x: number;
  y: number;
  size = 40;
  speed = 72; // 45% of player normal speed (160)
  state: WatcherState = 'idle';
  aggroTimer = 0;
  aggroDuration = 8; // seconds of pursuit after losing LOS
  glowRadius = 120;
  hasScreeched = false;

  // For patrol when idle
  private patrolAngle = 0;
  private patrolSpeed = 0.3; // radians per second

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  update(dt: number, playerX: number, playerY: number, playerLightRadius: number, walls: Rect[]): void {
    // Check LOS to player's light radius edge
    const losClear = this.checkLOS(playerX, playerY, walls);
    const playerDist = dist(this.x, this.y, playerX, playerY);
    const inRange = playerDist < playerLightRadius + this.size;

    switch (this.state) {
      case 'idle':
        // Slow patrol rotation
        this.patrolAngle += this.patrolSpeed * dt;
        if (losClear && inRange) {
          this.state = 'pursuing';
          this.aggroTimer = 0;
          this.hasScreeched = false;
        }
        break;

      case 'pursuing':
        this.aggroTimer += dt;

        // Move toward player
        const dir = normalize(playerX - this.x, playerY - this.y);
        let newX = this.x + dir.x * this.speed * dt;
        let newY = this.y + dir.y * this.speed * dt;

        // Wall collision
        for (const wall of walls) {
          const nx = Math.max(wall.x, Math.min(newX, wall.x + wall.w));
          const ny = Math.max(wall.y, Math.min(newY, wall.y + wall.h));
          const dx = newX - nx;
          const dy = newY - ny;
          if (dx * dx + dy * dy < (this.size / 2) * (this.size / 2)) {
            newX = this.x;
            newY = this.y;
          }
        }

        this.x = Math.max(this.size, Math.min(1280 - this.size, newX));
        this.y = Math.max(this.size, Math.min(640 - this.size, newY));

        // Reset aggro timer if LOS maintained
        if (losClear && inRange) {
          this.aggroTimer = 0;
        }

        // Lose aggro after 8 seconds without LOS
        if (this.aggroTimer >= this.aggroDuration) {
          this.state = 'scanning';
          this.aggroTimer = 0;
        }
        break;

      case 'scanning':
        // Brief pause before returning to idle
        this.aggroTimer += dt;
        this.patrolAngle += this.patrolSpeed * 2 * dt;
        if (this.aggroTimer >= 3) {
          this.state = 'idle';
          this.aggroTimer = 0;
        }
        // Re-aggro if LOS regained
        if (losClear && inRange) {
          this.state = 'pursuing';
          this.aggroTimer = 0;
          this.hasScreeched = false;
        }
        break;
    }
  }

  private checkLOS(targetX: number, targetY: number, walls: Rect[]): boolean {
    // Sample points along line from watcher to target
    const steps = 8;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = this.x + (targetX - this.x) * t;
      const py = this.y + (targetY - this.y) * t;
      for (const wall of walls) {
        if (px >= wall.x && px <= wall.x + wall.w &&
            py >= wall.y && py <= wall.y + wall.h) {
          return false; // Wall blocks LOS
        }
      }
    }
    return true;
  }

  checkPlayerCollision(px: number, py: number, pr: number): boolean {
    const d = dist(this.x, this.y, px, py);
    return d < (this.size / 2 + pr);
  }

  get isMoving(): boolean {
    return this.state === 'pursuing';
  }

  get isAggro(): boolean {
    return this.state === 'pursuing';
  }

  get scanAngle(): number {
    return this.patrolAngle;
  }
}
