import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export class EndScene extends Phaser.Scene {
  private embers: { x: number; y: number; vy: number; alpha: number; size: number }[] = [];
  private emberGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'EndScene' });
  }

  create(data: { audioEngine: AudioEngine }): void {
    // Fade all audio to silence
    data.audioEngine.fadeToSilence(2);

    // Pure black background
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Tiny ember particles rising
    this.emberGraphics = this.add.graphics();
    for (let i = 0; i < 8; i++) {
      this.embers.push({
        x: GAME_WIDTH / 2 + (Math.random() - 0.5) * 100,
        y: GAME_HEIGHT / 2 + Math.random() * 40,
        vy: -(8 + Math.random() * 12),
        alpha: Math.random() * 0.3 + 0.1,
        size: Math.random() * 1.5 + 0.5,
      });
    }

    // After 3 seconds, show the text
    this.time.delayedCall(3000, () => {
      const text = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'You were always the brightest thing here.', {
        fontSize: '16px',
        color: '#F5F0E8',
        fontFamily: 'monospace',
      });
      text.setOrigin(0.5);
      text.setAlpha(0);

      this.tweens.add({
        targets: text,
        alpha: 1,
        duration: 2000,
        ease: 'Quad.easeIn',
      });

      // After 5 more seconds, show return prompt
      this.time.delayedCall(5000, () => {
        const restart = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, '[space] to return to darkness', {
          fontSize: '12px',
          color: '#6B6560',
          fontFamily: 'monospace',
        });
        restart.setOrigin(0.5);
        restart.setAlpha(0);

        this.tweens.add({
          targets: restart,
          alpha: 1,
          duration: 1000,
        });

        this.input.keyboard!.on('keydown-SPACE', () => {
          this.scene.start('MainMenuScene');
        });
      });
    });
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.emberGraphics.clear();
    for (const e of this.embers) {
      e.y += e.vy * dt;
      e.alpha -= dt * 0.03;
      if (e.alpha <= 0 || e.y < 0) {
        e.x = GAME_WIDTH / 2 + (Math.random() - 0.5) * 100;
        e.y = GAME_HEIGHT / 2 + 30;
        e.alpha = Math.random() * 0.3 + 0.1;
      }
      this.emberGraphics.fillStyle(0xFFE0A0, e.alpha);
      this.emberGraphics.fillCircle(e.x, e.y, e.size);
    }
  }
}
