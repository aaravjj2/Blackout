import * as Phaser from 'phaser';
import {
  BRIGHTNESS_NORMAL,
  DIM_RAMP_SPEED,
  BRIGHT_RAMP_SPEED,
  RELEASE_RAMP_SPEED,
  PLAYER_SIZE,
} from '../utils/constants.js';
import { getSpeed, getLightRadius, type Rect, circleRectCollision } from '../utils/helpers.js';

export class Player {
  scene: Phaser.Scene;
  x: number;
  y: number;
  brightness: number;
  targetBrightness: number;
  maxBrightness: number;
  voidContacts: number;
  alive: boolean;

  // Cached keys
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW: Phaser.Input.Keyboard.Key;
  private keyA: Phaser.Input.Keyboard.Key;
  private keyS: Phaser.Input.Keyboard.Key;
  private keyD: Phaser.Input.Keyboard.Key;
  private spaceKey: Phaser.Input.Keyboard.Key;
  private shiftKey: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.brightness = BRIGHTNESS_NORMAL;
    this.targetBrightness = BRIGHTNESS_NORMAL;
    this.maxBrightness = 1.0;
    this.voidContacts = 0;
    this.alive = true;

    // Cache key references
    const kb = scene.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keyW = kb.addKey('W');
    this.keyA = kb.addKey('A');
    this.keyS = kb.addKey('S');
    this.keyD = kb.addKey('D');
    this.spaceKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.shiftKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
  }

  update(dt: number, walls: Rect[]): void {
    if (!this.alive) return;

    // Input: brightness
    if (this.spaceKey.isDown) {
      this.targetBrightness = 0.1; // Dim
    } else if (this.shiftKey.isDown) {
      this.targetBrightness = Math.min(this.maxBrightness, 1.0); // Brilliant
    } else {
      this.targetBrightness = BRIGHTNESS_NORMAL;
    }

    // Ramp brightness
    this.targetBrightness = Math.min(this.targetBrightness, this.maxBrightness);
    const diff = this.targetBrightness - this.brightness;
    if (diff > 0) {
      const rampSpeed = this.spaceKey.isDown ? DIM_RAMP_SPEED :
                        this.shiftKey.isDown ? BRIGHT_RAMP_SPEED : RELEASE_RAMP_SPEED;
      this.brightness = Math.min(this.brightness + rampSpeed * dt, this.targetBrightness);
    } else if (diff < 0) {
      this.brightness = Math.max(this.brightness - DIM_RAMP_SPEED * dt, this.targetBrightness);
    }

    // Movement
    const speed = getSpeed(this.brightness);
    let mx = 0, my = 0;
    if (this.cursors.left.isDown || this.keyA.isDown) mx -= 1;
    if (this.cursors.right.isDown || this.keyD.isDown) mx += 1;
    if (this.cursors.up.isDown || this.keyW.isDown) my -= 1;
    if (this.cursors.down.isDown || this.keyS.isDown) my += 1;

    // Normalize diagonal
    const len = Math.sqrt(mx * mx + my * my);
    if (len > 0) {
      mx /= len;
      my /= len;
    }

    const newX = this.x + mx * speed * dt;
    const newY = this.y + my * speed * dt;

    // Wall collision - try X then Y separately
    let resolvedX = newX;
    let resolvedY = newY;

    for (const wall of walls) {
      if (circleRectCollision(newX, this.y, PLAYER_SIZE / 2, wall)) {
        resolvedX = this.x;
      }
      if (circleRectCollision(this.x, newY, PLAYER_SIZE / 2, wall)) {
        resolvedY = this.y;
      }
    }

    // Bounds
    resolvedX = Math.max(PLAYER_SIZE, Math.min(960 - PLAYER_SIZE, resolvedX));
    resolvedY = Math.max(PLAYER_SIZE, Math.min(540 - PLAYER_SIZE, resolvedY));

    this.x = resolvedX;
    this.y = resolvedY;
  }

  get lightRadius(): number {
    return getLightRadius(this.brightness);
  }

  die(): void {
    this.alive = false;
  }

  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.brightness = BRIGHTNESS_NORMAL;
    this.targetBrightness = BRIGHTNESS_NORMAL;
    this.maxBrightness = 1.0;
    this.voidContacts = 0;
    this.alive = true;
  }
}
