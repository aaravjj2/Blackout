import { test, expect } from '@playwright/test';

// This test PLAYS the game like a real user and captures state
test.describe('Blackout Play-Through', () => {
  test.beforeEach(async ({ page }) => {
    // Collect console errors
    page.on('console', msg => {
      if (msg.type() === 'error') console.log(`[CONSOLE ERROR] ${msg.text()}`);
    });
    await page.goto('http://localhost:5173');
  });

  test('full Level 1 play-through with screenshots at every stage', async ({ page }) => {
    // 1. Tap overlay
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/play-01-overlay.png' });

    // 2. Click to start
    await page.click('#tap-overlay');
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'screenshots/play-02-game-start.png' });

    // 3. Normal brightness - standing still
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/play-03-normal-brightness.png' });

    // 4. Move right for 2 seconds
    await page.keyboard.down('D');
    await page.waitForTimeout(2000);
    await page.keyboard.up('D');
    await page.screenshot({ path: 'screenshots/play-04-after-move.png' });

    // 5. Dim (hold space)
    await page.keyboard.down('Space');
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'screenshots/play-05-dimmed.png' });
    await page.keyboard.up('Space');

    // 6. Brighten (hold shift)
    await page.keyboard.down('Shift');
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'screenshots/play-06-bright.png' });
    await page.keyboard.up('Shift');

    // 7. Move toward moths (walk right more)
    await page.keyboard.down('D');
    await page.waitForTimeout(3000);
    await page.keyboard.up('D');
    await page.screenshot({ path: 'screenshots/play-07-near-moths.png' });

    // 8. Walk into a moth to die
    await page.keyboard.down('D');
    await page.waitForTimeout(2000);
    await page.keyboard.up('D');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'screenshots/play-08-death.png' });

    // 9. Restart
    await page.waitForTimeout(800);
    await page.keyboard.down('Space');
    await page.waitForTimeout(200);
    await page.keyboard.up('Space');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'screenshots/play-09-after-restart.png' });

    // 10. FPS measurement
    const fps = await page.evaluate(async () => {
      return new Promise<number>((resolve) => {
        let frames = 0;
        const start = performance.now();
        function count() {
          frames++;
          if (performance.now() - start < 3000) {
            requestAnimationFrame(count);
          } else {
            const elapsed = (performance.now() - start) / 1000;
            resolve(frames / elapsed);
          }
        }
        requestAnimationFrame(count);
      });
    });
    console.log(`Average FPS: ${fps.toFixed(1)}`);
    console.log(`Average frame time: ${(1000 / fps).toFixed(2)}ms`);
    expect(fps).toBeGreaterThan(55);
  });

  test('mobile viewport test', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.click('#tap-overlay');
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'screenshots/play-10-mobile.png' });
  });
});
