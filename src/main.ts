import * as Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { LevelTransitionScene } from './scenes/LevelTransitionScene.js';
import { EndScene } from './scenes/EndScene.js';
import { HowToPlayScene } from './scenes/HowToPlayScene.js';
import { GAME_WIDTH, GAME_HEIGHT } from './utils/constants.js';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game',
  backgroundColor: '#0A0806',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MainMenuScene, HowToPlayScene, GameScene, LevelTransitionScene, EndScene],
  render: {
    pixelArt: true,
  },
};

new Phaser.Game(config);
