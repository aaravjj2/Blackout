import * as Phaser from 'phaser';
import { AudioEngine } from '../audio/AudioEngine.js';

export class BootScene extends Phaser.Scene {
  private audioEngine!: AudioEngine;

  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    this.audioEngine = new AudioEngine();

    // "Tap to start" overlay for mobile AudioContext unlock
    const overlay = document.getElementById('tap-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      const startHandler = () => {
        this.audioEngine.init();
        this.audioEngine.resume();
        overlay.style.display = 'none';
        this.scene.start('GameScene', { audioEngine: this.audioEngine });
        overlay.removeEventListener('click', startHandler);
        overlay.removeEventListener('touchstart', startHandler);
        document.removeEventListener('keydown', startHandler);
      };
      overlay.addEventListener('click', startHandler);
      overlay.addEventListener('touchstart', startHandler);
      document.addEventListener('keydown', startHandler);
    } else {
      this.audioEngine.init();
      this.scene.start('GameScene', { audioEngine: this.audioEngine });
    }
  }
}
