import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLOR_DARKNESS, COLOR_DARKNESS_ALPHA } from '../utils/constants.js';
import type { Player } from '../entities/Player.js';

export class LightRenderer {
  private scene: Phaser.Scene;
  private darknessCanvas: HTMLCanvasElement;
  private darknessCtx: CanvasRenderingContext2D;
  private renderTexture: Phaser.GameObjects.RenderTexture;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Create offscreen canvas for darkness
    this.darknessCanvas = document.createElement('canvas');
    this.darknessCanvas.width = GAME_WIDTH;
    this.darknessCanvas.height = GAME_HEIGHT;
    this.darknessCtx = this.darknessCanvas.getContext('2d')!;

    // Create a render texture from the canvas
    this.renderTexture = scene.add.renderTexture(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.renderTexture.setDepth(100); // Render on top of everything
  }

  render(player: Player): void {
    const ctx = this.darknessCtx;
    const radius = player.lightRadius;

    // Step 1: Fill with darkness
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(10, 8, 6, ${COLOR_DARKNESS_ALPHA})`;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Step 2: Cut out player's light using destination-out
    ctx.globalCompositeOperation = 'destination-out';

    const gradient = ctx.createRadialGradient(
      player.x, player.y, 0,
      player.x, player.y, radius
    );

    // Warm center fading to transparent
    gradient.addColorStop(0, 'rgba(255, 220, 130, 1.0)');
    gradient.addColorStop(0.3, 'rgba(255, 200, 100, 0.95)');
    gradient.addColorStop(0.6, 'rgba(255, 180, 70, 0.7)');
    gradient.addColorStop(0.85, 'rgba(255, 160, 50, 0.3)');
    gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Step 3: Add a warm tint back (source-atop to only affect lit area)
    ctx.globalCompositeOperation = 'source-atop';
    const warmGradient = ctx.createRadialGradient(
      player.x, player.y, 0,
      player.x, player.y, radius * 0.8
    );
    warmGradient.addColorStop(0, 'rgba(255, 220, 160, 0.08)');
    warmGradient.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = warmGradient;
    ctx.beginPath();
    ctx.arc(player.x, player.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Step 4: Draw darkness canvas onto render texture
    this.renderTexture.clear();
    // Use the canvas as a texture source
    const texture = this.scene.textures.addCanvas('__darkness__', this.darknessCanvas);
    this.renderTexture.draw(texture);
    this.scene.textures.remove('__darkness__');
  }

  destroy(): void {
    this.renderTexture.destroy();
  }
}
