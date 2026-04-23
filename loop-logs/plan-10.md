# Iteration 10 Plan
**Iteration:** 10
**Day:** 3 of jam (April 20)

## Current State Assessment
- All 10 levels exist, all enemy types work, audio is wired
- 18/18 tests pass, 60fps
- Deployed to Vercel
- Level 1 is a boring straight corridor with 2 moths — not a hook

## The ONE Highest-Leverage Improvement
**Redesign Level 1 to be a memorable first 30 seconds + add moth glow**

Why this beats everything else:
- Judges play Level 1 first. If it's boring, they quit.
- Moths are the game's visual signature — they need to glow to be compelling
- The brightness mechanic needs to be taught through Level 1's layout

## Implementation Steps
1. Redesign Level 1 layout — winding path with 4 moths, clear teaching moments
   - Start in alcove, walk forward, first moth appears at ~3s
   - Turn, see 2 moths guarding the path forward
   - Player must dim to sneak past (space bar)
   - Exit visible through a gap — final moth guards it
2. Add moth glow — each moth emits tiny warm glow circle (renders in LightRenderer)
3. Fix watcher rendering bug (renderWatcher uses shadeGraphics which gets cleared)

## Success Criteria
- Level 1 takes ~20-30 seconds on first try
- Player encounters at least 3 moths before exit
- Moths have visible warm glow making them atmospheric
- Screenshots show a compelling Level 1
