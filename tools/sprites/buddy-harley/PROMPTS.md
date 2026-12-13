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
| punkRock101 (was blastBeat) | SPECIAL 1: PUNK ROCK 101 | 5 | Power-chord burst from the guitar: purple sound rings spread out, one wider each frame. Engine slot to confirm. |
| binaryTime (was floorTom) | SPECIAL 2: BINARY TIME | 6 | Guitar in hand, places cyan binary tiles on the floor: they appear, blink and stay. Engine slot to confirm. |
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

## Round 2: moves and prompts (status)

Slots now assigned:

| Input | Move | Engine anim | Status |
|---|---|---|---|
| ↑ + B (jump-in) | Peggy Sue | `peggySue` (5 frames) | art in, cut, wired |
| ↓ → + X | Spin Kick (Donny's spin kick mechanics) | `spinKick` (8 frames) | art in, cut, wired (turn on frame 6) |
| ↓ → + B | Spinning Uppercut (Donny's rising spin uppercut mechanics) | `uppercut` (4 frames) | art in, cut, wired (spin on frame 3) |
| ↓ ← + B | Format C: (digital, 5 seconds) | `digitalWindup` (4 frames) | art in, cut, wired |
| ↓ → + A | Punk Rock 101 (punkRock101 sheet is cut) | `punkRock101` | not wired |
| ↓ ← + A | Glitch Step | none | not wired, no art |
| Q | Hacked (ultimate) | `special2` | sheet in, not wired |

**Size rule for every new sheet.** The body stays at the idle size in every frame. Frames that reach up (the guitar overhead, a spin) make the strip taller, not the figure bigger. Frames are cut at one shared scale from the standing frames, so the body is the same px height across the whole sheet.

### Format C: digital wind-up (`digitalWindup`, 4 frames): delivered

> Pixel-art fighting-game character, full body, side view facing right, matching the single full-body Buddy Harley sprite. [base look as above] Row rules as above. Frames 1 to 4 in one row: he breaks apart into digital ones and zeros. Frame 1 solid and whole. Frame 2 the edges crumble into small green and cyan 1 and 0 blocks, still mostly solid. Frame 3 mostly binary fragments with a faint silhouette. Frame 4 a ghost outline of binary digits, guitar still held in both hands. Feet on one baseline, same scale in all frames. 4 frames.

The game paints one digital texture over every frame for the five seconds that follow, so this wind-up only has to show the break-up.

### Spin Kick (`spinKick`, 8 frames, ↓ → + X): delivered

Cut from the sheet you sent, to the 222 px standing height. The turn (body square to the camera) is frame 6. The prompt below is kept only as a record.

> Pixel-art fighting-game character, full body, side view facing right, matching the single full-body Buddy Harley sprite. [base look as above] Row rules as above. Frames 1 to 8 in one row. Jumping spin kick: frame 1 crouch and take-off, guitar in hands. Frames 2 and 3 rising, the body starting to turn. Frame 4 the mid-spin frame, drawn square to the camera with the guitar swung out on its strap (the game squeezes this frame to make the turn). Frames 5 and 6 airborne, the kick leading, purple sound-ring arcs trailing from the boot with cyan binary digits flicking off the spin. Frames 7 and 8 landing on both feet. Feet on one baseline on the ground frames. 8 frames.

### Spinning Uppercut (`uppercut`, 4 frames, ↓ → + B): delivered

Cut from the sheet you sent, to the 222 px standing height. The spinning guitar is frame 3. The prompt below is kept only as a record.

> Pixel-art fighting-game character, full body, side view facing right, matching the single full-body Buddy Harley sprite. [base look as above] Row rules as above. Frames 1 to 4 in one row. Spinning uppercut: frame 1 low crouch with the guitar pulled back. Frame 2 rising, the guitar swung up under his arm. Frame 3 the apex, the body turning once with the guitar over his head and a purple sound-ring burst with cyan and pink binary digits spiralling off the guitar. Frame 4 falling back toward standing. Feet on one baseline on the ground frames. 4 frames.

### Peggy Sue (`peggySue`, 5 frames, ↑ + B), delivered

Stance, stride, leap with the guitar overhead and a purple arc, landing crouch with a purple ring, stance. Cut at the standard scale: the standing frames match the idle body. The leap's guitar and the landing ring make the strip taller; the body does not grow.

## Round 3: Hacked ultimate (Q): new art

The `special2` Hacked sheet stays as the opening. Round 3 adds the vanish, the reappear and a two-shot sky laser at the opponent's last position. Until this art lands, the vanish and reappear use the game's existing smoke puff (as Johnny's Rampage does), and the laser is drawn in code.

Shared style for all five: pixel art, the same pixel size as Buddy's sprites, palette of seafoam-green guitar with cyan and hot-pink glitch accents. Solid flat #00FF00 background, clear green gaps between frames, nothing else in the frame.

**Vanish (`hackVanish`, 4 frames, one row).** > Buddy Harley, the base look from the top of this file, in a glitch breakup. Frame 1 whole, standing, guitar in hands. Frame 2 thin horizontal scanline slices cut through him, pink and cyan. Frame 3 mostly broken into small 1 and 0 blocks, a faint silhouette left. Frame 4 gone: only a faint cyan afterimage on the floor.

**Reappear (`hackReappear`, 4 frames, one row).** > The same breakup in reverse. Frame 1 a few 1 and 0 specks gather on the floor. Frame 2 a faint silhouette rebuilt from pixels. Frame 3 almost solid, guitar appearing in his hands. Frame 4 whole, standing stance with a cyan flash at his feet.

**Sky laser column (`skyLaser`, 4 frames, one row, tall).** > A thin vertical laser falling from the top of the frame to the floor line at the bottom. A hot-pink outer glow with a bright white-cyan core, the core flickering in frames 2 and 4. Binary digits drift up inside the beam. Frames are 2× taller than wide (for example 96 × 512 px). Say if the engine needs another size.

**Target reticle (`laserTarget`, 4 frames, one row).** > A flat reticle on the floor, a square of four corner brackets with 1 and 0 digits in the middle, hot-pink with cyan edges. It pulses in size over the four frames. Drawn as a floor ellipse (about 2:1 wide), 256 × 128 px.

**Impact burst (`laserImpact`, 4 frames, one row).** > A small burst where the beam hits the floor: cyan and pink pixel sparks and 1 and 0 chips flying outward, the burst growing and fading over the four frames. 128 × 96 px.

**Watch press (`watchPress`, 4 frames, one row).** > Buddy Harley, the base look from the top of this file, with a round watch on his wrist (black strap, small cyan glow on the face). Frame 1 standing, guitar in both hands. Frame 2 he lifts the watch wrist to chest height, face toward the camera. Frame 3 his thumb presses the side button: a small cyan ring flashes out from the watch and a tiny 1 pops up beside it. Frame 4 the arm drops back to the guitar, the watch face still faintly glowing. The guitar stays in his other hand in every frame. Same scale as the rest: feet on one baseline, figure the same size.

This plays before every beam shot of Satellite Hijack, so he presses the watch once per laser.

Status: Round 3 art delivered (hackVanish, hackReappear, skyLaser, laserTarget, laserImpact, cut to engine strips). watchPress prompt delivered, sheet not yet. The Satellite Hijack code (vanish, reappear, the two laser shots, each after a watch press) is not wired yet.

### Projectile: Rubik's cube (`rubiksThrow` 4 frames, `rubiksCube` 4 frames): delivered (cut, wired as ↓← + X)

The projectile attack. Proposed slot: ↓ ← + X (the back-kick slot, not used by Buddy yet). The cube is a plain gray or white sprite, because the game paints its colours in code as it flies. Keep every sticker neutral.

**Throw strip (`rubiksThrow`, the attack animation).**

> Pixel-art fighting-game character, full body, side view facing right, matching the single full-body Buddy Harley sprite. [base look as above] Row rules as above. Frames 1 to 4 in one row: he throws a Rubik's cube with his right hand, and the guitar stays in his left hand (or on its strap). Frame 1: wind-up, right arm cocked back, cube held at his hip. Frame 2: arm swinging forward, cube still in the hand. Frame 3: release, the cube has just left his fingers in front of him, arm fully extended. Frame 4: follow-through, arm pointing forward, hand open. The cube is plain light gray with dark gray gaps between the cubies and no colour on any face. Feet on one baseline, same scale in all frames. 4 frames.

**Flying cube (`rubiksCube`, the projectile itself).** No character, so the base look is not used.

> Pixel art of a 3x3 Rubik's-style puzzle cube, three-quarter view, tumbling in flight. Solid flat #00FF00 green background. One horizontal row of 4 frames, side by side, with a clear green gap between frames. Each frame is the same cube turned a further 30 degrees on its vertical axis, so it spins across the four frames. Every sticker is plain light gray or white (shading from #E8E8E8 to #B8B8B8), with dark gray (#4A4A4A) plastic gaps between the cubies. No colour anywhere. Thin dark outline, a soft white highlight on the top-left edge. The cube is about 70 px across at this scale (a third of his standing height at 222 px), centred in each frame. No shadow, no text, no border. 4 frames.

### Ice block (`iceCube`, 3 frames): delivered (cut, wired: drawn over a frozen fighter)

The blue result of the Rubik's cube. It traps the opponent inside until Buddy hits them. The window in the middle is green so the figure shows through after the cut. The ice is opaque, so it does not need translucency.

> Pixel-art ice block for a fighting game, side view. A solid rectangular block of ice standing upright on the floor, tall enough to enclose a full-size standing figure: about 250 px tall at this scale (the figure inside is about 222 px) and about 170 px wide, a little taller than the person. The ice is pale cyan (#A8E6F5) with white highlights on the top-left edges, a darker blue (#3A7FB0) bevelled edge, and a few thin white cracks and frost specks. The centre of the block is a clear window with no ice in it, filled with pure #00FF00 green, so the figure shows through once the green is cut. The top and bottom edges are solid ice, and the window fills the middle 60% of the block. Solid flat #00FF00 green background everywhere else. One horizontal row of 3 frames, side by side, with a clear green gap between frames. Frame 1: ice intact. Frame 2: a white frost glint moves across the top-left edge. Frame 3: frame 1 with one more crack. Same size and same baseline in every frame. No figure, no shadow, no text, no border. 3 frames.

The shatter (ice breaking when Buddy hits them) is a separate 4-frame sheet, `iceBreak`, if you want one.

### Light jab combo (`jabCombo`, 6 frames, A button): delivered

A fast two-punch combo: a quick left jab, then a right cross. It replaces the single jab he uses on the A button now. The guitar hangs on its strap for the whole move, so both hands are free to punch. Engine sheet: `jabCombo`, 6 frames, about 280 px per frame.

> [base look as above] [row rules as above] Frames 1 to 6 in one row: a quick two-punch combo. The guitar hangs on its strap across his body the whole time, so both hands are free. Frame 1: ready stance, both fists up at the face, weight low. Frame 2: left jab launching straight out to the right, left arm half extended, right fist still guarding the chin. Frame 3: left jab at full extension, arm locked straight, a small white impact flash at the knuckles. Frame 4: left arm snaps back to guard, hips start to turn, right fist cocked back by the chin. Frame 5: right cross at full extension, past the left guard, hips and shoulder rotated into it, a small white impact flash at the knuckles and a few purple speed lines behind the fist. Frame 6: right arm back to guard, weight settling into the stance. Feet stay on one baseline in every frame (no jumping, no stepping). Standing figure about 222 px tall in every frame. 6 frames.

Wiring later: 6 frames at 3 ticks each. The left jab reads on frames 2 to 3 and the cross on frames 5 to 6, so the hitbox can go on frame 3 and frame 5, one hit per punch.


### Kick combo (`kickCombo`, 6 frames, X button): delivered

A fast two-kick combo: a left high kick, then a right high kick, both aimed at head height. It is the X-button version of the jab combo, so it reads with the same intent and timing. The guitar hangs on its strap across his body the whole time, so both legs are free.

> [base look as above] [row rules as above] Frames 1 to 6 in one row: a quick two-kick combo. The guitar hangs on its strap across his body the whole time. Frame 1: ready stance, hands up at the chin, weight on the back foot. Frame 2: left leg snapping up, knee bent, foot rising toward head height, body leaning back a little. Frame 3: left high kick at full extension, the shoe level with his head, a small white impact spark at the shoe. Frame 4: left foot back down, hips turning, right knee coming up and chambered. Frame 5: right high kick at full extension, the right shoe level with his head, a white impact spark at the shoe and two purple speed lines behind the leg. Frame 6: recovers to the ready stance, right foot coming down. Same scale as the jab sheet: the figure about 224 px tall in a row of 232 px, feet on one line, nothing cut off at the edges.

Wiring later: 6 frames at 3 ticks each. The left kick reads on frames 2 to 3 and the right on frames 4 to 5, so the hitbox goes on frame 3 and frame 5, one hit per kick. Both kicks are high, so they can catch an opponent in the air, and the air-catch juggle rule (see HANDOFF) applies to the first kick.

## Ending: jukebox (`buddyEnding`, looping GIF): requested

Buddy's victory ending, shown on the ending screen. It is not an in-game sheet, so the green-screen row rules do not apply, and the in-game sprites are unchanged. The look is Johnny's cartoon style (bold ink outlines, flat two-tone cel shading, saturated colour), with Buddy drawn a bit chubbier than his in-game sprite. The design comes from Buddy's game sprite, not from any photo.

> Bold comic-book cartoon illustration in the Johnny sprite style: thick black ink outlines, flat two-tone cel shading, saturated colours, exaggerated cartoon proportions. Wide 16:9 frame, about 640 × 360 px. Scene: a rainy night in a 1950s diner. Big windows show rain and a city bridge lit up across dark water. Red vinyl booths, chrome-legged stools along a counter, pendant lights overhead, a napkin dispenser and a red ketchup bottle on the counter. A jukebox in the corner glows amber and pink. Buddy Harley, the game's fighter, drawn a bit chubbier than his in-game sprite: round soft belly, broad shoulders, round cheeks. Short messy brown hair, black rectangular glasses, short brown beard. Long open brown trench coat over a white t-shirt with black "ANCESTORS" lettering and a small cartoon figure under it. Dark ripped jeans, black-and-white checkered sneakers. A seafoam-green hollow-body guitar on a strap across his back. Background regulars at the counter and the waitress are simple silhouettes with no detailed faces. Animation, about 4 seconds at 12 frames per second, looping: frame 1 he pushes through the glass door with rain on his coat; frame 2 he shakes off the rain and leans the guitar against the booth; frame 3 he crosses to the jukebox and drops a coin in, the glow flaring; frame 4 he presses the selection, the jukebox lights pulse; frame 5 the room goes quiet, the waitress stops wiping the counter, the regulars turn toward the music; frame 6 he sits down in the booth with a small smile, the lights dim, the rain still falling outside. No captions, no speech bubbles, no border.

Status: prompt only. The ending crawl in `victoryStories.js` is not written yet.
