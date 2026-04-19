#!/usr/bin/env bash
# ============================================================
#  ONE-SHOT BLACKOUT SETUP — Pixel Forge Jam 2026
#  Run from inside your Blackout project directory.
#  Installs: MCPs, CLAUDE.md, slash command, hooks, structure
#  Stack: TypeScript · Phaser 3 · Web Audio API · Vite
# ============================================================
set -euo pipefail

echo "🎮 Blackout — Pixel Forge Jam 2026 Setup"
echo "🗓  April 18–25 | Deadline: April 25 @ 11:59pm"
echo "🎯 Target: Top 5 (judges) via Top 15 (community vote)"
echo "=================================================="

# ── 1. Directory structure ─────────────────────────────────
echo "📁 Creating directory structure..."
mkdir -p .claude/commands
mkdir -p .claude/hooks
mkdir -p .claude/skills
mkdir -p loop-logs
mkdir -p screenshots
mkdir -p src/{scenes,entities,systems,audio,ui,levels,utils}
mkdir -p public/assets/{sprites,audio,fonts}
touch screenshots/.gitkeep
touch DEPLOY_URL.txt
touch THEME.txt  # loop writes actual theme here when revealed

# ── 2. Install MCPs ────────────────────────────────────────
echo "🔌 Installing MCP servers..."

claude mcp add github --scope project -- npx @modelcontextprotocol/server-github \
  || echo "⚠ github MCP failed — set GITHUB_PERSONAL_ACCESS_TOKEN in env"
claude mcp add playwright --scope project -- npx @anthropic-ai/mcp-playwright \
  || echo "⚠ playwright MCP failed"
claude mcp add memory --scope user -- npx -y @modelcontextprotocol/server-memory \
  || echo "⚠ memory MCP failed"
claude mcp add context7 --scope user -- npx -y @upstash/context7-mcp \
  || echo "⚠ context7 MCP failed"
claude mcp add sequential-thinking --scope user -- npx -y @modelcontextprotocol/server-sequential-thinking \
  || echo "⚠ sequential-thinking MCP failed"

echo "✅ MCPs installed:"
claude mcp list

# ── 3. Install Playwright browsers ────────────────────────
echo "🎭 Installing Playwright browsers..."
npx playwright install chromium 2>/dev/null \
  || echo "⚠ playwright install failed — run: npx playwright install"

# ── 4. Scaffold Vite + Phaser 3 project if needed ─────────
if [ ! -f package.json ]; then
  echo "📦 Scaffolding Vite + TypeScript project..."
  npm create vite@latest . -- --template vanilla-ts --yes 2>/dev/null || true
  npm install phaser@3 || echo "⚠ phaser install failed — run: npm install phaser@3"
  npm install -D @playwright/test typescript vite 2>/dev/null || true
fi

# ── 5. Write CLAUDE.md ────────────────────────────────────
echo "📝 Writing CLAUDE.md..."
cat > CLAUDE.md << 'CLAUDEMD'
# CLAUDE.md — Blackout Game Agent OS
# Pixel Forge Jam 2026 | April 18–25
# Stack: TypeScript · Phaser 3 · Web Audio API · Vite

## 🎯 Mission
Build and continuously polish BLACKOUT — a browser stealth-action game —
to win Pixel Forge Jam 2026.

Jam: https://pixelforgejam.org
Submission: https://itch.io/jam/pixelforge
Deadline: April 25, 2026 @ 11:59pm

## ⚠️ CRITICAL JAM RULES (never violate)
- NO AI-generated content (no AI art, no AI audio) — disqualification
- All assets must be made during jam period OR properly credited pre-made assets
- Must include a short theme note in submission explaining how game uses the theme
- Browser-playable build required (Vite → Vercel or itch.io HTML upload)
- Theme is revealed April 18 at jam start — check THEME.txt each loop

## 🎮 What Blackout Is
- Browser-based stealth-action, top-down 2D
- Player IS the light source — brightness controls speed/visibility/danger
- Hold Space = dim (safe, slow, blind) | Release = normal | Shift = brilliant (fast, deadly)
- 10 linear levels | 5 enemy types | ~15 min to complete
- Stack: TypeScript + Phaser 3 + Web Audio API + Vite
- Target: 60fps in Chrome on mid-range laptop

## 🏆 Win Strategy
**Community vote (get into top 15):**
- Gameplay GIF on itch.io page: darkness → warm glow → moths converge → player dims → moths stop
- Post WIP in Pixel Forge Discord on Days 2, 4, 6 (moths converging = most shareable)
- Play and rate other entries during voting period
- Loop generates Playwright screenshots for the itch.io page automatically

**Judges (top 5 from top 15):**
- Darkness rendering quality: warm gradient, soft falloff — not harsh or flat
- Web Audio reactivity: brightness drives audio frequency in real-time
- Minimal UI: no clutter, no tutorial text — darkness teaches
- Final screen text: last thing judges see — make it land

## 🧠 Karpathy Principles (Non-Negotiable)
1. **Think Before Coding** — state assumptions, surface ambiguities, never barrel forward wrong
2. **Simplicity First** — 100 lines > 1000. No unnecessary abstractions. Delete dead code.
3. **Surgical Changes** — touch ONLY code relevant to the current task
4. **Verify Everything** — never claim something works without running it

## 🔁 Default Behavior: Hackathon Loop
When started with no task, run `/blackout-loop` immediately.
Runs forever until user says "stop".

## 📐 Definition of Done (ship criteria — all must be true)
**Functional:**
- [ ] All 10 levels completable without bugs
- [ ] Restart from death < 1 second
- [ ] 60fps in Chrome on mid-range laptop
- [ ] Mobile touch controls functional
- [ ] Audio works (requires first user gesture on mobile — tap to start overlay)

**Quality:**
- [ ] Darkness rendering: warm gradient, soft falloff
- [ ] Audio brightness reactivity noticeable to first-time player
- [ ] Death feels fast, not punishing (< 1s back to playing)
- [ ] Level 1 understandable with zero text read

**Shipped:**
- [ ] Deployed to Vercel, embedded on itch.io page
- [ ] Gameplay GIF in page header (Playwright recording or ffmpeg)
- [ ] Controls listed on page
- [ ] Theme note written and accurate
- [ ] All assets credited (or original)
- [ ] Posted in Pixel Forge Discord

## 🗂️ Source Structure
```
src/
  scenes/      ← Phaser scenes (Boot, Game, Death, LevelComplete, End)
  entities/    ← Player, Moth, Shade, Watcher, Void, Mirror
  systems/     ← LightRenderer, AudioEngine, CollisionSystem, PatternSystem
  audio/       ← Web Audio API wrappers
  ui/          ← HUD (minimal), death screen, level complete
  levels/      ← Level 1–10 layout data
  utils/       ← Math helpers, constants, easing
public/assets/
  sprites/     ← All pixel art sprites (hand-drawn, no AI)
  audio/       ← All sound assets (hand-made or CC0 credited)
  fonts/       ← Bitmap font if used
```

## 🎨 Visual Standards (Pixel Art / Rendering)
- Internal resolution: 960×540, scales to viewport
- Darkness: black base layer + radial gradient for player glow (warm amber/gold)
- Player glow: warm, soft falloff — NOT a hard circle
- Enemy visuals: Moths (8×8px, white-gray, 2-frame flutter), Shades (tall, semi-transparent blue)
- All pixel art is hand-drawn (Aseprite or equivalent) — NO AI art
- Screen shake on death and Void contact
- Particle bursts on death, Void contact, mirror reflect

## 🔊 Audio Standards
- Web Audio API only (no external library)
- Brightness value fed directly into audio frequency in real-time
- At Brilliant: audible high-frequency hum
- All sounds: ambient drone, death, level-complete, Watcher thud/screech, mirror reflect
- "Tap to start" overlay unlocks AudioContext on first user gesture (required for mobile)

## 🛑 Anti-Patterns (Never Do)
- Never use AI-generated art or audio (disqualification)
- Never skip the 60fps performance check
- Never remove the "tap to start" overlay (mobile audio will break)
- Never claim a level is done without actually playing through it
- Never let context exceed 75% without /compact
- Never commit broken builds

## 📝 Commit Convention
feat: day N — <one-line summary>
CLAUDEMD

echo "✅ CLAUDE.md written"

# ── 6. Write the main loop slash command ──────────────────
echo "⚙️  Writing .claude/commands/blackout-loop.md..."
cat > .claude/commands/blackout-loop.md << 'LOOPMD'
# /blackout-loop
Run the following 6 steps in an infinite loop until the user says "stop" or "exit".

**Context:** Blackout — Pixel Forge Jam 2026 (April 18–25)
Stack: TypeScript + Phaser 3 + Web Audio API + Vite
Target: Top 5 placement. Browser-playable on itch.io.

---

**Before EVERY iteration:**
1. Read ./loop-logs/summary-*.md to recall all previous iteration memory
2. Track iteration number (last summary + 1, or 1 if none)
3. Read THEME.txt — if it contains the actual jam theme, every PRD decision must align to it
4. Check DEPLOY_URL.txt for current live build URL

---

## STEP 1 — PRD Review + Day Planning

Read ./blackout-prd.md (the source PRD). Read ./loop-logs/summary-*.md.
Use **sequential-thinking MCP** to identify: what is the highest-leverage thing to build or polish RIGHT NOW given the jam schedule?

Reference the 7-day build plan from the PRD:
- Day 1: Phaser scene, player entity, brightness axis, canvas compositing
- Day 2: Moths AI, collision, death/restart
- Day 3: Shades, Mirror raycast, Light Sensors
- Day 4: Void entities, levels 1–8 layouts
- Day 5: Watcher AI, full AudioEngine, levels 9–10
- Day 6: Polish pass (particles, animations, mobile touch, audio tuning)
- Day 7: Ship (Vite build, Vercel deploy, itch.io page, GIF, Discord post)

Write a one-paragraph ITERATION PLAN to ./loop-logs/plan-N.md:
- What day of the jam is it? (calculate from April 18)
- What does the PRD say should be done by now?
- What's actually done vs missing?
- What will this iteration build/fix?

**IMPORTANT:** NO AI-generated art or audio. Never generate sprites or sounds via AI.

## STEP 2 — Verify Plan Quality

Review the iteration plan as a strict Pixel Forge Jam judge.

FAIL if any of these are true:
- Plan touches something not in the PRD scope
- Plan would break existing working functionality
- Plan ignores a higher-priority item from the day schedule
- Plan includes any AI-generated assets

If FAIL: rewrite the plan immediately before continuing.

## STEP 3 — Implement

Execute the iteration plan. Use **context7 MCP** to verify Phaser 3 API calls are current.

**Phaser 3 specifics to follow:**
- Use `Phaser.GameObjects.Graphics` for all rendering, not DOM elements
- Canvas compositing for darkness: black rectangle full-screen, then `globalCompositeOperation = 'destination-out'` for player glow
- Web Audio API wired directly to brightness value — not Phaser's audio system
- Keep entity classes small: Player, Moth, Shade, Watcher, Void, Mirror each in own file
- Level data as plain JSON/TS objects in src/levels/

**Performance rules:**
- Profile with `npm run build && npx serve dist` after every major rendering change
- If FPS drops below 60 on the compositing check: switch to Phaser RenderTexture mask fallback
- Never add dependencies without checking if Phaser 3 already has the feature

After implementation:
```bash
git add -A && git commit -m "feat: day N iter M — <summary>"
```

## STEP 4 — Test + Screenshot

Run ALL of the following. Fix every failure before continuing.

```bash
# 1. TypeScript check
npx tsc --noEmit

# 2. Dev server smoke test (start server, test with Playwright)
npm run dev &
DEV_PID=$!
sleep 3

# 3. Playwright tests
npx playwright test --reporter=list 2>&1 | tee ./loop-logs/test-results-N.txt

kill $DEV_PID 2>/dev/null || true
```

**Playwright tests to write/maintain:**
- Game canvas loads and renders (no white screen, no console errors)
- Player entity visible at start of Level 1
- Brightness axis responds to Space key (dim) and Shift key (bright)
- Death triggers restart within 1 second
- 60fps check: measure frame time over 3 seconds, fail if avg > 18ms
- Mobile viewport (768px): canvas scales correctly, touch controls visible
- Screenshot every key state: normal brightness, dim, brilliant, death screen, level complete
  → Save to ./screenshots/ with descriptive names

**Build test:**
```bash
npm run build
# Check dist/ folder exists and index.html is present
ls dist/index.html && echo "BUILD OK" || echo "BUILD FAILED"
```

Save all screenshots to ./screenshots/. These feed the itch.io page.

## STEP 5 — Quality Review + Discord WIP

1. Open ./screenshots/ and review every image.
   If ANYTHING looks wrong for the judge standard:
   - Harsh/flat darkness (not warm gradient) → fix LightRenderer
   - Moths not visible enough → adjust contrast
   - Any UI clutter → remove it
   - Lag or stuttering visible → profile and optimize
   Fix issues before writing the status log.

2. Write ./loop-logs/status-N.md covering:
   - Current day of jam (calculated from April 18)
   - What was built this iteration
   - Test results (pass/fail)
   - Current FPS measurement
   - Deploy URL (from DEPLOY_URL.txt)
   - Top 3 risks right now vs PRD risk register
   - What MUST happen next iteration

3. **Discord WIP check:** If this is Day 2, 4, or 6 of the jam, print a reminder:
   "⚠️ TODAY IS DAY N — POST WIP SCREENSHOT IN PIXEL FORGE DISCORD NOW"
   Include the most compelling screenshot filename to share.

4. **Deploy if build is clean:**
   ```bash
   npm run build && npx vercel --prod --yes 2>/dev/null \
     && echo "Deployed" > DEPLOY_URL.txt \
     || echo "⚠ Deploy failed — manual deploy needed"
   ```

## STEP 6 — Compact + Loop

1. Write one-paragraph summary to ./loop-logs/summary-N.md:
   - Day of jam, iteration number
   - What was built and verified working
   - Current completion % of PRD (rough estimate)
   - Top concern going into next iteration

2. Run /compact

3. Immediately restart at STEP 1 with iteration N+1.

**Never stop unless the user says "stop" or "exit".**
LOOPMD

echo "✅ Slash command written"

# ── 7. Write hooks ────────────────────────────────────────
echo "🪝 Writing hooks..."
cat > .claude/hooks/pre-commit.sh << 'HOOK'
#!/usr/bin/env bash
# Block credential leaks
if git diff --cached --name-only | grep -qE '\.(env|key|pem)$|creds\.md'; then
  echo "BLOCKED: credential file detected"; exit 1
fi
# Remind about AI asset rule
echo "✓ Pre-commit: remember — no AI-generated sprites or audio (jam rule)"
HOOK
chmod +x .claude/hooks/pre-commit.sh

# ── 8. Write .mcp.json ────────────────────────────────────
cat > .mcp.json << 'MCP'
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_PERSONAL_ACCESS_TOKEN}" }
    },
    "playwright": {
      "command": "npx",
      "args": ["@anthropic-ai/mcp-playwright"]
    }
  }
}
MCP

# ── 9. Write playwright config ────────────────────────────
cat > playwright.config.ts << 'PW'
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'on',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
});
PW

mkdir -p tests
cat > tests/blackout.spec.ts << 'SPEC'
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
SPEC

# ── 10. Copy the PRD into the repo ───────────────────────
if [ -f "../blackout-prd.md" ]; then
  cp ../blackout-prd.md ./blackout-prd.md
  echo "✅ PRD copied to repo"
else
  echo "⚠ Place blackout-prd.md in this directory"
fi

# ── 11. Done ──────────────────────────────────────────────
echo ""
echo "=================================================="
echo "✅ SETUP COMPLETE"
echo "=================================================="
echo ""
echo "📁 Structure created:"
echo "   CLAUDE.md                    ← Agent OS (jam rules baked in)"
echo "   blackout-prd.md              ← Full PRD (loop reads this)"
echo "   .claude/commands/            ← /blackout-loop slash command"
echo "   .claude/hooks/               ← Pre-commit hook"
echo "   .mcp.json                    ← Shared MCP config"
echo "   playwright.config.ts         ← FPS + screenshot tests"
echo "   tests/blackout.spec.ts       ← Test suite"
echo "   src/{scenes,entities,...}    ← Source structure"
echo "   screenshots/                 ← Playwright screenshots → itch.io"
echo "   loop-logs/                   ← Iteration memory"
echo "   THEME.txt                    ← Write theme here when revealed Apr 18"
echo "   DEPLOY_URL.txt               ← Live build URL"
echo ""
echo "🔌 Active MCPs (verify: claude mcp list)"
echo ""
echo "⚠️  CRITICAL JAM RULE: No AI-generated art or audio."
echo "   The loop will remind you every iteration."
echo ""
echo "🗓  Jam starts April 18. Theme revealed then."
echo "   Write the theme into THEME.txt as soon as it's announced."
echo "   The loop reads it every iteration."
echo ""
echo "▶  To start the loop:"
echo "   1. cd into this directory"
echo "   2. claude"
echo "   3. /blackout-loop"
echo ""
echo "🛑 To stop: type 'stop' in Claude Code"
