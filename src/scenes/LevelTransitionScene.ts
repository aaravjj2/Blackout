import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export class LevelTransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelTransitionScene' });
  }

  create(data: { levelIndex: number; audioEngine: AudioEngine }): void {
    // Dark background
    const bg = this.add.graphics();
    bg.fillStyle(0x0A0806, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // "darkness holds." text
    const text = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'darkness holds.', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#F5F0E8',
    });
    text.setOrigin(0.5);
    text.setAlpha(0);

    // Fade in text
    this.tweens.add({
      targets: text,
      alpha: 1,
      duration: 800,
      ease: 'Quad.easeIn',
    });

    // After 2 seconds, load next level
    this.time.delayedCall(2000, () => {
      // Fade out
      this.tweens.add({
        targets: text,
        alpha: 0,
        duration: 500,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.scene.start('GameScene', {
            audioEngine: data.audioEngine,
            levelIndex: data.levelIndex,
          });
        },
      });
    });
  }
}
