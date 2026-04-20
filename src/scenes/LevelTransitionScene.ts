import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';
import { ALL_LEVELS } from '../levels/levelData.js';

export class LevelTransitionScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelTransitionScene' });
  }

  create(data: { levelIndex: number; audioEngine: AudioEngine }): void {
    // Dark background
    const bg = this.add.graphics();
    bg.fillStyle(0x0A0806, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const levelData = ALL_LEVELS[data.levelIndex] ?? ALL_LEVELS[0];
    const levelNum = levelData.id;
    const levelName = levelData.name;

    // Level number
    const numText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, `${levelNum}`, {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#6B6560',
    });
    numText.setOrigin(0.5);
    numText.setAlpha(0);

    // Level name
    const nameText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, levelName, {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#F5F0E8',
    });
    nameText.setOrigin(0.5);
    nameText.setAlpha(0);

    // Subtitle
    const subText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 'darkness holds.', {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#6B6560',
    });
    subText.setOrigin(0.5);
    subText.setAlpha(0);

    // Fade in
    this.tweens.add({
      targets: numText,
      alpha: 0.5,
      duration: 600,
      ease: 'Quad.easeIn',
    });
    this.tweens.add({
      targets: nameText,
      alpha: 1,
      duration: 800,
      ease: 'Quad.easeIn',
    });
    this.tweens.add({
      targets: subText,
      alpha: 0.5,
      duration: 1000,
      ease: 'Quad.easeIn',
    });

    // After 2 seconds, load next level
    this.time.delayedCall(2000, () => {
      // Fade out all
      this.tweens.add({
        targets: [numText, nameText, subText],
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
