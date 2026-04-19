import { test, expect } from '@playwright/test';

test.describe('Blackout Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(1000);
  });

  test('game canvas loads', async ({ page }) => {
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 5000 });
  });

  test('tap overlay visible on load', async ({ page }) => {
    const overlay = page.locator('#tap-overlay');
    await expect(overlay).toBeVisible();
    await expect(overlay).toContainText('BLACKOUT');
  });

  test('game starts after clicking overlay', async ({ page }) => {
    const overlay = page.locator('#tap-overlay');
    await overlay.click();
    await page.waitForTimeout(500);

    // Canvas should exist and be visible
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible({ timeout: 3000 });

    // Overlay should be hidden
    await expect(overlay).toBeHidden();
  });

  test('no console errors on load', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.waitForTimeout(2000);
    // Filter out known harmless warnings
    const realErrors = errors.filter(e =>
      !e.includes('Download the React DevTools') &&
      !e.includes('WebGL')
    );
    expect(realErrors).toHaveLength(0);
  });

  test('screenshot - initial state', async ({ page }) => {
    await page.screenshot({ path: 'screenshots/01-tap-overlay.png' });
  });

  test('screenshot - game running', async ({ page }) => {
    await page.locator('#tap-overlay').click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/02-game-running.png' });
  });

  test('screenshot - dim state', async ({ page }) => {
    await page.locator('#tap-overlay').click();
    await page.waitForTimeout(500);
    await page.keyboard.down('Space');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/03-dim-state.png' });
    await page.keyboard.up('Space');
  });

  test('screenshot - bright state', async ({ page }) => {
    await page.locator('#tap-overlay').click();
    await page.waitForTimeout(500);
    await page.keyboard.down('Shift');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/04-bright-state.png' });
    await page.keyboard.up('Shift');
  });

  test('build output exists', async () => {
    const fs = await import('fs');
    expect(fs.existsSync('dist/index.html')).toBeTruthy();
  });
});
