import * as Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    // "Tap to start" overlay for mobile AudioContext unlock
    const overlay = document.getElementById('tap-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      const startHandler = () => {
        overlay.style.display = 'none';
        this.scene.start('MainMenuScene');
        overlay.removeEventListener('click', startHandler);
        overlay.removeEventListener('touchstart', startHandler);
        document.removeEventListener('keydown', startHandler);
      };
      overlay.addEventListener('click', startHandler);
      overlay.addEventListener('touchstart', startHandler);
      document.addEventListener('keydown', startHandler);
    } else {
      this.scene.start('MainMenuScene');
    }
  }
}
