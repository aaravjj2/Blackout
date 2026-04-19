import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create(): void {
    // Dark background
    const bg = this.add.graphics();
    bg.fillStyle(0x0A0806, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Warm glow at center (the player entity sitting still)
    const glow = this.add.graphics();
    glow.fillStyle(0xFFB840, 0.05);
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 120);
    glow.fillStyle(0xFFDC80, 0.08);
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 60);
    glow.fillStyle(0xFFE8B0, 0.15);
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 30);
    glow.fillStyle(0xFFFDE0, 0.6);
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 8);

    // Title
    const title = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 'BLACKOUT', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#F5F0E8',
      letterSpacing: 10,
    });
    title.setOrigin(0.5);

    // "begin" option
    const begin = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 'begin', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#6B6560',
    });
    begin.setOrigin(0.5);
    begin.setInteractive({ useHandCursor: true });

    // Hover effect
    begin.on('pointerover', () => {
      begin.setColor('#F5F0E8');
    });
    begin.on('pointerout', () => {
      begin.setColor('#6B6560');
    });
    begin.on('pointerdown', () => {
      const audioEngine = new AudioEngine();
      audioEngine.init();
      this.scene.start('GameScene', { audioEngine, levelIndex: 0 });
    });

    // Keyboard: any key starts
    this.input.keyboard!.on('keydown', () => {
      const audioEngine = new AudioEngine();
      audioEngine.init();
      this.scene.start('GameScene', { audioEngine, levelIndex: 0 });
    });
  }
}
