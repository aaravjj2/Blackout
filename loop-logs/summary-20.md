# Iteration 20 Summary

**Day:** 3 of jam (April 20) | **Iteration:** 20

Fixed critical bug: "Texture key already in use: __darkness__" — when transitioning between levels, the LightRenderer tried to create a canvas texture with a key that already existed from the previous scene. Added `textures.exists()` check and removal before creation. This was the root cause of Level 2 appearing "broken" — the scene would fail to initialize properly.

Added comprehensive level-by-level playthrough tests that verify all 10 levels load with zero errors. 22/22 tests pass.

Also incorporated user's code changes: Moth now takes worldWidth/worldHeight for bounds, LightRenderer has performance optimizations (frustum culling for moth/watcher glow), GameScene has normalizeLevel() for data validation.

**Deployed to:** https://blackout-liard.vercel.app
