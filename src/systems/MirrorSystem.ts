import { type Rect } from '../utils/helpers.js';

export interface Mirror {
  x: number;
  y: number;
  angle: number;      // reflection normal angle in radians
  isPivot: boolean;
  width: number;
  height: number;
}

export interface LightSensor {
  x: number;
  y: number;
  doorId: string;
  isActive: boolean;
  radius: number;
}

export interface Door {
  id: string;
  rect: Rect;
  isOpen: boolean;
}

interface BeamSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export class MirrorSystem {
  mirrors: Mirror[];
  sensors: LightSensor[];
  doors: Door[];
  beams: BeamSegment[] = [];

  constructor(mirrors: Mirror[], sensors: LightSensor[], doors: Door[]) {
    this.mirrors = mirrors;
    this.sensors = sensors;
    this.doors = doors;
  }

  update(playerX: number, playerY: number, brightness: number, walls: Rect[]): void {
    this.beams = [];

    if (brightness < 0.5) return; // Not bright enough to cast beams

    const beamStrength = (brightness - 0.5) * 2; // 0 to 1

    for (const mirror of this.mirrors) {
      // Cast ray from player toward mirror
      const dx = mirror.x - playerX;
      const dy = mirror.y - playerY;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d === 0) continue;

      // Check if mirror is within light radius
      const lightRadius = 80 + brightness * 300; // approximate
      if (d > lightRadius) continue;

      // Direction to mirror
      const dirX = dx / d;
      const dirY = dy / d;

      // Check for wall obstruction between player and mirror
      if (this.rayHitsWall(playerX, playerY, mirror.x, mirror.y, walls)) continue;

      // Beam from player to mirror
      this.beams.push({
        x1: playerX, y1: playerY,
        x2: mirror.x, y2: mirror.y,
      });

      // Reflect off mirror surface
      const normalX = Math.cos(mirror.angle);
      const normalY = Math.sin(mirror.angle);
      const dot = dirX * normalX + dirY * normalY;
      const reflX = dirX - 2 * dot * normalX;
      const reflY = dirY - 2 * dot * normalY;

      // Cast reflected ray to wall or max distance
      const maxDist = 300 * beamStrength;
      const endX = mirror.x + reflX * maxDist;
      const endY = mirror.y + reflY * maxDist;

      // Find wall hit
      const hitPoint = this.rayWallIntersection(mirror.x, mirror.y, endX, endY, walls);
      const finalX = hitPoint ? hitPoint.x : endX;
      const finalY = hitPoint ? hitPoint.y : endY;

      this.beams.push({
        x1: mirror.x, y1: mirror.y,
        x2: finalX, y2: finalY,
      });

      // Check sensor hits
      for (const sensor of this.sensors) {
        if (sensor.isActive) continue;
        const sd = this.pointToLineDistance(
          sensor.x, sensor.y,
          mirror.x, mirror.y, finalX, finalY
        );
        if (sd < sensor.radius) {
          sensor.isActive = true;
          // Open associated door
          const door = this.doors.find(d => d.id === sensor.doorId);
          if (door) door.isOpen = true;
        }
      }
    }
  }

  private rayHitsWall(x1: number, y1: number, x2: number, y2: number, walls: Rect[]): boolean {
    // Simple sampling check - test several points along the ray
    const steps = 10;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      for (const wall of walls) {
        if (px >= wall.x && px <= wall.x + wall.w &&
            py >= wall.y && py <= wall.y + wall.h) {
          return true;
        }
      }
    }
    return false;
  }

  private rayWallIntersection(
    x1: number, y1: number, x2: number, y2: number, walls: Rect[]
  ): { x: number; y: number } | null {
    let closest: { x: number; y: number; t: number } | null = null;
    const steps = 20;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      for (const wall of walls) {
        if (px >= wall.x && px <= wall.x + wall.w &&
            py >= wall.y && py <= wall.y + wall.h) {
          if (!closest || t < closest.t) {
            closest = { x: px, y: py, t };
          }
        }
      }
    }
    return closest ? { x: closest.x, y: closest.y } : null;
  }

  private pointToLineDistance(
    px: number, py: number,
    x1: number, y1: number, x2: number, y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);

    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
  }

  reset(): void {
    this.beams = [];
    for (const sensor of this.sensors) sensor.isActive = false;
    for (const door of this.doors) door.isOpen = false;
  }
}
