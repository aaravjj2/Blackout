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
