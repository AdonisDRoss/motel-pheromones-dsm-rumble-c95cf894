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

- JT: the tall frames (victory, cymbalLeap, rimshotDrop, hitLight/hurt, heavyAttack, crashSlam, backbeatHop) carry `frameScale` in `sheets.js`, so each frame's standing figure draws at the idle height (131 px in the sheet, idle 130-132). Frames at or under 135 px are unchanged. Holy Light is not scaled: its glow is the effect, and its peak frame (170 px) stays big on purpose. Crouch and drop poses (99-119 px) stay short.

## Weight classes
- game/classes.js: MID (guitars + JT, Buddy Harley), HEAVY (Hew, Greg, Stan Lee), LIGHT (Amber, Bird). Damage in/out, knockback taken and groove gain per class; walk/jump speeds live in PROFILES in moves.js. Badges on the select screen, class line at the top of the pause move list.
- Buddy Harley is MID weight with LIGHT's speed: LIGHT's PROFILES entry (walk 1.16, drift 1.1, jump -13.5) and his normals start one frame sooner than Donny's (`BUDDY_MOVES` = Donny's table with startup -1).

## Buddy Harley (unlocked)
- Select: Buddy is no longer in `LOCKED_FIGHTERS` (CharacterSelect.jsx). He is listed in the select screen.
- Sprites: `FIGHTER_ANIMS["Buddy Harley"] = BUDDY_SHEETS` is set in `installSprites()`, and Buddy is in the preload list. Before this, `SPRITE_SHEETS` held `BUDDY_SHEETS` before its `const` was declared, so the bundle saw `undefined` and Buddy drew as the placeholder block.
- Scale: `BODY_SCALE["Buddy Harley"] = 0.5` (the new-fighter rule). Before this he drew about twice Jackson's height.
- Format C: digital special (↓ ← + B, `digitalWindup`). Five seconds (300 frames, wind-up included). No hits, grabs or attacks, but he can walk and jump. Tag-out and KO end it. Code: `game/digitalEffect.js`, `paintDigital()`. The texture is a placeholder 0/1 tile until `DIGITAL_TEXTURE_URL` is set to the finished texture.
- Spin Kick (↓ → + X, `spinKick`): Donny's spin kick mechanics with Buddy's own 8-frame sheet (`buddy/spinKick.webp`). `spinFrames: [1, 5, 6, 7]` in `BUDDY_SHEETS` sets the strip frames as [wind-up, turn, landing, end]: the body squeezes on frame 6 (index 5). Donny's default is 1, 3, 6, 7 (turn on frame 4), read in `fighter.js` as `frame.spinFrames`.
- Spinning Uppercut (↓ → + B, `uppercut`): Donny's rising spin uppercut mechanics (startup 4, active 10, dmg 12, lifts him) with Buddy's own 4-frame sheet (`buddy/uppercut.webp`). The spinning guitar is frame 3.
- Format C wind-up: `digitalWindup` (`buddy/digitalWindup.webp`, 4 frames, solid to ghost).
- All three are cut to the 222 px standing height, so they need no per-sheet `scale`. Measured drawn heights: idle 107.7, spin kick 127.72, uppercut 150.59, wind-up 108.18. They follow the sheet heights (268, 316, 227 against idle's 226), so Buddy doesn't grow or shrink.
- Sound (`game/audio/sfx.js`): grunts are `VOICES["Buddy Harley"]` = clips 12 and 13 (short, bright male clips, shared with Stan and Hew). The ultimate sound is Jackson's echo-pedal clip (`ULT_BY_FIGHTER`, shared with Jackson). Format C's wind-up plays the electric `special` clip (`emitSwing("special")` in `fighter.js`, mapped in `sfxSwing`). His other moves use the generic swing and impact sounds.
- Peggy Sue (↑ + B jump-in, `peggySue`): cut from the 5-frame sheet, 363 px tall strip, standing body at the 222 px idle size.
- Art prompts for the three new moves and the wind-up are in `tools/sprites/buddy-harley/PROMPTS.md` (Round 2).

- Jab combo (`jabCombo`, A stand): a left jab then a right cross on one six-frame sheet (`buddy/jabCombo.webp`, 181 x 232, the figure 224 tall like the rest). The left jab (damage 4) is active on frames 3 (ticks 6-8), the cross (damage 6) on frames 5-6 (ticks 13-15). The cross always follows the jab (`chain` in `BUDDY_MOVES.stand.light`).
- Kick combo (`kickCombo`, X stand): a left high kick (damage 4, launch 9, frame 3) then a right high kick (damage 6, frames 5-6), both head-high (h 44, yOff 14), on one six-frame sheet (`buddy/kickCombo.webp`, 195 x 232). The left kick is `airOnly`: on an airborne foe it launches them and starts a juggle with three follow-up kicks (`juggleAuto` 3, `juggleFixed`: presses add no more, `juggleStep` = `BUDDY_JUGGLE_KICK`, damage 4, startup 2 / active 3 / recovery 2 so they come about as fast as a button tap). A juggle replaces the right kick. On the floor both kicks hit.
- Juggle hit windows (fighter.js `applyHit`): during a fixed juggle the victim takes no post-hit invulnerability until the third follow-up has landed, or until the juggle breaks; otherwise the usual 8 ticks. Each juggle hitbox ends after one hit (`attackActive = 0`). Juggle max: 16 from the four kicks, 25 with the juggler's own air kick pressed during it (9).
- Hew's jab (`jabCombo`, A stand, `hew/jabCombo.webp`, 165 x 200, figure about 190 tall): the same juggle rules as Buddy's kick. A left jab (damage 4, launch 9, airOnly) starts the juggle with three follow-up punches (`HEW_JUGGLE_PUNCH`, damage 4, `rampage`), then a right cross (damage 6). Juggle max: 16 from the punches, 24 with his air punch pressed during it (8).
- Reversals (fighter.js, `reversalCheck` / `moveStarted` / `reverseMove`): the opponent can reverse any melee move, ultimates included, but not projectiles or grabs. Pressing grab within 6 frames of the move's start, and standing in grab range (32 px, bodies level), cancels the move: the attacker is thrown off and the reverser is freed. A juggler's attack press during a juggle counts as a move start. `REVERSE!` pops up in the reverser's colour (`reverseFlash`, 42 frames, GameCanvas).
- Kick combo art (`kickCombo`): delivered and wired (see the kick combo bullet above). Hew's jab art (`hew/jabCombo.webp`) is wired the same way.

Still unwired for Buddy:
- `JUMPINS` light and kick (only heavy is set), `COMBOS` text (Buddy has no entry yet)
- Grab, carry, throw and slam sheets are not checked against the shared grab moves
- Specials not yet assigned: Glitch Step (↓ ← + A, no art yet). Wired since: Punk Rock 101 (`punkRock101`, ↓ → + A, `BUDDY_SPECIALS.light`), a range attack: a purple ring leaves the guitar and swells as it flies (`proj.grow` in `projectiles.js`), and anyone right beside Buddy is shoved back by a radius-80 burst with no damage (`proj.push`). Binary Time (`binaryTime`, ↓ ← + A, `BACK_SPECIALS` light; a clean hit slows the opponent for 5 s: `slowFoe` in `moves.js`. A slowed fighter acts on `SLOW_RATE` (0.7) of the frames in `updateFighter`, and the animator skips the same frames. Binary Time locks Harley for 10 s after every use (`slowCool` in `fighter.js`); after a hit the lock runs to 10 s after the slow wears off
- Rubik's Throw (`rubiksThrow`, ↓ ← + X, `BUDDY`'s `BACK_SPECIALS` kick): the throw is a 12-tick wind-up on `buddy/rubiksThrow.webp` (4 frames, figure 224), then a grey cube flies from hand height (`proj`: `rubiksCube`, speed 8, damage 6, hitbox 60, `ice: true`). The cube tumbles through `buddy/rubiksCube.webp` (4 frames), drawn by `drawRubiksCube` in `projectiles.js`. A cube that lands on a free fighter freezes them in ice for `ICE_FRAMES` (480 ticks, about 8 s, `fighter.js`). `iceBy` is the Buddy who froze them. Frozen, they can't act (`hitstun` held at 2 in `updateFighter`). Only Buddy's hits break the ice: his hit breaks it, then lands like any hit (`applyHit`). Anyone else's hit does nothing while it holds. The ice is `drawIceBlock` over the frozen figure (`buddy/iceCube.webp`, 3 frames, the figure shows through the green-cut window). Back + X blocks, except this special: `backKickSpecial` in `fighter.js` lets the press win over the block on that frame. Test: `scratchpad/render/fight/cube_ice.js` (hit for 6, freeze, Buddy light breaks it, ice runs out at 8 s). The cube art is coloured in `rubiksCube.webp` (sticker white is 230, under the sprite key's 240 threshold, or the stickers key out). Not done: the rule that others' hits do nothing is only tested in principle, since the test is 1v1.
- Phil (locked on the select screen, `PHIL_SHEETS` in `sheets.js`, `BODY_SCALE` 0.5): wired: idle (4), walk (6), jumpAir (3), hitLight (2), crouchEnter (2), crouchIdle (2), crouchExit (2), crouchLight (3). Cut from the green-screen uploads with `tools/sprites/phil/cut.py` (with `lib.py`). Every strip is sized against idle by its head: the top of the figure to the top of the black shirt (the neck line) is the same in every pose, so each strip is scaled to make its head match idle's. Open: jump frame 2 has the guitar floating behind him, not held (the art needs a redraw); the crouch art is not lower than idle, so the crouch figures come out 10–20% taller in game and read as a stance; the jump peaks at 124 px, Buddy's 140 (Phil has no `PROFILES` entry, so he uses the default jump). New prompts for Psycho Crusher, head stomp and back kicks are in `tools/sprites/phil/PROMPTS.md`.
- Crouch transition sheets `crouchEnter` and `crouchExit` (Buddy) are cut but not referenced by any move or stance
- `ai.js` CPU style for Buddy
- Done: HUD face for Buddy (`assets/portraits/buddy.jpg`, cropped from his card) and for the boss Halvorsen (`halvorsen.jpg`), both in `PORTRAIT_ART` (`game/sprites/manifest.js`)
- Art: the digital wind-up, spin kick and uppercut sheets are cut and wired (from the sheets you sent).
- Satellite Hijack (Q, `ULTIMATE_BY_FIGHTER` / `ULTIMATE_NAMES`): the first Q glitches him out (`hackVanish`, `idle` hidden step), he reappears (`hackReappear`) at the wall farthest from the opponent, or at the first spot along the floor that no hazard covers (`reappearX` in `fighter.js`; hazard floor spans are `markFootprint` in `hazardZones.js`, marked each tick in `hazards.js`), clamped to the stage walls. The screen then shows LASER READY. Then each Q press plays `watchPress` and fires a sky laser (`satellite.js`) at the opponent's position at that press, up to two shots, 12% of max HP each. The name shows on every Q press. The laser cannot be blocked. There is no timeout on the armed state. The glitch-out itself hits whoever is in front of him for 9 (`HACK_VANISH` in moves.js, about a third of the two laser shots), so the press does something before the laser arms.
- Peggy Sue (Up + B) hangs at the top of the leap for `PEGGY_HANG` (75) frames: the move startup is 10 + 75 and `fighter.js` holds vy and vx at 0 inside that window. The strip plays slower across the longer move.
- Art renamed for a non-drummer: `blastBeat` is now `punkRock101` (Punk Rock 101) and `floorTom` is now `binaryTime` (Binary Time). Stan Lee keeps his own drum sheets.
- Idle: stray guitar headstock removed from idle frame 3 (a separate 348 px component).
- Format C (↓← + B, digital invulnerability): 10 second cooldown (`DIGITAL_COOLDOWN` = 600 frames in fighter.js) that starts when he is vulnerable again. During it the back special is skipped and the press falls through to the ordinary move (↓ held makes it the crouch heavy). No HUD timer yet.
