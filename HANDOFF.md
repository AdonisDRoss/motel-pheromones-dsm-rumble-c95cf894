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
- Bird: complete. His mic cable is drawn in code (drawMicCable in fighter.js) and runs off the stage edge he started on. Chat build: --jpg 72 --webp 66, music re-encoded to 44k for chat only (14.5 MB).

## Weight classes
- game/classes.js: MID (guitars + JT, Buddy Harley), HEAVY (Hew, Greg, Stan Lee), LIGHT (Amber, Bird). Damage in/out, knockback taken and groove gain per class; walk/jump speeds live in PROFILES in moves.js. Badges on the select screen, class line at the top of the pause move list.
- Buddy Harley is MID weight with LIGHT's speed: LIGHT's PROFILES entry (walk 1.16, drift 1.1, jump -13.5) and his normals start one frame sooner than Donny's (`BUDDY_MOVES` = Donny's table with startup -1).

## Buddy Harley (unlocked)
- Select: Buddy is no longer in `LOCKED_FIGHTERS` (CharacterSelect.jsx). He is listed in the select screen.
- Sprites: `FIGHTER_ANIMS["Buddy Harley"] = BUDDY_SHEETS` is set in `installSprites()`, and Buddy is in the preload list. Before this, `SPRITE_SHEETS` held `BUDDY_SHEETS` before its `const` was declared, so the bundle saw `undefined` and Buddy drew as the placeholder block.
- Scale: `BODY_SCALE["Buddy Harley"] = 0.5` (the new-fighter rule). Before this he drew about twice Jackson's height.
- Format C: digital special (↓ ← + B, `digitalWindup`). Five seconds (300 frames, wind-up included). No hits, grabs or attacks, but he can walk and jump. Tag-out and KO end it. Code: `game/digitalEffect.js`, `paintDigital()`. The texture is a placeholder 0/1 tile until `DIGITAL_TEXTURE_URL` is set to the finished texture.
- Spin Kick (↓ → + X, `spinKick`): Donny's spin kick, same mechanics and same art (Donny's `spinKick.webp`, 8 frames). Spinning Uppercut (↓ → + B, `uppercut`): Donny's rising spin uppercut, same mechanics (startup 4, active 10, dmg 12, lifts him) and same art (Donny's `uppercut.webp`, 5 frames). Both sheets are in `BUDDY_SHEETS` with `scale: 1.207`: Donny's figure is 184 px to Buddy's 222 px, so the scale makes him the same height as his idle (`drawnH` 147.25 vs idle 107.7 is the 1.367 cell ratio, and the figure ratio comes out equal). Buddy-themed versions are optional later (prompts in PROMPTS.md).
- Peggy Sue (↑ + B jump-in, `peggySue`): cut from the 5-frame sheet, 363 px tall strip, standing body at the 222 px idle size.
- Art prompts for the three new moves and the wind-up are in `tools/sprites/buddy-harley/PROMPTS.md` (Round 2).

Still unwired for Buddy:
- `JUMPINS` light and kick (only heavy is set), `COMBOS` text, `ULTIMATE_BY_FIGHTER` and `ULTIMATE_NAMES` (Hacked)
- Grab, carry, throw and slam sheets are not checked against the shared grab moves
- Specials not yet assigned: Punk Rock 101 (`blastBeat`, ↓ → + A), Binary Time (`floorTom`, the old ↓ → + X slot, now Spin Kick), Glitch Step (↓ ← + A)
- `ai.js` CPU style for Buddy
- Portrait (`PORTRAIT_ART`) for the HUD, which still shows the "B" placeholder
- Art: `digitalWindup` (4 frames). Spin Kick and Uppercut use Donny's art for now.
