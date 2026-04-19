import { test, expect } from '@playwright/test';

test('game canvas loads', async ({ page }) => {
  await page.goto('/');
  const errors: string[] = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.waitForSelector('canvas', { timeout: 5000 });
  expect(errors.length).toBe(0);
  await page.screenshot({ path: 'screenshots/01-game-loaded.png' });
});

test('canvas scales on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/');
  await page.waitForSelector('canvas');
  await page.screenshot({ path: 'screenshots/02-mobile-viewport.png' });
});

test('60fps performance check', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('canvas');
  const avgFrameTime = await page.evaluate(() => {
    return new Promise<number>(resolve => {
      const times: number[] = [];
      let last = performance.now();
      let count = 0;
      const measure = () => {
        const now = performance.now();
        times.push(now - last);
        last = now;
        if (++count < 180) requestAnimationFrame(measure);
        else resolve(times.reduce((a, b) => a + b, 0) / times.length);
      };
      requestAnimationFrame(measure);
    });
  });
  console.log(`Average frame time: ${avgFrameTime.toFixed(2)}ms`);
  expect(avgFrameTime).toBeLessThan(18); // 60fps = 16.67ms
});
