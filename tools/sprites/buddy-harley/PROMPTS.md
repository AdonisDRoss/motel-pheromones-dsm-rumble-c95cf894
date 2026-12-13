# Buddy Harley: sprite prompts

Buddy Harley, "The Coded Rebel" (Binary Brothers, Lefty's Block). Control / Trickster. Already listed as COMING SOON on the select screen.

**He always has his guitar.** Every frame of every sheet shows him holding his seafoam-green Ibanez Artcore hollow-body guitar, like the other fighters. The single full-body sprite has no guitar, so the guitar is written into every prompt below.

## Read first: where the sources disagree

- **Frame size.** The sprite template says 128×128 per frame. The working pipeline (HANDOFF.md) uses one green-screen row per animation, cut by `scut.py`, with a standing fighter about 222 px tall in the strip. These prompts follow the pipeline. Tell me if you want 128 px frames instead.
- **Look source.** The single full-body pixel sprite is the character template: outfit, hair, glasses, beard, shoes and palette all come from it. The sheet is only move examples (poses, effects), so it is not used for the look. The single sprite is front-facing, so the side-view rows come from the sheet's move poses.
- **Guitar.** The single sprite has no guitar. The guitar comes from the sheet's move examples and the card: Ibanez Artcore hollow-body in seafoam green. It is required in every frame.
- **Frame counts.** A few template rows show more thumbnails than their labels. These prompts use the labels.
- **Names.** The template's `buddy_idle_01` naming is per frame. The engine loads one strip per animation (`idle.webp`, `walk.webp`, …), so the names below are the engine's sheet names.

## Base look (goes at the top of every prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the single full-body Buddy Harley sprite. Buddy Harley: a rogue coder and underground guitarist. Short messy brown hair, black rectangular glasses, short brown beard. Long brown trench coat, open. White t-shirt with black "ANCESTORS" lettering and a small cartoon figure printed under it. Dark ripped jeans with torn knees. Black-and-white checkered slip-on sneakers. Black watch on the right wrist. **Holds a seafoam-green Ibanez Artcore hollow-body guitar in every frame.** Palette: brown hair, tan skin, trench-brown coat, white shirt, charcoal jeans, checkered shoes, seafoam-green guitar. Effects in purple (sound), cyan (tech/binary) and pink (glitch).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The character, coat, shirt and guitar look identical in every frame. The guitar is in his hands in every frame (or on its strap when a pose needs both hands). No shadow, no ground line, no border, no text, no UI.

## Sheets

Use the engine sheet name as the file name (`rumble/src/assets/sprites/buddy/<name>.webp`, after cutting). "Template move" is where the template defines a move; "suggested" means I filled a gap the engine needs.

| Engine sheet | Template move | Frames | Row prompt (after base look + row rules) |
|---|---|---|---|
| idle | IDLE | 4 | Relaxed stance, guitar held low in his hands, slight breathing bob. 4 frames that loop cleanly. |
| walk | WALK | 6 | Walking cycle, guitar held across the body. 6 frames. |
| run | suggested | 6 | Faster version of the walk, leaning forward, guitar held across the body and bouncing. 6 frames. |
| dash | suggested | 4 | Quick sideways lunge, coat flaring out behind, guitar held in front. 4 frames. |
| jumpStart / jumpAir / jumpLand (one sheet) | JUMP | 5 | Frame 1: crouch take-off, guitar in hands. Frames 2–4: airborne, guitar swinging. Frame 5: landing crouch, guitar in hands. |
| block | suggested | 2 | Arms up in front of the face, guitar held across the chest. 2 frames. |
| crouch | CROUCH ENTER + IDLE + EXIT | 6 | Frames 1–2: drop into a crouch, guitar in hands. Frames 3–4: hold the crouch. Frames 5–6: rise back up. |
| crouchLight | CROUCH ATTACK | 3 | Crouched low swing of the guitar neck. 3 frames. |
| crouchHeavy | suggested | 3 | Crouched big swing with the guitar, body rotating into it. 3 frames. |
| lightAttack | COMBO STARTER | 4 | Quick strum jab with a purple sound-wave flick off the guitar. 4 frames. |
| lightAttack2 | COMBO FOLLOW-UP | 4 | Backhand follow-up with the guitar, cyan sound wave. 4 frames. |
| lightAttack3 | COMBO FINISHER | 5 | Overhead chord slam with the guitar, pink glitch burst on impact. 5 frames. |
| heavyAttack | HEAVY ATTACK | 4 | Wind-up, big guitar swing with a purple arc, follow-through. 4 frames. |
| kick | KICK | 3 | Front kick, guitar held out, a sound ring at the foot. 3 frames. |
| sweep | SWEEP ATTACK | 3 | Low leg sweep, guitar dragged along the floor. 3 frames. |
| jumpPunch | suggested | 3 | Airborne strum punch with the guitar in hand. 3 frames. |
| jumpAttack | suggested | 3 | Airborne guitar swing. 3 frames. |
| jumpKick | suggested | 3 | Airborne kick, guitar swinging behind. 3 frames. |
| blastBeat | SPECIAL 1: PUNK ROCK 101 | 5 | Power-chord burst from the guitar: purple sound rings spread out, one wider each frame. Engine slot to confirm. |
| rollingRuin *or* floorTom | SPECIAL 2: BINARY TIME | 6 | Guitar in hand, places cyan binary tiles on the floor: they appear, blink and stay. Engine slot to confirm. |
| special2 | ULTIMATE: HACKED | 6 | Guitar in hand, glitch takeover: pink and cyan scanline distortion, coat flickering, control-reversal look. Frames 4–6 burst. |
| grab | suggested | 4 | Reaching grab with the free hand, guitar held in the other. 4 frames. |
| carry | suggested | 4 | Holding an opponent over the shoulder, walking, guitar on its strap behind his back. 4 frames. |
| throw | suggested | 4 | Throw: guitar and body swing an opponent over. 4 frames. |
| slam | suggested | 4 | Slam into the floor, guitar in hand, dust burst. 4 frames. |
| hitLight | HURT | 2 | Light recoil, head back, guitar dipping in hand. 2 frames. |
| hitHeavy | suggested | 3 | Heavy recoil, staggering back, guitar knocked sideways in hand. 3 frames. |
| knockdown | KO | 2 | Falls backward, body flat on the floor, guitar slides away from his hand. 2 frames. |
| down | suggested | 2 | Lying on the floor, guitar beside him. 2 frames. |
| getUp | suggested | 4 | Pushes up from the floor back to standing, guitar in hand. 4 frames. |
| taunt | TAUNT | 2 | Strikes a pose, guitar raised. 2 frames. Engine uses 4 frames for taunt, so extend if needed. |
| tauntB | PROGRAM | 3 | Mock typing on the guitar neck like a keyboard, binary sparks. 3 frames. Engine slot to confirm. |
| victory | VICTORY | 3 | Guitar raised over the head, sparkle around him. 3 frames. |
| tagIn | suggested | 3 | Steps in with a guitar flourish. 3 frames. |
| tagOut | suggested | 4 | Steps back out with a guitar flourish. 4 frames. |

Also needed before he can play (not sheets): a **portrait** (128×128, head and shoulders, from the card) and the **card** (already drawn). The template's **turn-around** (4 frames) is optional.

## Wiring later

When the sheets are cut, follow HANDOFF.md: `game/sprites/sheets.js`, `game/moves.js`, `game/ai.js`, `game/fighter.js` (BODY_SCALE 0.5), `game/sprites/manifest.js`, GameCanvas move names, and remove Buddy from `LOCKED_FIGHTERS` in `CharacterSelect.jsx`.

## Reference images

`tools/sprites/buddy-harley/refs/`: the card, the full-body pixel art, and the sprite template.
