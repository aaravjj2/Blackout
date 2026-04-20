import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';

export class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HowToPlayScene' });
  }

  create(): void {
    const bg = this.add.graphics();
    bg.fillStyle(0x0A0806, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Faint center glow
    const glow = this.add.graphics();
    glow.fillStyle(0xFFDC80, 0.03);
    glow.fillCircle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 200);

    const cx = GAME_WIDTH / 2;
    let y = 120;

    const header = this.add.text(cx, y, 'how to play', {
      fontSize: '18px', fontFamily: 'monospace', color: '#F5F0E8',
    });
    header.setOrigin(0.5);
    y += 50;

    const controls = [
      ['move', 'WASD / arrows'],
      ['dim', 'hold space / left click'],
      ['brighten', 'shift / right click'],
    ];

    for (const [label, desc] of controls) {
      this.add.text(cx - 120, y, label, {
        fontSize: '14px', fontFamily: 'monospace', color: '#FFDC80',
      }).setOrigin(0, 0.5);
      this.add.text(cx + 20, y, desc, {
        fontSize: '14px', fontFamily: 'monospace', color: '#6B6560',
      }).setOrigin(0, 0.5);
      y += 30;
    }

    y += 30;
    const lines = [
      'moths fear nothing. they are drawn to light.',
      'stay dim. stay slow. stay alive.',
    ];
    for (const line of lines) {
      this.add.text(cx, y, line, {
        fontSize: '12px', fontFamily: 'monospace', color: '#6B6560',
      }).setOrigin(0.5);
      y += 22;
    }

    y += 40;
    const back = this.add.text(cx, y, '[space] back', {
      fontSize: '12px', fontFamily: 'monospace', color: '#6B6560',
    });
    back.setOrigin(0.5);
    back.setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start('MainMenuScene'));
    back.on('pointerover', () => back.setColor('#F5F0E8'));
    back.on('pointerout', () => back.setColor('#6B6560'));

    this.input.keyboard!.on('keydown', () => this.scene.start('MainMenuScene'));
  }
}
