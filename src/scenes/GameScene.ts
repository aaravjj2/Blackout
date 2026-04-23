import * as Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Moth } from '../entities/Moth.js';
import { Shade } from '../entities/Shade.js';
import { VoidEntity } from '../entities/VoidEntity.js';
import { Watcher } from '../entities/Watcher.js';
import { MirrorSystem, type Door } from '../systems/MirrorSystem.js';
import { LightRenderer } from '../systems/LightRenderer.js';
import { AudioEngine } from '../audio/AudioEngine.js';
import { ParticleSystem } from '../systems/Particles.js';
import { ALL_LEVELS, type LevelData } from '../levels/levelData.js';
import {
  GAME_WIDTH, GAME_HEIGHT,
  COLOR_WALL, COLOR_WALL_OUTLINE, COLOR_FLOOR, COLOR_EXIT,
  PLAYER_SIZE, MOTH_SIZE,
} from '../utils/constants.js';
import { type Rect, pointInRect, dist } from '../utils/helpers.js';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private moths: Moth[] = [];
  private shades: Shade[] = [];
  private voids: VoidEntity[] = [];
  private watcher: Watcher | null = null;
  private mirrorSystem!: MirrorSystem;
  private lightRenderer!: LightRenderer;
  private audioEngine!: AudioEngine;
  private walls: Rect[] = [];
  private activeWalls: Rect[] = [];
  private levelIndex = 0;
  private normalizedLevel!: LevelData;
  private collectibles: { x: number; y: number; collected: boolean }[] = [];
  private particles!: ParticleSystem;
  private particleGraphics!: Phaser.GameObjects.Graphics;
  private exitGraphics!: Phaser.GameObjects.Graphics;
  private gameTime = 0;
  private shakeAmount = 0;
  private shakeDuration = 0;
  private exitReady = false;
  private nearestMothDist = Infinity;
  private threatPulse = 0;

  // Graphics
  private wallGraphics!: Phaser.GameObjects.Graphics;
  private playerGraphics!: Phaser.GameObjects.Graphics;
  private mothGraphics!: Phaser.GameObjects.Graphics;
  private shadeGraphics!: Phaser.GameObjects.Graphics;
  private watcherGraphics!: Phaser.GameObjects.Graphics;
  private voidGraphics!: Phaser.GameObjects.Graphics;
  private collectibleGraphics!: Phaser.GameObjects.Graphics;
  private mirrorGraphics!: Phaser.GameObjects.Graphics;
  private beamGraphics!: Phaser.GameObjects.Graphics;
  private sensorGraphics!: Phaser.GameObjects.Graphics;
  private doorGraphics!: Phaser.GameObjects.Graphics;

  // HUD
  private brightnessArc!: Phaser.GameObjects.Graphics;
  private voidDots!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;
  private collectibleText!: Phaser.GameObjects.Text;

  // Death state
  private dead = false;
  private deathText!: Phaser.GameObjects.Text;
  private restartText!: Phaser.GameObjects.Text;
  private deathTimer = 0;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  // Level complete flash
  private levelCompleteFlash = 0;
  private flashOverlay!: Phaser.GameObjects.Graphics;

  // Death animation
  private deathFade = 0;

  // Moth trails
  private mothTrails: { x: number; y: number; alpha: number }[][] = [];

  // Ambient particles (floating embers in the darkness)
  private ambientParticles: { x: number; y: number; vx: number; vy: number; alpha: number; size: number; life: number }[] = [];
  private ambientGraphics!: Phaser.GameObjects.Graphics;
  private readonly maxAmbientParticles = 12;

  // Player trail
  private playerTrail: { x: number; y: number; alpha: number }[] = [];

  // Level data reference
  private get levelData(): LevelData {
    return this.normalizedLevel;
  }

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { audioEngine: AudioEngine; levelIndex: number }): void {
    this.audioEngine = data.audioEngine;
    this.levelIndex = data.levelIndex ?? 0;
    this.normalizedLevel = this.normalizeLevel(ALL_LEVELS[this.levelIndex]);
  }

  create(): void {
    this.dead = false;
    const mirrors = this.levelData.mirrors.filter(m => Boolean(m));
    const sensors = this.levelData.sensors.filter(s => Boolean(s));
    const doors = this.levelData.doors.filter((d): d is Door => Boolean(d && d.rect));
    this.walls = this.levelData.walls.filter(wall => Boolean(wall));

    // Mirror system must exist before deriving active walls (closed doors are walls).
    this.mirrorSystem = new MirrorSystem(
      mirrors.map(m => ({ ...m })),
      sensors.map(s => ({ ...s })),
      doors.map(d => ({ ...d, rect: { ...d.rect } })),
    );
    this.activeWalls = this.buildActiveWalls();

    // Floor with subtle grid (covers full level area)
    const floor = this.add.graphics();
    floor.fillStyle(COLOR_FLOOR, 1);
    floor.fillRect(0, 0, this.levelData.width, this.levelData.height);
    // Subtle grid lines for spatial reference
    floor.lineStyle(1, 0x141210, 0.3);
    for (let gx = 0; gx < this.levelData.width; gx += 48) {
      floor.beginPath();
      floor.moveTo(gx, 0);
      floor.lineTo(gx, this.levelData.height);
      floor.strokePath();
    }
    for (let gy = 0; gy < this.levelData.height; gy += 48) {
      floor.beginPath();
      floor.moveTo(0, gy);
      floor.lineTo(this.levelData.width, gy);
      floor.strokePath();
    }

    // Walls
    this.wallGraphics = this.add.graphics();
    this.drawWalls();

    // Exit (animated)
    this.exitGraphics = this.add.graphics();
    this.renderExit();

    // Player
    this.player = new Player(
      this,
      this.levelData.playerStart.x,
      this.levelData.playerStart.y,
      this.levelData.width,
      this.levelData.height,
    );

    // Enemies
    this.moths = this.levelData.moths
      .filter(m => Boolean(m))
      .map(m => new Moth(m.x, m.y, this.levelData.width, this.levelData.height));
    this.mothTrails = this.moths.map(() => []);
    this.shades = this.levelData.shades
      .filter(s => Boolean(s))
      .map(s => new Shade(s));
    this.voids = this.levelData.voids
      .filter(v => Boolean(v))
      .map(v => new VoidEntity(v.x, v.y));
    this.watcher = this.levelData.watcher ? new Watcher(this.levelData.watcher.x, this.levelData.watcher.y) : null;

    // Collectibles
    this.collectibles = this.levelData.collectibles
      .filter(c => Boolean(c))
      .map(c => ({ ...c, collected: false }));

    // Graphics objects
    this.playerGraphics = this.add.graphics();
    this.mothGraphics = this.add.graphics();
    this.shadeGraphics = this.add.graphics();
    this.watcherGraphics = this.add.graphics();
    this.voidGraphics = this.add.graphics();
    this.collectibleGraphics = this.add.graphics();
    this.mirrorGraphics = this.add.graphics();
    this.beamGraphics = this.add.graphics();
    this.beamGraphics.setDepth(150);
    this.sensorGraphics = this.add.graphics();
    this.doorGraphics = this.add.graphics();

    // Light renderer
    this.lightRenderer = new LightRenderer(this);

    // HUD (fixed to screen — scroll factor 0)
    this.brightnessArc = this.add.graphics();
    this.brightnessArc.setDepth(200).setScrollFactor(0);
    this.voidDots = this.add.graphics();
    this.voidDots.setDepth(200).setScrollFactor(0);
    this.levelText = this.add.text(GAME_WIDTH - 40, 12, `${this.levelData.id} ${this.levelData.name}`, {
      fontSize: '11px', color: '#6B6560', fontFamily: 'monospace',
    });
    this.levelText.setDepth(200).setScrollFactor(0);
    this.collectibleText = this.add.text(GAME_WIDTH / 2, 12, '', {
      fontSize: '12px', color: '#6B6560', fontFamily: 'monospace',
    });
    this.collectibleText.setOrigin(0.5, 0).setDepth(200).setScrollFactor(0);

    // Death text (fixed to screen)
    this.deathText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'extinguished.', {
      fontSize: '20px', color: '#F5F0E8', fontFamily: 'monospace',
    });
    this.deathText.setOrigin(0.5).setAlpha(0).setDepth(300).setScrollFactor(0);

    this.restartText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, '[space] to rekindle', {
      fontSize: '14px', color: '#6B6560', fontFamily: 'monospace',
    });
    this.restartText.setOrigin(0.5).setAlpha(0).setDepth(300).setScrollFactor(0);

    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Particles (in world space — they should scroll with the camera)
    this.particles = new ParticleSystem();
    this.particleGraphics = this.add.graphics();
    this.particleGraphics.setDepth(250);

    // Mobile touch controls
    this.setupTouchControls();

    // Flash overlay for level complete (fixed to screen)
    this.flashOverlay = this.add.graphics();
    this.flashOverlay.setDepth(150).setScrollFactor(0);

    // Ambient floating particles (embers in darkness)
    this.ambientGraphics = this.add.graphics();
    this.ambientGraphics.setDepth(99); // Just below darkness layer
    this.ambientParticles = [];
    for (let i = 0; i < this.maxAmbientParticles; i++) {
      this.ambientParticles.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 6 - 3, // slight upward drift
        alpha: Math.random() * 0.3 + 0.05,
        size: Math.random() * 1.5 + 0.5,
        life: Math.random() * 5 + 2,
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;

    if (this.dead) {
      this.deathTimer += dt;
      this.deathFade = Math.max(0, this.deathFade - dt * 2.5);
      this.deathText.setAlpha(Math.min(1, this.deathTimer / 0.3));
      if (this.deathTimer > 0.8) this.restartText.setAlpha(Math.min(1, (this.deathTimer - 0.8) / 0.5));
      if (this.spaceKey.isDown && this.deathTimer > 0.5) this.restartLevel();
      // Still render the fading player during death
      this.playerGraphics.clear();
      if (this.deathFade > 0) {
        const r = this.player.lightRadius * this.deathFade;
        this.playerGraphics.fillStyle(0xFFB840, this.deathFade * 0.15);
        this.playerGraphics.fillCircle(this.player.x, this.player.y, r * 0.5);
        this.playerGraphics.fillStyle(0xFFE4A0, this.deathFade);
        this.playerGraphics.fillCircle(this.player.x, this.player.y, PLAYER_SIZE / 2 * this.deathFade);
      }
      this.particles.update(dt);
      this.particles.render(this.particleGraphics);
      return;
    }

    // Decay level complete flash
    if (this.levelCompleteFlash > 0) {
      this.levelCompleteFlash = Math.max(0, this.levelCompleteFlash - dt * 3);
    }

    // Update player
    this.player.update(dt, this.activeWalls);

    // Update moths
    for (const moth of this.moths) moth.update(dt, this.player, this.moths, this.activeWalls);

    // Update shades
    for (const shade of this.shades) shade.update(dt, this.activeWalls);

    // Update voids
    for (const v of this.voids) v.update(dt, this.player.x, this.player.y, this.activeWalls);

    // Update watcher
    if (this.watcher) {
      this.watcher.update(dt, this.player.x, this.player.y, this.player.lightRadius, this.activeWalls);
      if (this.watcher.checkPlayerCollision(this.player.x, this.player.y, PLAYER_SIZE / 2)) {
        this.killPlayer(); return;
      }
    }

    // Update mirror system
    const prevSensorsActive = this.mirrorSystem.sensors.filter(s => s.isActive).length;
    const prevBeams = this.mirrorSystem.beams.length;
    this.mirrorSystem.update(this.player.x, this.player.y, this.player.brightness, this.activeWalls);
    this.activeWalls = this.buildActiveWalls();

    // Mirror reflect audio: play when new beams appear
    if (this.mirrorSystem.beams.length > prevBeams && prevBeams === 0) {
      this.audioEngine.playMirrorReflect();
    }
    // Sensor trigger audio: play when a new sensor activates
    const nowSensorsActive = this.mirrorSystem.sensors.filter(s => s.isActive).length;
    if (nowSensorsActive > prevSensorsActive) {
      this.audioEngine.playSensorTrigger();
    }

    // Check moth collisions
    for (const moth of this.moths) {
      if (moth.checkPlayerCollision(this.player)) { this.killPlayer(); return; }
    }

    // Check shade collisions
    for (const shade of this.shades) {
      if (shade.checkPlayerCollision(this.player.x, this.player.y, PLAYER_SIZE / 2)) { this.killPlayer(); return; }
    }

    // Check void contacts (degrade brightness, not instant death)
    for (const v of this.voids) {
      if (v.checkPlayerContact(this.player.x, this.player.y)) {
        if (this.player.voidContacts < 3) {
          this.player.voidContacts++;
          this.player.maxBrightness = Math.max(0.1, 1.0 - this.player.voidContacts * 0.3);
          // Void contact particles (dark particles pulled inward)
          this.particles.emit(v.x, v.y, 5, {
            color: 0x1A1A2E, speed: 100, life: 0.3, size: 3, inward: true,
          });
          // Lighter screen shake
          this.shakeAmount = 2;
          this.shakeDuration = 0.15;
          // Push void away
          v.x += (v.x - this.player.x) * 0.5;
          v.y += (v.y - this.player.y) * 0.5;
          this.audioEngine.playVoidContact();
        }
        if (this.player.voidContacts >= 3) {
          this.killPlayer();
          return;
        }
      }
    }

    // Check collectibles
    for (const c of this.collectibles) {
      if (!c.collected && dist(this.player.x, this.player.y, c.x, c.y) < 15) {
        c.collected = true;
        // Collect feedback particles
        this.particles.emit(c.x, c.y, 6, {
          color: 0xFFE4A0, speed: 80, life: 0.3, size: 3,
        });
      }
    }

    this.exitReady = this.isExitReady();
    if (this.exitReady && pointInRect(this.player.x, this.player.y, this.levelData.exit)) {
      this.completeLevel();
      return;
    }

    // Audio
    this.audioEngine.updateBrightness(this.player.brightness);

    // Moth proximity audio
    let nearestMothDist = Infinity;
    for (const moth of this.moths) {
      const d = dist(moth.x, moth.y, this.player.x, this.player.y);
      if (d < nearestMothDist) nearestMothDist = d;
    }
    this.nearestMothDist = nearestMothDist;
    this.audioEngine.updateMothProximity(nearestMothDist, this.moths.length);

    // Watcher audio
    if (this.watcher) {
      const watcherDist = dist(this.watcher.x, this.watcher.y, this.player.x, this.player.y);
      this.audioEngine.updateWatcher(this.watcher.state, dt, watcherDist);
    }

    // Update particles
    this.particles.update(dt);
    this.gameTime += dt;
    this.threatPulse += dt * (2 + this.getThreatLevel() * 8);

    // Update ambient particles
    for (const p of this.ambientParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < -10 || p.x > GAME_WIDTH + 10 || p.y < -10 || p.y > GAME_HEIGHT + 10) {
        // Respawn
        p.x = Math.random() * GAME_WIDTH;
        p.y = Math.random() * GAME_HEIGHT;
        p.vx = (Math.random() - 0.5) * 8;
        p.vy = (Math.random() - 0.5) * 6 - 3;
        p.alpha = Math.random() * 0.3 + 0.05;
        p.size = Math.random() * 1.5 + 0.5;
        p.life = Math.random() * 5 + 2;
      }
    }
    this.renderExit();

    // Screen shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const intensity = this.shakeAmount * (this.shakeDuration / 0.3);
      this.cameras.main.setScroll(
        (Math.random() - 0.5) * intensity * 2,
        (Math.random() - 0.5) * intensity * 2
      );
    } else {
      // Camera follow for levels larger than viewport
      const maxScrollX = Math.max(0, this.levelData.width - GAME_WIDTH);
      const maxScrollY = Math.max(0, this.levelData.height - GAME_HEIGHT);
      if (maxScrollX > 0 || maxScrollY > 0) {
        const targetX = Math.max(0, Math.min(maxScrollX, this.player.x - GAME_WIDTH / 2));
        const targetY = Math.max(0, Math.min(maxScrollY, this.player.y - GAME_HEIGHT / 2));
        const curScroll = this.cameras.main.getScroll(targetX, targetY);
        // Smooth follow
        const lerp = 1 - Math.pow(0.001, dt);
        this.cameras.main.setScroll(
          this.cameras.main.scrollX + (curScroll.x - this.cameras.main.scrollX) * lerp,
          this.cameras.main.scrollY + (curScroll.y - this.cameras.main.scrollY) * lerp,
        );
      } else {
        this.cameras.main.setScroll(0, 0);
      }
    }

    // Render everything
    this.renderDoors();
    this.renderMirrors();
    this.renderSensors();
    this.renderCollectibles();
    this.renderVoids();
    this.renderWatcher();
    this.renderShades();

    // Player trail
    if (this.player.alive) {
      this.playerTrail.push({ x: this.player.x, y: this.player.y, alpha: 0.4 });
      if (this.playerTrail.length > 6) this.playerTrail.shift();
    }
    for (const t of this.playerTrail) {
      t.alpha *= 0.92;
    }
    this.playerTrail = this.playerTrail.filter(t => t.alpha > 0.02);

    this.renderPlayer();
    this.renderMoths();

    // Ambient particles (rendered below darkness)
    this.ambientGraphics.clear();
    for (const p of this.ambientParticles) {
      const fade = Math.min(1, p.life / 1.0);
      this.ambientGraphics.fillStyle(0xFFE0A0, p.alpha * fade);
      this.ambientGraphics.fillCircle(p.x, p.y, p.size);
    }

    this.lightRenderer.render(
      this.player,
      this.watcher?.x,
      this.watcher?.y,
      this.moths,
    );
    this.renderMirrorBeams();

    // Level complete flash overlay
    this.flashOverlay.clear();
    if (this.levelCompleteFlash > 0) {
      this.flashOverlay.fillStyle(0xFFE8C0, this.levelCompleteFlash * 0.3);
      this.flashOverlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
    const threatLevel = this.getThreatLevel();
    if (threatLevel > 0.01) {
      const pulse = 0.5 + Math.sin(this.threatPulse) * 0.5;
      this.flashOverlay.fillStyle(0x7A2616, threatLevel * (0.015 + pulse * 0.03));
      this.flashOverlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
    // Cold blue tint when Watcher is aggro
    if (this.watcher?.isAggro) {
      this.flashOverlay.fillStyle(0x8AB4E8, 0.04);
      this.flashOverlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    this.renderHUD();

    // Render particles on top
    this.particles.render(this.particleGraphics);
  }

  private buildActiveWalls(): Rect[] {
    const doors = this.mirrorSystem && Array.isArray(this.mirrorSystem.doors)
      ? this.mirrorSystem.doors
      : [];
    const closedDoors = doors
      .filter(d => !d.isOpen && d.rect)
      .map(d => d.rect);
    return [...this.walls, ...closedDoors];
  }

  private drawWalls(): void {
    this.wallGraphics.clear();
    for (const wall of this.walls) {
      this.wallGraphics.fillStyle(COLOR_WALL, 1);
      this.wallGraphics.fillRect(wall.x, wall.y, wall.w, wall.h);
      this.wallGraphics.lineStyle(1, COLOR_WALL_OUTLINE, 0.5);
      this.wallGraphics.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }
  }

  private renderDoors(): void {
    this.doorGraphics.clear();
    const doors = Array.isArray(this.mirrorSystem.doors) ? this.mirrorSystem.doors : [];
    for (const door of doors) {
      if (!door?.rect) continue;
      if (door.isOpen) {
        // Open door - faint outline
        this.doorGraphics.lineStyle(1, 0x1D9E75, 0.3);
        this.doorGraphics.strokeRect(door.rect.x, door.rect.y, door.rect.w, door.rect.h);
      } else {
        // Closed door - solid block
        this.doorGraphics.fillStyle(0x2A2825, 1);
        this.doorGraphics.fillRect(door.rect.x, door.rect.y, door.rect.w, door.rect.h);
        this.doorGraphics.lineStyle(1, 0x3A3530, 0.5);
        this.doorGraphics.strokeRect(door.rect.x, door.rect.y, door.rect.w, door.rect.h);
      }
    }
  }

  private renderMirrors(): void {
    this.mirrorGraphics.clear();
    for (const mirror of this.mirrorSystem.mirrors) {
      // Silver/chrome rectangle
      this.mirrorGraphics.save();
      this.mirrorGraphics.translateCanvas(mirror.x, mirror.y);
      this.mirrorGraphics.rotateCanvas(mirror.angle);
      this.mirrorGraphics.fillStyle(0xC0C0C0, 0.8);
      this.mirrorGraphics.fillRect(-mirror.width / 2, -mirror.height / 2, mirror.width, mirror.height);
      // Bright specular pixel
      this.mirrorGraphics.fillStyle(0xFFFFFF, 1);
      this.mirrorGraphics.fillRect(-1, -1, 2, 2);
      if (mirror.isPivot) {
        // Pivot indicator - small circle
        this.mirrorGraphics.fillStyle(0xE0C040, 0.6);
        this.mirrorGraphics.fillCircle(0, 0, 4);
      }
      this.mirrorGraphics.restore();
    }
  }

  private renderSensors(): void {
    this.sensorGraphics.clear();
    for (const sensor of this.mirrorSystem.sensors) {
      const color = sensor.isActive ? 0x1D9E75 : 0x4A4A4A;
      this.sensorGraphics.fillStyle(color, 0.5);
      this.sensorGraphics.fillCircle(sensor.x, sensor.y, sensor.radius * 0.5);
      this.sensorGraphics.lineStyle(1, color, 0.3);
      this.sensorGraphics.strokeCircle(sensor.x, sensor.y, sensor.radius);
    }
  }

  private renderMirrorBeams(): void {
    this.beamGraphics.clear();
    if (this.mirrorSystem.beams.length === 0) return;
    for (const beam of this.mirrorSystem.beams) {
      this.beamGraphics.lineStyle(2, 0xFFE4A0, 0.3);
      this.beamGraphics.beginPath();
      this.beamGraphics.moveTo(beam.x1, beam.y1);
      this.beamGraphics.lineTo(beam.x2, beam.y2);
      this.beamGraphics.strokePath();
    }
  }

  private renderCollectibles(): void {
    this.collectibleGraphics.clear();
    for (const c of this.collectibles) {
      if (c.collected) continue;
      const pulse = 0.7 + Math.sin(this.gameTime * 3 + c.x * 0.1) * 0.3;
      this.collectibleGraphics.fillStyle(0xFFE4A0, 0.15 * pulse);
      this.collectibleGraphics.fillCircle(c.x, c.y, 14);
      this.collectibleGraphics.fillStyle(0xFFE4A0, 0.3 * pulse);
      this.collectibleGraphics.fillCircle(c.x, c.y, 10);
      this.collectibleGraphics.fillStyle(0xFFDC80, 0.7 * pulse);
      this.collectibleGraphics.fillCircle(c.x, c.y, 5);
      this.collectibleGraphics.fillStyle(0xFFFDE0, 1);
      this.collectibleGraphics.fillCircle(c.x, c.y, 2);
    }
  }

  private renderVoids(): void {
    this.voidGraphics.clear();
    for (let vi = 0; vi < this.voids.length; vi++) {
      const v = this.voids[vi];
      const playerDist = dist(v.x, v.y, this.player.x, this.player.y);
      // Only visible within light radius
      if (playerDist > this.player.lightRadius + 20) continue;
      const proximity = 1 - Math.min(1, playerDist / (this.player.lightRadius * 0.5));
      const t = this.gameTime;

      // Outer pulse ring
      const pulseR = v.contactRadius + 6 + Math.sin(t * 2 + vi) * 4;
      this.voidGraphics.lineStyle(1, 0x1A1A3E, 0.15 + proximity * 0.15);
      this.voidGraphics.strokeCircle(v.x, v.y, pulseR);

      // Inner core — darker than darkness
      this.voidGraphics.fillStyle(0x020204, 0.3 + proximity * 0.4);
      this.voidGraphics.fillCircle(v.x, v.y, v.contactRadius);

      // Concentric ring
      this.voidGraphics.lineStyle(1, 0x1A1A2E, 0.15 + proximity * 0.2);
      this.voidGraphics.strokeCircle(v.x, v.y, v.contactRadius * 0.6 + Math.sin(t * 3 + vi * 2) * 2);

      // Spiral distortion ring
      const spiralAngle = t * 1.5 + vi * 1.5;
      for (let i = 0; i < 3; i++) {
        const a = spiralAngle + i * (Math.PI * 2 / 3);
        const sr = v.contactRadius + 2;
        const sx = v.x + Math.cos(a) * sr;
        const sy = v.y + Math.sin(a) * sr;
        this.voidGraphics.fillStyle(0x0A0A1E, 0.2 + proximity * 0.2);
        this.voidGraphics.fillCircle(sx, sy, 3);
      }
    }
  }

  private renderWatcher(): void {
    this.watcherGraphics.clear();
    if (!this.watcher) return;
    const w = this.watcher;
    // Cold-blue glow (rendered via separate circle before darkness)
    this.watcherGraphics.fillStyle(0x8AB4E8, 0.08);
    this.watcherGraphics.fillCircle(w.x, w.y, w.glowRadius);
    this.watcherGraphics.fillStyle(0x8AB4E8, 0.12);
    this.watcherGraphics.fillCircle(w.x, w.y, w.glowRadius * 0.5);

    // Scan beam — faint cone showing where the Watcher is looking
    const beamLen = w.isAggro ? 200 : 120;
    const beamWidth = w.isAggro ? 0.4 : 0.25;
    const angle = w.scanAngle;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const t = (i + 1) / steps;
      const r = beamLen * t;
      const alpha = (1 - t) * (w.isAggro ? 0.08 : 0.04);
      this.watcherGraphics.fillStyle(0x8AB4E8, alpha);
      this.watcherGraphics.beginPath();
      this.watcherGraphics.moveTo(w.x, w.y);
      this.watcherGraphics.lineTo(
        w.x + Math.cos(angle - beamWidth) * r,
        w.y + Math.sin(angle - beamWidth) * r
      );
      this.watcherGraphics.lineTo(
        w.x + Math.cos(angle + beamWidth) * r,
        w.y + Math.sin(angle + beamWidth) * r
      );
      this.watcherGraphics.closePath();
      this.watcherGraphics.fillPath();
    }

    // Watcher body - large vaguely humanoid
    const pulseAlpha = w.isAggro ? 0.7 + Math.sin(this.gameTime * 8) * 0.3 : 0.5;
    this.watcherGraphics.fillStyle(0x1A2040, pulseAlpha);
    this.watcherGraphics.fillRect(w.x - w.size / 2, w.y - w.size / 2, w.size, w.size);
    // Blue outline
    this.watcherGraphics.lineStyle(2, 0x8AB4E8, 0.5);
    this.watcherGraphics.strokeRect(w.x - w.size / 2, w.y - w.size / 2, w.size, w.size);
    // Eye glow when aggro
    if (w.isAggro) {
      this.watcherGraphics.fillStyle(0x8AB4E8, 0.8);
      this.watcherGraphics.fillCircle(w.x - 8, w.y - 6, 4);
      this.watcherGraphics.fillCircle(w.x + 8, w.y - 6, 4);
    } else {
      // Dim eyes when idle
      this.watcherGraphics.fillStyle(0x8AB4E8, 0.3);
      this.watcherGraphics.fillCircle(w.x - 8, w.y - 6, 3);
      this.watcherGraphics.fillCircle(w.x + 8, w.y - 6, 3);
    }
  }

  private renderShades(): void {
    this.shadeGraphics.clear();
    for (const shade of this.shades) {
      const hw = shade.width / 2, hh = shade.height / 2;
      const pulse = 0.8 + Math.sin(this.gameTime * 2 + shade.x * 0.05) * 0.2;
      // Faint blue aura (visible in light radius)
      this.shadeGraphics.fillStyle(0x2A3A5E, 0.12 * pulse);
      this.shadeGraphics.fillRect(shade.x - hw - 4, shade.y - hh - 4, shade.width + 8, shade.height + 8);
      // Dark body
      this.shadeGraphics.fillStyle(0x10141A, 0.95);
      this.shadeGraphics.fillRect(shade.x - hw, shade.y - hh, shade.width, shade.height);
      // Brighter blue outline for visibility
      this.shadeGraphics.lineStyle(1, 0x6A8ABE, 0.5 * pulse);
      this.shadeGraphics.strokeRect(shade.x - hw, shade.y - hh, shade.width, shade.height);
      // Two dim "eye" dots
      this.shadeGraphics.fillStyle(0x6A8ABE, 0.3 * pulse);
      this.shadeGraphics.fillCircle(shade.x - 4, shade.y - 2, 2);
      this.shadeGraphics.fillCircle(shade.x + 4, shade.y - 2, 2);
    }
  }

  private renderPlayer(): void {
    this.playerGraphics.clear();
    if (!this.player.alive) return;

    // Trail
    for (const t of this.playerTrail) {
      this.playerGraphics.fillStyle(0xFFE4A0, t.alpha * 0.3);
      this.playerGraphics.fillCircle(t.x, t.y, PLAYER_SIZE / 3);
    }

    const r = this.player.lightRadius;
    const alpha = 0.15 + this.player.brightness * 0.2;
    this.playerGraphics.fillStyle(0xFFB840, alpha * 0.3);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, r * 0.5);
    this.playerGraphics.fillStyle(0xFFDC80, alpha * 0.5);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, r * 0.25);
    this.playerGraphics.fillStyle(0xFFE4A0, 1);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, PLAYER_SIZE / 2);
    this.playerGraphics.fillStyle(0xFFFDE0, 1);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, PLAYER_SIZE / 4);

    const threatLevel = this.getThreatLevel();
    if (threatLevel > 0.05) {
      const ringRadius = r * 0.35 + Math.sin(this.threatPulse) * 3;
      this.playerGraphics.lineStyle(1.5, 0xFF7A52, 0.15 + threatLevel * 0.2);
      this.playerGraphics.strokeCircle(this.player.x, this.player.y, Math.max(10, ringRadius));
    }
  }

  private renderMoths(): void {
    this.mothGraphics.clear();
    const camera = this.cameras.main;
    const minX = camera.scrollX - 20;
    const maxX = camera.scrollX + GAME_WIDTH + 20;
    const minY = camera.scrollY - 20;
    const maxY = camera.scrollY + GAME_HEIGHT + 20;

    for (let i = 0; i < this.moths.length; i++) {
      const moth = this.moths[i];
      const trail = this.mothTrails[i];
      trail.push({ x: moth.x, y: moth.y, alpha: 0.6 });
      if (trail.length > 4) trail.shift();
      const onScreen = moth.x >= minX && moth.x <= maxX && moth.y >= minY && moth.y <= maxY;
      for (const t of trail) {
        if (!onScreen) {
          t.alpha *= 0.86;
          continue;
        }
        this.mothGraphics.fillStyle(0xD0D0D0, t.alpha * 0.3);
        this.mothGraphics.fillCircle(t.x, t.y, MOTH_SIZE / 3);
        t.alpha *= 0.9;
      }
      if (!onScreen) continue;
      // Flutter animation — size oscillates
      const flutter = Math.sin(this.gameTime * 12 + i * 2) * 0.15;
      const size = MOTH_SIZE / 2 * (1 + flutter);
      // Outer glow
      this.mothGraphics.fillStyle(0xFFE8C0, 0.15);
      this.mothGraphics.fillCircle(moth.x, moth.y, size + 3);
      // Body
      this.mothGraphics.fillStyle(0xE0E0E0, 0.9);
      this.mothGraphics.fillCircle(moth.x, moth.y, size);
      // Core
      this.mothGraphics.fillStyle(0xFFFFFF, 0.7);
      this.mothGraphics.fillCircle(moth.x, moth.y, size * 0.4);
    }
  }

  private renderExit(): void {
    this.exitGraphics.clear();
    const ex = this.levelData.exit;
    const cx = ex.x + ex.w / 2;
    const cy = ex.y + ex.h / 2;
    const pulse = 0.6 + Math.sin(this.gameTime * 2) * 0.2;
    const breathe = Math.sin(this.gameTime * 1.5) * 4;

    const baseColor = this.exitReady ? 0x1D9E75 : 0x7A5230;
    const glowColor = this.exitReady ? 0x2DE095 : 0xB8834A;
    const coreColor = this.exitReady ? 0x40FFB8 : 0xD39A58;

    this.exitGraphics.fillStyle(baseColor, (this.exitReady ? 0.04 : 0.03) * pulse);
    this.exitGraphics.fillCircle(cx, cy, 40 + breathe);

    this.exitGraphics.fillStyle(baseColor, (this.exitReady ? 0.1 : 0.07) * pulse);
    this.exitGraphics.fillCircle(cx, cy, 25 + breathe * 0.5);

    this.exitGraphics.fillStyle(glowColor, (this.exitReady ? 0.2 : 0.12) * pulse);
    this.exitGraphics.fillCircle(cx, cy, 15 + breathe * 0.3);

    this.exitGraphics.fillStyle(coreColor, (this.exitReady ? 0.4 : 0.22) * pulse);
    this.exitGraphics.fillCircle(cx, cy, this.exitReady ? 8 : 7);

    const orbCount = this.exitReady ? 3 : 2;
    for (let i = 0; i < orbCount; i++) {
      const speed = this.exitReady ? (1.5 + i * 0.7) : (0.8 + i * 0.4);
      const angle = this.gameTime * speed + i * (Math.PI * 2 / Math.max(1, orbCount));
      const orbitR = 20 + breathe * 0.5;
      const px = cx + Math.cos(angle) * orbitR;
      const py = cy + Math.sin(angle) * orbitR;
      const orbAlpha = this.exitReady ? (0.5 + Math.sin(this.gameTime * 3 + i) * 0.3) : 0.25;
      this.exitGraphics.fillStyle(coreColor, orbAlpha);
      this.exitGraphics.fillCircle(px, py, this.exitReady ? 2 : 1.5);
    }

    if (!this.exitReady) {
      this.exitGraphics.lineStyle(1, 0x2A1C10, 0.8);
      this.exitGraphics.beginPath();
      this.exitGraphics.moveTo(cx - 6, cy - 6);
      this.exitGraphics.lineTo(cx + 6, cy + 6);
      this.exitGraphics.strokePath();
      this.exitGraphics.beginPath();
      this.exitGraphics.moveTo(cx - 6, cy + 6);
      this.exitGraphics.lineTo(cx + 6, cy - 6);
      this.exitGraphics.strokePath();
    }
  }

  private isExitReady(): boolean {
    const doors = Array.isArray(this.mirrorSystem.doors) ? this.mirrorSystem.doors : [];
    const canExit = doors.length > 0 ? doors.every(d => d.isOpen) : true;
    const allCollected = this.collectibles.every(c => c.collected);
    return canExit && (this.collectibles.length > 0 ? allCollected : true);
  }

  private getThreatLevel(): number {
    const mothThreat = this.nearestMothDist < Infinity
      ? 1 - Math.min(1, Math.max(0, (this.nearestMothDist - 30) / 260))
      : 0;
    const watcherThreat = this.watcher?.isAggro ? 1 : 0;
    const voidThreat = this.player.voidContacts / 3;
    return Math.min(1, mothThreat * 0.85 + watcherThreat * 0.9 + voidThreat * 0.25);
  }

  private renderHUD(): void {
    // Brightness arc
    this.brightnessArc.clear();
    const cx = 30, cy = GAME_HEIGHT - 30, arcR = 20;
    this.brightnessArc.lineStyle(2, 0x3A3530, 0.5);
    this.brightnessArc.beginPath();
    this.brightnessArc.arc(cx, cy, arcR, Phaser.Math.DegToRad(-210), Phaser.Math.DegToRad(30), false);
    this.brightnessArc.strokePath();
    const startAngle = Phaser.Math.DegToRad(-210);
    const endAngle = startAngle + Phaser.Math.DegToRad(240) * this.player.brightness;
    const arcColor = Phaser.Display.Color.GetColor(
      Math.floor(180 + this.player.brightness * 75),
      Math.floor(140 + this.player.brightness * 60),
      Math.floor(60 + this.player.brightness * 40)
    );
    this.brightnessArc.lineStyle(3, arcColor, 0.9);
    this.brightnessArc.beginPath();
    this.brightnessArc.arc(cx, cy, arcR, startAngle, endAngle, false);
    this.brightnessArc.strokePath();

    // Void dots (top-left)
    this.voidDots.clear();
    for (let i = 0; i < 3; i++) {
      const active = i >= this.player.voidContacts;
      this.voidDots.fillStyle(active ? 0xFFE4A0 : 0x3A3530, active ? 0.7 : 0.3);
      this.voidDots.fillCircle(20 + i * 14, 20, 4);
    }

    // Collectible counter (reuse existing text)
    if (this.collectibles.length > 0) {
      const collected = this.collectibles.filter(c => c.collected).length;
      this.collectibleText.setText(`${collected}/${this.collectibles.length}`);
    } else {
      this.collectibleText.setText('');
    }
  }

  private setupTouchControls(): void {
    let touchHoldTimer = 0;
    let lastTapTime = 0;
    let activePointerId: number | null = null;
    const touchDeadZone = 12;

    const updateTouchMove = (pointer: Phaser.Input.Pointer): void => {
      if (activePointerId === null || pointer.id !== activePointerId) return;
      const dx = pointer.worldX - this.player.x;
      const dy = pointer.worldY - this.player.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len < touchDeadZone) {
        this.player.clearTouchMove();
        return;
      }
      this.player.setTouchMove(dx / len, dy / len);
    };

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const now = Date.now();

      if (now - lastTapTime < 300) {
        this.player.triggerTouchBright(0.5);
      }
      lastTapTime = now;

      if (activePointerId === null) activePointerId = pointer.id;
      touchHoldTimer = 0;
      this.player.setTouchDim(false);
      updateTouchMove(pointer);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      updateTouchMove(pointer);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (activePointerId !== null && pointer.id !== activePointerId) return;
      activePointerId = null;
      touchHoldTimer = 0;
      this.player.setTouchDim(false);
      this.player.clearTouchMove();
    });

    this.input.on('pointerupoutside', (pointer: Phaser.Input.Pointer) => {
      if (activePointerId !== null && pointer.id !== activePointerId) return;
      activePointerId = null;
      touchHoldTimer = 0;
      this.player.setTouchDim(false);
      this.player.clearTouchMove();
    });

    this.events.on('update', (_time: number, delta: number) => {
      if (activePointerId !== null) {
        touchHoldTimer += delta / 1000;
        if (touchHoldTimer > 0.3) {
          this.player.setTouchDim(true);
        }
      } else {
        this.player.setTouchDim(false);
      }
    });
  }

  private killPlayer(): void {
    // Death particles (warm burst)
    this.deathFade = 1.0;
    this.particles.emit(this.player.x, this.player.y, 10, {
      color: 0xFFDC80, speed: 200, life: 0.5, size: 4,
    });
    // Screen shake
    this.shakeAmount = 4;
    this.shakeDuration = 0.3;

    this.player.die();
    this.dead = true;
    this.deathTimer = 0;
    this.audioEngine.playDeath();
    this.deathText.setAlpha(0);
    this.restartText.setAlpha(0);
  }

  private completeLevel(): void {
    // Celebration particles (warm burst from player position)
    this.particles.emit(this.player.x, this.player.y, 15, {
      color: 0x40FFB8, speed: 180, life: 0.6, size: 4,
    });
    this.particles.emit(this.player.x, this.player.y, 10, {
      color: 0xFFDC80, speed: 120, life: 0.4, size: 3,
    });
    // Brief screen flash
    this.shakeAmount = 0;
    this.shakeDuration = 0;
    this.levelCompleteFlash = 1.0;

    this.audioEngine.playLevelComplete();

    // Delay scene transition to show particles
    this.time.delayedCall(400, () => {
      const nextIndex = this.levelIndex + 1;
      if (nextIndex >= ALL_LEVELS.length) {
        // Game complete - go to end scene
        this.scene.start('EndScene', { audioEngine: this.audioEngine });
      } else {
        this.scene.start('LevelTransitionScene', {
          audioEngine: this.audioEngine,
          levelIndex: nextIndex,
        });
      }
    });
  }

  private restartLevel(): void {
    this.player.reset(
      this.levelData.playerStart.x,
      this.levelData.playerStart.y,
      this.levelData.width,
      this.levelData.height,
    );
    this.moths = this.levelData.moths
      .filter(m => Boolean(m))
      .map(m => new Moth(m.x, m.y, this.levelData.width, this.levelData.height));
    this.mothTrails = this.moths.map(() => []);
    this.shades = this.levelData.shades
      .filter(s => Boolean(s))
      .map(s => new Shade(s));
    this.voids = this.levelData.voids
      .filter(v => Boolean(v))
      .map(v => new VoidEntity(v.x, v.y));
    this.watcher = this.levelData.watcher ? new Watcher(this.levelData.watcher.x, this.levelData.watcher.y) : null;
    this.collectibles = this.levelData.collectibles
      .filter(c => Boolean(c))
      .map(c => ({ ...c, collected: false }));
    const safeDoors = this.levelData.doors.filter((d): d is Door => Boolean(d && d.rect));
    this.mirrorSystem = new MirrorSystem(
      this.levelData.mirrors.filter(m => Boolean(m)).map(m => ({ ...m })),
      this.levelData.sensors.filter(s => Boolean(s)).map(s => ({ ...s })),
      safeDoors.map(d => ({ ...d, rect: { ...d.rect } })),
    );
    this.activeWalls = this.buildActiveWalls();
    this.particles.clear();
    this.playerTrail = [];
    this.nearestMothDist = Infinity;
    this.threatPulse = 0;
    this.dead = false;
    this.deathFade = 0;
    this.deathText.setAlpha(0);
    this.restartText.setAlpha(0);
  }

  private normalizeLevel(level: LevelData | undefined): LevelData {
    const fallback = ALL_LEVELS[0];
    const source = level ?? fallback;

    const hasValidPlayerStart =
      Boolean(source?.playerStart) &&
      Number.isFinite(source.playerStart.x) &&
      Number.isFinite(source.playerStart.y);

    const hasValidExit =
      Boolean(source?.exit) &&
      Number.isFinite(source.exit.x) &&
      Number.isFinite(source.exit.y) &&
      Number.isFinite(source.exit.w) &&
      Number.isFinite(source.exit.h);

    return {
      ...fallback,
      ...source,
      width: Number.isFinite(source?.width) && source.width > 0 ? source.width : fallback.width,
      height: Number.isFinite(source?.height) && source.height > 0 ? source.height : fallback.height,
      playerStart: hasValidPlayerStart ? source.playerStart : fallback.playerStart,
      exit: hasValidExit ? source.exit : fallback.exit,
      walls: Array.isArray(source?.walls) ? source.walls : [],
      moths: Array.isArray(source?.moths) ? source.moths : [],
      shades: Array.isArray(source?.shades) ? source.shades : [],
      voids: Array.isArray(source?.voids) ? source.voids : [],
      collectibles: Array.isArray(source?.collectibles) ? source.collectibles : [],
      mirrors: Array.isArray(source?.mirrors) ? source.mirrors : [],
      sensors: Array.isArray(source?.sensors) ? source.sensors : [],
      doors: Array.isArray(source?.doors) ? source.doors : [],
      watcher: source?.watcher ?? null,
    };
  }
}
