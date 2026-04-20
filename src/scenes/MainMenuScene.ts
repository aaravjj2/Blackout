import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export class MainMenuScene extends Phaser.Scene {
  private glowGraphics!: Phaser.GameObjects.Graphics;
  private emberGraphics!: Phaser.GameObjects.Graphics;
  private pulseTime = 0;
  private menuEmbers: { x: number; y: number; vy: number; vx: number; alpha: number; size: number }[] = [];

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create(): void {
    // Pure dark background
    const bg = this.add.graphics();
    bg.fillStyle(0x0A0806, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Pulsing warm glow at center
    this.glowGraphics = this.add.graphics();

    // Title — sits inside the light radius
    const title = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, 'BLACKOUT', {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#F5F0E8',
      letterSpacing: 12,
    });
    title.setOrigin(0.5);

    // Subtitle
    const tagline = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 15, 'the darkness isn\'t empty. it\'s hungry.', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#6B6560',
    });
    tagline.setOrigin(0.5);

    // "begin" option
    const begin = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 60, 'begin', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#6B6560',
    });
    begin.setOrigin(0.5);
    begin.setInteractive({ useHandCursor: true });

    begin.on('pointerover', () => begin.setColor('#F5F0E8'));
    begin.on('pointerout', () => begin.setColor('#6B6560'));
    begin.on('pointerdown', () => this.startGame());

    // "how to play" option
    const howto = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 90, 'how to play', {
      fontSize: '12px', fontFamily: 'monospace', color: '#6B6560',
    });
    howto.setOrigin(0.5);
    howto.setInteractive({ useHandCursor: true });
    howto.on('pointerdown', () => this.scene.start('HowToPlayScene'));
    howto.on('pointerover', () => howto.setColor('#F5F0E8'));
    howto.on('pointerout', () => howto.setColor('#6B6560'));

    // Keyboard: any key starts
    this.input.keyboard!.on('keydown', () => this.startGame());

    // Pulse animation for the glow
    this.pulseTime = 0;

    // Menu embers
    this.emberGraphics = this.add.graphics();
    for (let i = 0; i < 12; i++) {
      this.menuEmbers.push({
        x: GAME_WIDTH / 2 + (Math.random() - 0.5) * 200,
        y: GAME_HEIGHT / 2 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 6,
        vy: -(4 + Math.random() * 10),
        alpha: Math.random() * 0.2 + 0.05,
        size: Math.random() * 1.2 + 0.4,
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.pulseTime += dt;
    this.drawGlow();

    // Update menu embers
    this.emberGraphics.clear();
    for (const e of this.menuEmbers) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.alpha -= dt * 0.02;
      if (e.alpha <= 0 || e.y < GAME_HEIGHT / 2 - 100) {
        e.x = GAME_WIDTH / 2 + (Math.random() - 0.5) * 200;
        e.y = GAME_HEIGHT / 2 + 50;
        e.vx = (Math.random() - 0.5) * 6;
        e.vy = -(4 + Math.random() * 10);
        e.alpha = Math.random() * 0.2 + 0.05;
      }
      this.emberGraphics.fillStyle(0xFFE0A0, e.alpha);
      this.emberGraphics.fillCircle(e.x, e.y, e.size);
    }
  }

  private drawGlow(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    // Slow breathing pulse
    const pulse = 0.85 + Math.sin(this.pulseTime * 0.8) * 0.15;

    this.glowGraphics.clear();

    // Outer soft glow
    this.glowGraphics.fillStyle(0xFFB840, 0.03 * pulse);
    this.glowGraphics.fillCircle(cx, cy, 150 * pulse);

    // Mid glow
    this.glowGraphics.fillStyle(0xFFDC80, 0.06 * pulse);
    this.glowGraphics.fillCircle(cx, cy, 80 * pulse);

    // Inner warm glow
    this.glowGraphics.fillStyle(0xFFE4A0, 0.12 * pulse);
    this.glowGraphics.fillCircle(cx, cy, 40 * pulse);

    // Bright core
    this.glowGraphics.fillStyle(0xFFFDE0, 0.5 * pulse);
    this.glowGraphics.fillCircle(cx, cy, 10 * pulse);

    // Tiny bright center
    this.glowGraphics.fillStyle(0xFFFFFF, 0.7 * pulse);
    this.glowGraphics.fillCircle(cx, cy, 3);
  }

  private startGame(): void {
    const audioEngine = new AudioEngine();
    audioEngine.init();
    this.scene.start('GameScene', { audioEngine, levelIndex: 0 });
  }
}
