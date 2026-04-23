import { test, expect } from '@playwright/test';
import fs from 'node:fs';

function readDeployUrl(): string | null {
  const envUrl = process.env.DEPLOY_URL?.trim();
  if (envUrl) return envUrl;

  try {
    const fileUrl = fs.readFileSync('DEPLOY_URL.txt', 'utf8').trim();
    return fileUrl || null;
  } catch {
    return null;
  }
}

const deployUrl = readDeployUrl();

test.describe('Deployed Blackout Smoke', () => {
  test.skip(!deployUrl, 'No DEPLOY_URL provided and DEPLOY_URL.txt is missing/empty.');

  test('begin play does not throw runtime errors', async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(deployUrl!, { waitUntil: 'domcontentloaded' });

    // Try multiple start inputs; on flaky overlays this catches intermittent start-path crashes.
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(700);
    }

    const errors = [...pageErrors, ...consoleErrors].filter(
      e => !e.includes('WebGL') && !e.includes('GroupMarkerNotSet')
    );

    // Specifically guard against the freeze-causing crash path reported from Vercel.
    const doorsCrash = errors.find(
      e => e.includes("reading 'doors'") || e.includes('reading "doors"')
    );

    expect(doorsCrash, `Deployed runtime crash after Begin: ${errors.join('\n')}`).toBeUndefined();
    expect(errors, `Unexpected deployed runtime errors:\n${errors.join('\n')}`).toHaveLength(0);
  });
});
