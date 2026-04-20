import { test } from '@playwright/test';
import { execSync } from 'child_process';
import * as fs from 'fs';

// Record a sequence of gameplay frames for GIF creation
test('record gameplay frames for GIF', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(500);

  // Click overlay
  await page.click('#tap-overlay');
  await page.waitForTimeout(800);

  const frames: Buffer[] = [];

  // Frame 1: Standing still, normal brightness
  await page.waitForTimeout(300);
  const f1 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-01.png', f1);

  // Frame 2: Move right, encounter moths
  await page.keyboard.down('D');
  await page.waitForTimeout(2500);
  const f2 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-02.png', f2);

  // Frame 3: Brighten (Shift) - moths converge
  await page.keyboard.up('D');
  await page.keyboard.down('Shift');
  await page.waitForTimeout(600);
  const f3 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-03.png', f3);

  // Frame 4: Dim (Space) - moths disperse
  await page.keyboard.up('Shift');
  await page.keyboard.down('Space');
  await page.waitForTimeout(600);
  const f4 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-04.png', f4);

  // Frame 5: Move through gap while dim
  await page.keyboard.down('D');
  await page.waitForTimeout(1500);
  const f5 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-05.png', f5);

  // Frame 6: Release dim, brightness returns
  await page.keyboard.up('Space');
  await page.waitForTimeout(400);
  const f6 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-06.png', f6);

  // Frame 7: Walk into moth (death)
  await page.keyboard.down('D');
  await page.waitForTimeout(2000);
  await page.keyboard.up('D');
  await page.waitForTimeout(300);
  const f7 = await page.screenshot({ type: 'png' });
  fs.writeFileSync('screenshots/gif-frame-07.png', f7);

  console.log('GIF frames saved to screenshots/gif-frame-*.png');
  console.log('To create GIF: ffmpeg -framerate 2 -i screenshots/gif-frame-%02d.png -loop 0 screenshots/gameplay.gif');
});
