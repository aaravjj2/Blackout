export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  alpha: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];

  emit(x: number, y: number, count: number, config: {
    color: number;
    speed: number;
    life: number;
    size: number;
    spread?: number;
    inward?: boolean;
  }): void {
    const spread = config.spread ?? Math.PI * 2;
    const baseAngle = config.inward ? Math.random() * Math.PI * 2 : 0;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = config.speed * (0.5 + Math.random() * 0.5);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: config.inward ? -Math.cos(angle) * speed : Math.cos(angle) * speed,
        vy: config.inward ? -Math.sin(angle) * speed : Math.sin(angle) * speed,
        life: config.life * (0.7 + Math.random() * 0.3),
        maxLife: config.life,
        size: config.size * (0.5 + Math.random() * 0.5),
        color: config.color,
        alpha: 1,
      });
    }
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      p.vx *= 0.98;
      p.vy *= 0.98;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  render(graphics: Phaser.GameObjects.Graphics): void {
    graphics.clear();
    for (const p of this.particles) {
      graphics.fillStyle(p.color, p.alpha);
      graphics.fillCircle(p.x, p.y, p.size * p.alpha);
    }
  }

  clear(): void {
    this.particles = [];
  }

  get count(): number {
    return this.particles.length;
  }
}
