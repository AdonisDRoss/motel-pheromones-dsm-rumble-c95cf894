# Handoff notes (for a new Claude chat)

Branch: `standalone-jsx-build`. Game source: `rumble/`. Pages serves `docs/`.

## Build and ship
1. `cd rumble && ln -sfn /opt/npm-tools/node_modules node_modules && node build.mjs && rm node_modules`
   (writes docs/index.html + docs/assets for GitHub, dist/index.html chat build under 16MB, docs/motel-pheromones-rumble.jsx)
2. Commit, then `git push origin standalone-jsx-build`.
3. Chat artifact: https://claude.ai/artifact/WFPJcfiuors4YkvZgT4Xzw (republish dist/index.html).

## Adding a fighter (sprite pipeline, tools/sprites/)
- Donny generates green-screen sheets (one row, frames not touching, #00FF00).
- `scut.py` cuts sheets into strips: config in `scfg.json` (src, out, k scale factor, frames, norm = equalise per-frame height, fx crop).
  Set `IDLE_H` to the idle frame height on the source sheet; every fighter stands STAND=222px in the strip.
- `shoe.py` / `face.py` measure shoe/face areas per sheet to pick `k` so every sheet matches the idle scale. Always check a montage next to another fighter.
- Wire: `game/sprites/sheets.js` (XXX_SHEETS + register), `game/moves.js` (MOVES, PROFILES, SPECIALS, JUMPINS, COMBOS),
  `game/ai.js`, `game/fighter.js` BODY_SCALE 0.5, `game/sprites/manifest.js` card + portrait, GameCanvas MOVE_NAMES and ultimate label,
  and remove the fighter from `LOCKED_FIGHTERS` in CharacterSelect.jsx.

## Status
- Stan Lee: complete (all sheets in, including reactions). Chat build now uses --webp 55 to fit under 16 MB.
  Rolling Ruin (↓→B ball roll), Floor Tom (↓→X butt drop), Bear Hug grab, Drum Roll ultimate (bouncing ball). Tank: slower, heavier.
- Bird: playable. Missing sheets (stand-ins now): light attack 2 (backhand swat), kick, crouch light, crouch heavy, jump punch, jump attack, jump kick. Chat build: --jpg 64 --webp 50 (right at the 16 MB limit).
