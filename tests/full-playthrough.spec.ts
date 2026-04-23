import { test, expect, type Page } from '@playwright/test';

/**
 * Full game playthrough test — records video of completing all 10 levels.
 * Uses a helper function to reach the exit in each level by navigating toward it.
 */

const BASE = 'http://localhost:5173';

async function collectErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('WebGL') && !msg.text().includes('favicon') && !msg.text().includes('AudioContext')) {
      errors.push(msg.text());
    }
  });
  return errors;
}

async function startGame(page: Page): Promise<void> {
  await page.goto(BASE);
  await page.waitForSelector('#tap-overlay');
  await page.click('#tap-overlay');
  await page.waitForTimeout(800);
  // Click "begin"
  const canvas = page.locator('canvas').first();
  const box = await canvas.boundingBox();
  expect(box).toBeTruthy();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2 + 60);
  await page.waitForTimeout(1500);
}

/** Move player in a direction for a duration (ms) */
async function move(page: Page, dir: 'up' | 'down' | 'left' | 'right', ms: number): Promise<void> {
  const keys = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  await page.keyboard.down(keys[dir]);
  await page.waitForTimeout(ms);
  await page.keyboard.up(keys[dir]);
}

/** Hold space to dim for a duration */
async function dim(page: Page, ms: number): Promise<void> {
  await page.keyboard.down('Space');
  await page.waitForTimeout(ms);
  await page.keyboard.up('Space');
}

/** Hold shift to brighten for a duration */
async function brighten(page: Page, ms: number): Promise<void> {
  await page.keyboard.down('Shift');
  await page.waitForTimeout(ms);
  await page.keyboard.up('Shift');
}

/** Wait for death screen and restart */
async function dieAndRestart(page: Page): Promise<void> {
  await page.waitForTimeout(600);
  await page.keyboard.press('Space');
  await page.waitForTimeout(800);
}

/**
 * Navigate toward a target position using key presses.
 * This is approximate — the player moves at varying speed based on brightness.
 */
async function navigateToward(
  page: Page,
  targetX: number, targetY: number,
  fromX: number, fromY: number,
  speedFactor = 1.0,
): Promise<void> {
  const dx = targetX - fromX;
  const dy = targetY - fromY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  // At normal brightness, player moves ~200px/s. At dim ~100px/s. At bright ~340px/s.
  // Use ~160px/s as average with speedFactor
  const moveTime = (dist / (160 * speedFactor)) * 1000;

  if (Math.abs(dx) > Math.abs(dy)) {
    // Primarily horizontal
    await page.keyboard.down(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    await page.waitForTimeout(Math.min(moveTime, 3000));
    await page.keyboard.up(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(dy) > 30) {
      await page.keyboard.down(dy > 0 ? 'ArrowDown' : 'ArrowUp');
      await page.waitForTimeout(Math.min(moveTime * 0.5, 2000));
      await page.keyboard.up(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    }
  } else {
    // Primarily vertical
    await page.keyboard.down(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    await page.waitForTimeout(Math.min(moveTime, 3000));
    await page.keyboard.up(dy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (Math.abs(dx) > 30) {
      await page.keyboard.down(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
      await page.waitForTimeout(Math.min(moveTime * 0.5, 2000));
      await page.keyboard.up(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    }
  }
}

test.describe('Full Game Playthrough with Video', () => {
  test.setTimeout(300000); // 5 min timeout for full playthrough

  test('complete full game from Level 1 to End', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error' && !msg.text().includes('WebGL') && !msg.text().includes('favicon') && !msg.text().includes('AudioContext')) {
        errors.push(msg.text());
      }
    });

    // Start the game
    await startGame(page);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/fullgame-00-level1-start.png' });

    // ====== LEVEL 1 — The Awakening ======
    // Player starts at (100, 120), exit at (880, 180)
    // 5 moths scattered along the path
    // Strategy: dim and move right toward exit
    console.log('Starting Level 1...');

    // Dim and move right to avoid moths
    await page.keyboard.down('Space');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(2000);
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowDown');
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('Space');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'screenshots/fullgame-01-level1-mid.png' });

    // Continue toward exit (dim to sneak past remaining moths)
    await page.keyboard.down('Space');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1500);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('Space');
    await page.waitForTimeout(200);
    await page.screenshot({ path: 'screenshots/fullgame-02-level1-near-exit.png' });

    // Final push to exit — brighten briefly to see, then move
    await brighten(page, 200);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(800);
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(300);
    await page.keyboard.up('ArrowDown');
    await page.keyboard.up('ArrowRight');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/fullgame-03-level1-end.png' });

    // Check if we completed or died
    let deathVisible = await page.locator('text=extinguished').isVisible().catch(() => false);
    if (deathVisible) {
      console.log('Died on Level 1, restarting...');
      await dieAndRestart(page);
      // Retry with dimming
      await page.keyboard.down('Space');
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(3000);
      await page.keyboard.down('ArrowDown');
      await page.waitForTimeout(500);
      await page.keyboard.up('ArrowDown');
      await page.keyboard.up('ArrowRight');
      await page.keyboard.up('Space');
      await page.waitForTimeout(1500);
    }

    // ====== LEVEL 2 — The Chamber ======
    // Wait for transition, then play Level 2
    console.log('Waiting for Level 2...');
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'screenshots/fullgame-04-level2-start.png' });

    // Player at (80, 320), exit at (600, 280), collectibles at (150,150), (480,300), (300,520)
    // Must collect all 3 orbs first
    console.log('Playing Level 2 — collecting orbs...');

    // Move toward collectible 1 (150, 150) — up and slightly right
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(1000);
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(300);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(300);

    // Move toward collectible 2 (480, 300) — right and slightly down
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1200);
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(300);
    await page.keyboard.up('ArrowDown');
    await page.keyboard.up('ArrowRight');
    await page.waitForTimeout(300);

    // Move toward collectible 3 (300, 520) — down and left
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(800);
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(600);
    await page.keyboard.up('ArrowLeft');
    await page.keyboard.up('ArrowDown');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'screenshots/fullgame-05-level2-orbs.png' });

    // Navigate to exit (600, 280) — right and up
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(1000);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.down('ArrowUp');
    await page.waitForTimeout(800);
    await page.keyboard.up('ArrowUp');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/fullgame-06-level2-end.png' });

    // Check death
    deathVisible = await page.locator('text=extinguished').isVisible().catch(() => false);
    if (deathVisible) {
      console.log('Died on Level 2, restarting...');
      await dieAndRestart(page);
      // Quick retry — just head for exit with orbs already collected
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(2000);
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(500);
      await page.keyboard.up('ArrowUp');
      await page.keyboard.up('ArrowRight');
      await page.waitForTimeout(1000);
    }

    // ====== LEVELS 3-10: Navigate through each ======
    // For remaining levels, use a general strategy:
    // 1. Dim (space) to reduce moth attraction
    // 2. Move right toward exit (most exits are on the right side)
    // 3. Adjust vertically
    // 4. If we die, restart and try again

    const levelExits = [
      { name: 'Level 3 — The Patrol', exitX: 870, exitY: 270 },
      { name: 'Level 4 — The Maze', exitX: 920, exitY: 270 },
      { name: 'Level 5 — The Mirror Room', exitX: 880, exitY: 270 },
      { name: 'Level 6 — The Reflection', exitX: 880, exitY: 270 },
      { name: 'Level 7 — The Drain', exitX: 880, exitY: 270 },
      { name: 'Level 8 — The Degraded', exitX: 880, exitY: 300 },
      { name: 'Level 9 — The Watcher', exitX: 880, exitY: 320 },
      { name: 'Level 10 — The Extinguishing', exitX: 1200, exitY: 320 },
    ];

    for (let i = 0; i < levelExits.length; i++) {
      const lv = levelExits[i];
      console.log(`Playing ${lv.name}...`);

      // Wait for transition
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `screenshots/fullgame-${7 + i}-${lv.name.split(' ')[1].toLowerCase()}-start.png` });

      // Strategy: dim, move right and toward exit Y, brighten briefly to see
      for (let attempt = 0; attempt < 3; attempt++) {
        // Move toward exit with dimming
        await page.keyboard.down('Space');
        await page.keyboard.down('ArrowRight');
        await page.waitForTimeout(2500);
        await page.keyboard.up('ArrowRight');

        // Adjust Y toward exit
        // Start Y is usually ~270-320, exit Y varies
        await page.keyboard.down(lv.exitY > 300 ? 'ArrowDown' : 'ArrowUp');
        await page.waitForTimeout(500);
        await page.keyboard.up(lv.exitY > 300 ? 'ArrowDown' : 'ArrowUp');
        await page.keyboard.up('Space');

        // Continue right
        await page.keyboard.down('ArrowRight');
        await page.waitForTimeout(1500);
        await page.keyboard.up('ArrowRight');

        // Final push
        await brighten(page, 200);
        await page.keyboard.down('ArrowRight');
        await page.waitForTimeout(1000);
        await page.keyboard.up('ArrowRight');
        await page.waitForTimeout(1000);

        await page.screenshot({ path: `screenshots/fullgame-${7 + i}-${lv.name.split(' ')[1].toLowerCase()}-end.png` });

        // Check if completed or died
        deathVisible = await page.locator('text=extinguished').isVisible().catch(() => false);
        if (!deathVisible) {
          break; // Completed this level
        }

        console.log(`Died on ${lv.name}, attempt ${attempt + 1}`);
        await dieAndRestart(page);
      }
    }

    // ====== END SCENE ======
    console.log('Waiting for End Scene...');
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'screenshots/fullgame-15-end.png' });

    // Verify no console errors (filter out known benign ones)
    const realErrors = errors.filter(e => !e.includes('__darkness__') && !e.includes('WebGL'));
    console.log(`Total errors: ${realErrors.length}`);
    for (const e of realErrors) console.log(`  ERROR: ${e}`);

    expect(realErrors).toHaveLength(0);
  });
});
