import * as Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Moth } from '../entities/Moth.js';
import { LightRenderer } from '../systems/LightRenderer.js';
import { AudioEngine } from '../audio/AudioEngine.js';
import { LEVEL_1 } from '../levels/levelData.js';
import {
  GAME_WIDTH, GAME_HEIGHT,
  COLOR_WALL, COLOR_WALL_OUTLINE, COLOR_FLOOR, COLOR_EXIT,
  COLOR_UI_TEXT, COLOR_UI_MUTED, PLAYER_SIZE, MOTH_SIZE,
} from '../utils/constants.js';
import { type Rect, pointInRect, dist } from '../utils/helpers.js';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private moths: Moth[] = [];
  private lightRenderer!: LightRenderer;
  private audioEngine!: AudioEngine;
  private walls: Rect[] = [];
  private levelData = LEVEL_1;

  // Graphics objects
  private wallGraphics!: Phaser.GameObjects.Graphics;
  private playerGraphics!: Phaser.GameObjects.Graphics;
  private mothGraphics!: Phaser.GameObjects.Graphics;
  private exitGraphics!: Phaser.GameObjects.Graphics;

  // HUD
  private brightnessArc!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;

  // Death state
  private dead = false;
  private deathText!: Phaser.GameObjects.Text;
  private restartText!: Phaser.GameObjects.Text;
  private deathTimer = 0;

  // Cached keys
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shiftKey!: Phaser.Input.Keyboard.Key;

  // Moth trail tracking
  private mothTrails: { x: number; y: number; alpha: number }[][] = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { audioEngine: AudioEngine }): void {
    this.audioEngine = data.audioEngine;
  }

  create(): void {
    this.dead = false;
    this.walls = this.levelData.walls;

    // Draw floor
    const floor = this.add.graphics();
    floor.fillStyle(COLOR_FLOOR, 1);
    floor.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw walls
    this.wallGraphics = this.add.graphics();
    for (const wall of this.walls) {
      this.wallGraphics.fillStyle(COLOR_WALL, 1);
      this.wallGraphics.fillRect(wall.x, wall.y, wall.w, wall.h);
      this.wallGraphics.lineStyle(1, COLOR_WALL_OUTLINE, 0.5);
      this.wallGraphics.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }

    // Draw exit
    this.exitGraphics = this.add.graphics();
    this.exitGraphics.fillStyle(COLOR_EXIT, 0.7);
    this.exitGraphics.fillRect(
      this.levelData.exit.x, this.levelData.exit.y,
      this.levelData.exit.w, this.levelData.exit.h
    );
    // Exit glow
    this.exitGraphics.fillStyle(COLOR_EXIT, 0.15);
    this.exitGraphics.fillRect(
      this.levelData.exit.x - 10, this.levelData.exit.y - 10,
      this.levelData.exit.w + 20, this.levelData.exit.h + 20
    );

    // Create player
    this.player = new Player(
      this,
      this.levelData.playerStart.x,
      this.levelData.playerStart.y
    );

    // Create moths
    this.moths = this.levelData.moths.map(m => new Moth(m.x, m.y));
    this.mothTrails = this.moths.map(() => []);

    // Player graphics
    this.playerGraphics = this.add.graphics();

    // Moth graphics
    this.mothGraphics = this.add.graphics();

    // Light renderer (on top of everything)
    this.lightRenderer = new LightRenderer(this);

    // HUD
    this.brightnessArc = this.add.graphics();
    this.brightnessArc.setDepth(200);
    this.levelText = this.add.text(GAME_WIDTH - 40, 12, `${this.levelData.id}`, {
      fontSize: '12px',
      color: '#6B6560',
      fontFamily: 'monospace',
    });
    this.levelText.setDepth(200);

    // Death text (hidden initially)
    this.deathText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'extinguished.', {
      fontSize: '20px',
      color: '#F5F0E8',
      fontFamily: 'monospace',
    });
    this.deathText.setOrigin(0.5);
    this.deathText.setAlpha(0);
    this.deathText.setDepth(300);

    this.restartText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, '[space] to rekindle', {
      fontSize: '14px',
      color: '#6B6560',
      fontFamily: 'monospace',
    });
    this.restartText.setOrigin(0.5);
    this.restartText.setAlpha(0);
    this.restartText.setDepth(300);

    // Input - cache keys
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.shiftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;

    if (this.dead) {
      this.deathTimer += dt;
      // Fade in death text
      this.deathText.setAlpha(Math.min(1, this.deathTimer / 0.3));
      if (this.deathTimer > 0.8) {
        this.restartText.setAlpha(Math.min(1, (this.deathTimer - 0.8) / 0.5));
      }
      // Check restart
      if (this.spaceKey.isDown && this.deathTimer > 0.5) {
        this.restartLevel();
      }
      return;
    }

    // Update player
    this.player.update(dt, this.walls);

    // Update moths
    for (const moth of this.moths) {
      moth.update(dt, this.player, this.moths, this.walls);
    }

    // Check moth collisions
    for (const moth of this.moths) {
      if (moth.checkPlayerCollision(this.player)) {
        this.killPlayer();
        return;
      }
    }

    // Check exit
    if (pointInRect(this.player.x, this.player.y, this.levelData.exit)) {
      // Level complete - for now just flash
      console.log('Level complete!');
    }

    // Update audio
    this.audioEngine.updateBrightness(this.player.brightness);

    // Render
    this.renderPlayer();
    this.renderMoths();
    this.lightRenderer.render(this.player);
    this.renderHUD();
  }

  private renderPlayer(): void {
    this.playerGraphics.clear();

    if (!this.player.alive) return;

    // Player glow (warm circle beneath darkness)
    const r = this.player.lightRadius;
    const alpha = 0.15 + this.player.brightness * 0.2;
    this.playerGraphics.fillStyle(0xFFB840, alpha * 0.3);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, r * 0.5);
    this.playerGraphics.fillStyle(0xFFDC80, alpha * 0.5);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, r * 0.25);

    // Player core
    this.playerGraphics.fillStyle(0xFFE4A0, 1);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, PLAYER_SIZE / 2);
    this.playerGraphics.fillStyle(0xFFFDE0, 1);
    this.playerGraphics.fillCircle(this.player.x, this.player.y, PLAYER_SIZE / 4);
  }

  private renderMoths(): void {
    this.mothGraphics.clear();

    for (let i = 0; i < this.moths.length; i++) {
      const moth = this.moths[i];

      // Update trail
      const trail = this.mothTrails[i];
      trail.push({ x: moth.x, y: moth.y, alpha: 0.6 });
      if (trail.length > 4) trail.shift();

      // Draw trail
      for (const t of trail) {
        this.mothGraphics.fillStyle(0xD0D0D0, t.alpha * 0.3);
        this.mothGraphics.fillCircle(t.x, t.y, MOTH_SIZE / 3);
        t.alpha *= 0.9;
      }

      // Draw moth body
      this.mothGraphics.fillStyle(0xE0E0E0, 0.9);
      this.mothGraphics.fillCircle(moth.x, moth.y, MOTH_SIZE / 2);
      this.mothGraphics.fillStyle(0xFFFFFF, 0.7);
      this.mothGraphics.fillCircle(moth.x, moth.y, MOTH_SIZE / 4);
    }
  }

  private renderHUD(): void {
    this.brightnessArc.clear();

    // Brightness arc in bottom-left
    const cx = 30;
    const cy = GAME_HEIGHT - 30;
    const arcRadius = 20;

    // Background arc
    this.brightnessArc.lineStyle(2, 0x3A3530, 0.5);
    this.brightnessArc.beginPath();
    this.brightnessArc.arc(cx, cy, arcRadius, Phaser.Math.DegToRad(-210), Phaser.Math.DegToRad(30), false);
    this.brightnessArc.strokePath();

    // Filled arc based on brightness
    const startAngle = Phaser.Math.DegToRad(-210);
    const endAngle = startAngle + (Phaser.Math.DegToRad(240)) * this.player.brightness;
    const arcColor = Phaser.Display.Color.GetColor(
      Math.floor(180 + this.player.brightness * 75),
      Math.floor(140 + this.player.brightness * 60),
      Math.floor(60 + this.player.brightness * 40)
    );
    this.brightnessArc.lineStyle(3, arcColor, 0.9);
    this.brightnessArc.beginPath();
    this.brightnessArc.arc(cx, cy, arcRadius, startAngle, endAngle, false);
    this.brightnessArc.strokePath();
  }

  private killPlayer(): void {
    this.player.die();
    this.dead = true;
    this.deathTimer = 0;
    this.audioEngine.playDeath();
    this.deathText.setAlpha(0);
    this.restartText.setAlpha(0);
  }

  private restartLevel(): void {
    this.player.reset(this.levelData.playerStart.x, this.levelData.playerStart.y);
    this.moths = this.levelData.moths.map(m => new Moth(m.x, m.y));
    this.mothTrails = this.moths.map(() => []);
    this.dead = false;
    this.deathText.setAlpha(0);
    this.restartText.setAlpha(0);
  }
}
