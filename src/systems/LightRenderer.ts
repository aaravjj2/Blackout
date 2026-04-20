import * as Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLOR_DARKNESS_ALPHA } from '../utils/constants.js';
import type { Player } from '../entities/Player.js';

export class LightRenderer {
  private scene: Phaser.Scene;
  private darknessCanvas: HTMLCanvasElement;
  private darknessCtx: CanvasRenderingContext2D;
  private renderTexture: Phaser.GameObjects.RenderTexture;
  private canvasTexture!: Phaser.Textures.CanvasTexture;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Create offscreen canvas for darkness compositing
    this.darknessCanvas = document.createElement('canvas');
    this.darknessCanvas.width = GAME_WIDTH;
    this.darknessCanvas.height = GAME_HEIGHT;
    this.darknessCtx = this.darknessCanvas.getContext('2d', { willReadFrequently: true })!;

    // Create a persistent CanvasTexture — no per-frame create/destroy
    const ct = scene.textures.createCanvas('__darkness__', GAME_WIDTH, GAME_HEIGHT);
    if (ct) this.canvasTexture = ct;

    // Render texture to composite onto the game (fixed to screen)
    this.renderTexture = scene.add.renderTexture(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.renderTexture.setDepth(100).setScrollFactor(0);
  }

  render(player: Player, watcherX?: number, watcherY?: number, moths?: { x: number; y: number }[]): void {
    const ctx = this.darknessCtx;
    const radius = player.lightRadius;

    // Camera offset: convert world positions to screen positions
    const cam = this.scene.cameras.main;
    const ox = cam.scrollX;
    const oy = cam.scrollY;
    const px = player.x - ox;
    const py = player.y - oy;

    // Step 1: Fill with darkness
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(10, 8, 6, ${COLOR_DARKNESS_ALPHA})`;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Step 2: Cut out player's light using destination-out
    ctx.globalCompositeOperation = 'destination-out';

    const gradient = ctx.createRadialGradient(px, py, 0, px, py, radius);
    gradient.addColorStop(0, 'rgba(255, 220, 130, 1.0)');
    gradient.addColorStop(0.3, 'rgba(255, 200, 100, 0.95)');
    gradient.addColorStop(0.6, 'rgba(255, 180, 70, 0.7)');
    gradient.addColorStop(0.85, 'rgba(255, 160, 50, 0.3)');
    gradient.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();

    // Step 3: Warm tint over lit area
    ctx.globalCompositeOperation = 'source-atop';
    const warmGradient = ctx.createRadialGradient(px, py, 0, px, py, radius * 0.8);
    warmGradient.addColorStop(0, 'rgba(255, 220, 160, 0.08)');
    warmGradient.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = warmGradient;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();

    // Step 3a: Moth glow — tiny warm light around each moth
    if (moths && moths.length > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      for (const moth of moths) {
        const mx = moth.x - ox;
        const my = moth.y - oy;
        const mothGrad = ctx.createRadialGradient(mx, my, 0, mx, my, 25);
        mothGrad.addColorStop(0, 'rgba(220, 215, 200, 0.4)');
        mothGrad.addColorStop(0.5, 'rgba(200, 195, 180, 0.15)');
        mothGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mothGrad;
        ctx.beginPath();
        ctx.arc(mx, my, 25, 0, Math.PI * 2);
        ctx.fill();
      }
      // Warm tint for moth glow
      ctx.globalCompositeOperation = 'source-atop';
      for (const moth of moths) {
        const mx = moth.x - ox;
        const my = moth.y - oy;
        const mothWarm = ctx.createRadialGradient(mx, my, 0, mx, my, 20);
        mothWarm.addColorStop(0, 'rgba(230, 220, 190, 0.04)');
        mothWarm.addColorStop(1, 'rgba(200, 190, 170, 0)');
        ctx.fillStyle = mothWarm;
        ctx.beginPath();
        ctx.arc(mx, my, 20, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Step 3b: Watcher cold-blue glow (separate light source)
    if (watcherX !== undefined && watcherY !== undefined) {
      const wx = watcherX - ox;
      const wy = watcherY - oy;
      ctx.globalCompositeOperation = 'destination-out';
      const watcherGrad = ctx.createRadialGradient(wx, wy, 0, wx, wy, 120);
      watcherGrad.addColorStop(0, 'rgba(138, 180, 232, 0.8)');
      watcherGrad.addColorStop(0.4, 'rgba(100, 150, 220, 0.5)');
      watcherGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = watcherGrad;
      ctx.beginPath();
      ctx.arc(wx, wy, 120, 0, Math.PI * 2);
      ctx.fill();

      // Cold tint back
      ctx.globalCompositeOperation = 'source-atop';
      const coldGrad = ctx.createRadialGradient(wx, wy, 0, wx, wy, 100);
      coldGrad.addColorStop(0, 'rgba(138, 180, 232, 0.06)');
      coldGrad.addColorStop(1, 'rgba(100, 150, 220, 0)');
      ctx.fillStyle = coldGrad;
      ctx.beginPath();
      ctx.arc(wx, wy, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    // Step 4: Copy canvas data to persistent CanvasTexture and draw
    const texCtx = this.canvasTexture.getContext();
    texCtx.drawImage(this.darknessCanvas, 0, 0);
    this.canvasTexture.update();

    this.renderTexture.clear();
    this.renderTexture.draw(this.canvasTexture);
  }

  destroy(): void {
    this.renderTexture.destroy();
    this.scene.textures.remove('__darkness__');
  }
}
