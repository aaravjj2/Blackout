import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export class EndScene extends Phaser.Scene {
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
}
