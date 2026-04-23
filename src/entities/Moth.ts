import { MOTH_SIZE, MOTH_BASE_SPEED, MOTH_SEPARATION, MOTH_ALERT_RADIUS_DIM, MOTH_ALERT_RADIUS_MAX } from '../utils/constants.js';
import { dist, normalize, type Rect, circleRectCollision } from '../utils/helpers.js';
import type { Player } from './Player.js';

export class Moth {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  private worldWidth: number;
  private worldHeight: number;

  constructor(x: number, y: number, worldWidth = 960, worldHeight = 540) {
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.baseY = y;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
  }

  update(dt: number, player: Player, allMoths: Moth[], walls: Rect[]): void {
    const playerDist = dist(this.x, this.y, player.x, player.y);

    // Alert radius scales with brightness
    const alertRadius = MOTH_ALERT_RADIUS_DIM +
      (MOTH_ALERT_RADIUS_MAX - MOTH_ALERT_RADIUS_DIM) * player.brightness;

    // Attraction force toward player (scales with brightness)
    let fx = 0, fy = 0;

    if (playerDist < alertRadius && player.brightness > 0.05) {
      const strength = player.brightness * (1 - playerDist / alertRadius);
      const dir = normalize(player.x - this.x, player.y - this.y);
      fx += dir.x * strength;
      fy += dir.y * strength;
    }

    // Separation from other moths
    for (const other of allMoths) {
      if (other === this) continue;
      const d = dist(this.x, this.y, other.x, other.y);
      if (d < MOTH_SEPARATION && d > 0) {
        const sep = normalize(this.x - other.x, this.y - other.y);
        fx += sep.x * 0.3;
        fy += sep.y * 0.3;
      }
    }

    // Gentle drift back to base when not attracted
    if (playerDist >= alertRadius || player.brightness <= 0.05) {
      const homeDir = normalize(this.baseX - this.x, this.baseY - this.y);
      fx += homeDir.x * 0.1;
      fy += homeDir.y * 0.1;
    }

    // Normalize force and apply speed
    const fLen = Math.sqrt(fx * fx + fy * fy);
    if (fLen > 0) {
      fx /= fLen;
      fy /= fLen;
    }

    const speed = MOTH_BASE_SPEED * (0.3 + player.brightness * 0.7);
    let newX = this.x + fx * speed * dt;
    let newY = this.y + fy * speed * dt;

    // Wall collision
    for (const wall of walls) {
      if (circleRectCollision(newX, newY, MOTH_SIZE / 2, wall)) {
        newX = this.x;
        newY = this.y;
      }
    }

    // Bounds
    newX = Math.max(MOTH_SIZE, Math.min(this.worldWidth - MOTH_SIZE, newX));
    newY = Math.max(MOTH_SIZE, Math.min(this.worldHeight - MOTH_SIZE, newY));

    this.x = newX;
    this.y = newY;
  }

  checkPlayerCollision(player: Player): boolean {
    if (!player.alive) return false;
    const d = dist(this.x, this.y, player.x, player.y);
    return d < (MOTH_SIZE / 2 + 5); // player radius ~5
  }
}
