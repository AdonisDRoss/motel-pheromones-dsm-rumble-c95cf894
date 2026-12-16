# Trent: sprite prompts

Trent, "The Low End Legend". Groove fighter and bassist (The Slow Retreat faction). Mid class. Weapon: red Precision-style bass. Card: `rumble/src/assets/cards/trent-card.jpg`.

## Read first

- **Sources.** `refs/trent-full-body-pixel.png` is the look and overrides the card. `refs/sprite-sheet-template.png` is a reference only: the moves and their order come from it, but buttons, frame counts and timing follow our game.
- **Buttons.** Ours: A = light, B = heavy, X = kick, the grab button for grabs, and Q for the ultimate with a full meter. The template's P and K are A and X here. Specials are a direction plus A, B or X, as on the other fighters.
- **Ultimate.** Bassline Dominance is Q with a full meter, like everyone's. The template's motion input is not used.
- **Frame counts and timing.** Where the template differs from our sheets, our count wins: jump 3 (not 2), taunt 4, victory 4, kick 4. `dur` is game ticks per frame, as in the Phil and J.E.D. sheets. `loop` says whether the strip repeats.
- **Frame size.** One 232 px row per animation with a standing figure about 222 px, as J.E.D.'s and Buddy's.
- **Tagline.** "The Low End Legend" is Trent's. J.E.D.'s header now reads "The Punk Rock Legend", but his card art still prints the old line.
- **New moves.** Marked **new**. The template had no block, run, jump start or land, air light, air kick, crouch heavy or crouch kick, grab, carry or throws. I picked these, so check them when the art comes back.
- **Motions to check.** Bassline Pulse (↓ ↓ →), Slide Groove (a hold) and Rhythm Breaker are longer or repeated-direction motions. The motion reader has to accept them; check at wiring.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the Trent full-body reference sprite. Trent: a bassist with shoulder-length brown hair under a black baseball cap with a white skull-and-wings logo on the front. Light stubble and a steady, serious stare. A dark denim jacket, open, with metal snaps and chest pockets, over a black hooded top. A silver dog-tag pendant on a chain at the neck. Black jeans. Black high-top sneakers with white soles and white laces. Tan skin. A red Precision-style bass with a black pickguard on a black strap across the chest, the same bass in every frame. Palette: black, denim navy, brown hair, tan skin, red bass, silver, white, and electric blue for the bass effects. Effects in electric blue (bass waves, groove lines and pulses), white (impact sparks) and grey (dust).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The cap, jacket, hooded top and bass look identical in every frame. The bass is on its strap or in his hands in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Standing and movement

### Idle (`idle`, 4 frames, dur 10, loop)

> Frames 1 to 4 in one row: a loose, steady stance, weight on one leg. The bass held low across his body in both hands, the neck pointing forward to the right. A slight bob: the plucking hand stays at the strings, and only the body bobs. 4 frames that loop cleanly.

### Walk (`walk`, 6 frames, dur 6, loop)

> Frames 1 to 6 in one row: one full walking cycle, an easy groove. The bass hangs on its strap across his chest, arms swinging loosely, feet on one baseline. 6 frames that loop cleanly.

### Run (`run`, 4 frames, dur 4, loop) **new**

> Frames 1 to 4 in one row: a run, body leaning forward, the bass bouncing hard on its strap, arms pumping. Feet on one baseline except during the strides. 4 frames that loop cleanly.

### Block (`block`, 2 frames, dur 8, loop) **new**

> Frames 1 to 2 in one row: a guard. The bass held across the chest in both hands, forearms up, the body set. Frame 2 the same guard with a small shake of the shoulders. 2 frames that loop cleanly.

### Jump start (`jumpStart`, 2 frames, dur 6, no loop) **new**

> Frames 1 to 2 in one row: frame 1 the crouch before a jump, knees bent, the bass held up by the neck. Frame 2 rising, feet just off the floor, knees coming up, the bass swung back on its strap. Frame 2 sits higher than frame 1.

### Jump (`jumpAir`, 3 frames, dur 7, loop)

> Frames 1 to 3 in one row: frame 1 rising, knees tucked, the bass held up by the neck. Frame 2 at the top of the jump, the bass swung behind him on its strap. Frame 3 coming down, legs reaching for the floor. Feet off the ground in all three frames.

### Jump land (`jumpLand`, 1 frame, dur 4) **new**

> One frame: landing, knees bent, one hand down to the floor, the bass on its strap.

### Dash (`dash`, 6 frames, dur 4)

> Frames 1 to 6 in one row: a forward dash. Body leaning into it, legs pumping, the bass bouncing on its strap, a few grey motion lines behind his heels. Feet on one baseline except during the dash strides.

### Back dash (`backDash`, 6 frames, dur 4)

> Frames 1 to 6 in one row: a backward hop-dash. Body leaning away, the bass swung out in front on its strap, a few grey motion lines behind his heels as he goes back. Feet on one baseline except during the strides.

### Hurt (`hitLight`, 2 frames, dur 6)

> Frames 1 to 2 in one row: frame 1 head snapping back, the cap knocked crooked, the bass pulled back on its strap. Frame 2 recovering, one hand to the chest, the bass swinging back to the front.

### Knockback (`hitHeavy`, 4 frames, dur 4) — not on the template, kept from the first draft

> Frames 1 to 4 in one row: a heavy knockback. Frame 1 staggering, body leaning back. Frame 2 the feet leaving the floor, the bass flying up on its strap. Frame 3 falling flat, the body in the air. Frame 4 sitting up, one hand on the floor. The feet share one floor line in every frame.

### Knockdown (`knockdown`, 2 frames, dur 6) — not on the template, kept from the first draft

> Frames 1 to 2 in one row: frame 1 the body falling back, feet in the air, the bass swinging out on its strap. Frame 2 lying flat on the floor.

### Down (`down`, 1 frame, held) — not on the template, kept from the first draft

> One frame: lying on his back, flat, the bass on his chest.

### Get up (`getUp`, 4 frames, dur 4) — not on the template, kept from the first draft

> Frames 1 to 4 in one row: getting up from the floor. Frame 1 lying on his back. Frame 2 sitting up, one arm pushing. Frame 3 kneeling, the bass held in one hand. Frame 4 standing, the bass back on its strap.

### Turn around (`turn`, 4 frames, dur 6, loop)

> Frames 1 to 4 in one row: turning from facing right to facing left. Feet pivot in place, the bass swings across the body on its strap, the figure stays the same scale in every frame.

### Tag in (`tagIn`, 2 frames, dur 6)

> Frames 1 to 2 in one row: tagging in. Frame 1 running in from the side, the bass on its strap bouncing. Frame 2 planting both feet, the bass swung into the ready pose.

### Tag out (`tagOut`, 2 frames, dur 6, loop)

> Frames 1 to 2 in one row: tagging out. Frame 1 the bass lifted, turning away. Frame 2 jogging off to the side, the bass on its strap. Loops while the tag runs.

### Taunt (`taunt`, 4 frames, dur 8, loop)

> Frames 1 to 4 in one row: a cool, relaxed taunt with the bass. Frame 1 a head nod. Frame 2 the bass lifted to the chest in one hand. Frame 3 chin up, a small bob. Frame 4 back to the nod. 4 frames that loop cleanly.

*Check:* the template's taunt row is small. Match its pose when the frames come back.

### Headbanger taunt (`tauntB`, 3 frames, dur 8, loop)

> Frames 1 to 3 in one row: headbanging with the bass. Frame 1 head up, hair forward. Frame 2 head down, hair flying, the bass rocking on its strap. Frame 3 head up again, hair back. Feet on one baseline.

### Victory (`victory`, 4 frames, dur 8, no loop)

> Frames 1 to 4 in one row: a victory. Frame 1 the bass held up by the neck. Frame 2 the bass raised overhead in both hands. Frame 3 a grin, the bass swung back onto its strap, arms out. Frame 4 the bass held up in one hand, chin up.

## Crouch

### Crouch enter (`crouchEnter`, 2 frames, dur 4)

> Frames 1 to 2 in one row: frame 1 knees bending and hips dropping, one hand on the bass neck. Frame 2 the low crouch reached, both knees bent, the bass held across the thighs.

*Check:* the head sits about 60 to 65 percent of his standing height, as in the J.E.D. prompts.

### Crouch idle (`crouchIdle`, 2 frames, dur 12, loop)

> Frames 1 to 2 in one row: the low crouch held with a slight breathing bob, hips at knee height, bass across the knees. The head stays at the same low height in both frames. 2 frames that loop cleanly.

### Crouch exit (`crouchExit`, 2 frames, dur 4)

> Frames 1 to 2 in one row: frame 1 pushing up out of the crouch, hips rising to a half squat. Frame 2 standing again, the bass swinging back to the chest.

### Crouch light, crouch + A (`crouchLight`, 3 frames, dur 4)

> Frames 1 to 3 in one row: frame 1 the low crouch, bass held across the thighs. Frame 2 a low bass swing forward. Frame 3 the swing at full extension, low to the floor, a small white impact spark at the bass body. The head stays low in every frame.

### Crouch heavy, crouch + B (`crouchHeavy`, 3 frames, dur 5) **new**

> Frames 1 to 3 in one row: a rising bass swing from the crouch. Frame 1 the low crouch, bass held low. Frame 2 the bass swinging up past the hip, the body starting to rise. Frame 3 at full extension, the bass at chin height, a white spark at the bass body.

### Crouch kick, crouch + X (`crouchKick`, 3 frames, dur 4) **new**

> Frames 1 to 3 in one row: a low crouch kick. Frame 1 the low crouch. Frame 2 the leg kicking out low and flat, the bass held across the body. Frame 3 the kick at full extension, a grey dust puff at the foot. The head stays low in every frame.

## Standing attacks

### Light, A (`lightAttack`, 3 frames, dur 4)

> Frames 1 to 3 in one row: a quick bass strike. Frame 1 ready, the bass held up by the neck. Frame 2 the bass swung out in a short strike. Frame 3 at full extension with a small white impact spark at the bass body.

### Medium, A then A (`mediumAttack`, 3 frames, dur 5)

> Frames 1 to 3 in one row: a wider bass swing, the second hit of the light chain. Frame 1 wind-up, bass drawn back. Frame 2 the bass arcing across. Frame 3 at full extension with a white impact spark at the bass body.

*Design:* the template's medium is the second press of A, the way Phil's jab chains into his uppercut. Confirm.

### Heavy, B (`heavyAttack`, 3 frames, dur 5)

> Frames 1 to 3 in one row: an overhead bass chop. Frame 1 bass raised over the shoulder. Frame 2 the bass coming down. Frame 3 at impact with a small white spark and a puff of dust at the floor.

### Kick, X (`kick`, 4 frames, dur 4)

> Frames 1 to 4 in one row: a low bass sweep, the template's low sweep. Frame 1 ready, the bass held across the body. Frame 2 the leg swinging low and flat across the floor, the bass swinging with it. Frame 3 at full extension, the foot at ankle height, a grey dust puff at the floor. Frame 4 recovering to a stance.

## Air attacks and jump-ins

### Air light, air A (`jumpLight`, 3 frames, dur 3, loop) **new**

> Frames 1 to 3 in one row: an air strum. Frame 1 the bass strummed high in the air, arm forward. Frame 2 the strum low, arm back. Frame 3 high again, a few small grey motion lines. Feet off the floor in every frame.

### Air heavy, air B (`jumpAttack`, 3 frames, dur 5) — not on the template, kept from the first draft

> Frames 1 to 3 in one row: an airborne bass swing. Frame 1 leaping with the bass raised. Frame 2 swinging it down mid-air. Frame 3 landing as the swing hits, a small white spark at the bass.

### Air kick, air X (`jumpKick`, 3 frames, dur 4) **new**

> Frames 1 to 3 in one row: an air kick. Frame 1 leaping, one leg tucked. Frame 2 the leg kicking out flat, the bass swung behind on its strap. Frame 3 the kick at full extension, a small white spark at the foot. Feet off the floor in all three frames.

### Jump-ins, up + A / B / X

No new sheets. Up + A uses `jumpLight`, up + B uses `jumpAttack`, and up + X uses `jumpKick`, the same as J.E.D.'s jump-ins reuse his air art. Make new art only if the reuse reads wrong.

## Grab and throws

### Grab (`grab`, 4 frames, dur 6, no loop) **new**

> Frames 1 to 4 in one row: a grab. Frame 1 reaching forward with both arms. Frame 2 the hands closing on the foe's body (the foe is drawn by the engine, not in this row). Frame 3 pulling in, the bass on his back. Frame 4 holding, arms locked round the middle.

### Carry (`carry`, 4 frames, dur 6, loop) **new**

> Frames 1 to 4 in one row: carrying the foe held high at chest height. A walking cycle, arms locked under the foe, the bass on its strap across his back. 4 frames that loop cleanly.

### Forward throw, carry + B (`slamForward`, 3 frames, dur 4) **new**

> Frames 1 to 3 in one row: a forward throw. Frame 1 hoisting the foe overhead. Frame 2 the foe held high, the bass swinging out. Frame 3 driving down in front of him.

### Back throw, carry + X (`slamBack`, 4 frames, dur 6) **new**

> Frames 1 to 4 in one row: a back throw. Frame 1 bent low, the foe across the shoulders. Frame 2 leaning back and arching, arms up. Frame 3 the throw, the body arched back. Frame 4 upright, arms down.

## Specials

Each special uses the template's art. Slide Groove and Bass Pop Shot reuse the grid rows below. The other three have their own sheets.

### Bassline Pulse, ↓ ↓ → + A (`bassPulse`, 2 frames, dur 4, loop)

> Frames 1 to 2 in one row: a bass pulse. Frame 1 Trent strikes the low string with a hard pluck, the bass held in front of him. Frame 2 the bass pulled back after the pluck, blue sonic rings leaving the bass forward. The rings are part of the row.

*Wiring:* the template says it "travels forward", so it is a projectile, not a melee hit.

### Groove Pull, ↓ ↙ ← + X (`groovePull`, 2 frames, dur 4, loop)

> Frames 1 to 2 in one row: a groove pull. Frame 1 Trent plucks the bass toward his body, the hand pulling back. Frame 2 the hand held back, a blue wave line stretching out toward the opponent. The wave is part of the row.

*Wiring:* it pulls the opponent slightly toward him, so it needs a pull on hit, not just damage.

### Slide Groove, → ↘ ↓ ↙ ← + A, hold (`bassSlide`, 4 frames, dur 4)

> Frames 1 to 4 in one row: a low bass slide. Frame 1 the bass swung down across the body, knees bending. Frame 2 sliding low along the floor, body flat, bass held out in front. Frame 3 the slide at full stretch, a grey dust streak behind the heels and a blue groove line trailing from the bass. Frame 4 standing back up. Feet on the floor line in frames 1 and 4.

### Bass Pop Shot, ↓ ↘ → + X (`bassPop`, 3 frames, dur 4)

> Frames 1 to 3 in one row: a bass pop. Frame 1 the thumb pulling the string back, bass held out in front. Frame 2 the pluck, a white impact spark at the bass body and a blue shockwave starting from it. Frame 3 the bass lifted back, the blue shockwave spreading to the right. The shockwave is part of the row.

### Rhythm Breaker, ↓ ↓ → ↘ ↓ ↙ ← + X (`rhythmBreaker`, 4 frames, dur 4)

> Frames 1 to 4 in one row: a flurry of fast bass strikes and pops. Frame 1 a strike, the bass swung across. Frame 2 a pop, a small blue burst at the bass. Frame 3 a second strike, the bass low. Frame 4 a heavy hit, the bass swung through with a blue burst. Feet planted in every frame.

*Wiring:* multi-hits, ending in a heavy hit that launches.

### Bassline Dominance, ultimate, Q with a full meter (`bassDominance`, frames and timing to set)

> A relentless bass solo: Trent rocks with the bass, sonic waves pushing out from the bass and the opponent pushed back. Posters and debris fly around the opponent. Frame count and timing to set when the ultimate is built (J.E.D.'s Southern Draw is 10 frames).

*Wiring:* Q with a full meter, like every fighter. The motion input is not used.

## Rushes and spins (Trent)

Prepend the base look and the row rules to each prompt. Inputs: Bass Rush is →→ + A. Spinning Bass Swing is →→ + X. Both need the row to hold the full move.

- **Bass Rush** (`trentBassRush`, 4 frames, dur 3, no loop): Trent drives in low and swings the bass through the foe. Frame 1: crouched start, bass held across the body, back foot pushing off. Frame 2: low sprint, bass swung back behind him. Frame 3: strike, bass swung forward through the target, a blue spark at the bass. Frame 4: recovery, bass pulled back to the hip.

  > One horizontal row of 4 frames. Trent side view facing right, bass held on its strap. Frame 1: crouched start, bass across the body, back foot pushing off. Frame 2: low sprint, bass swung back. Frame 3: strike, bass swung forward with a blue spark at its tip. Frame 4: recovery, bass pulled back to the hip. Feet on the floor line in every frame except the sprint.

- **Spinning Bass Swing** (`trentBassSpin`, 6 frames, dur 3, no loop): Trent spins once with the bass swung around, then lands. Frame 1: wind-up, bass raised behind his head. Frame 2: turn starts, the bass sweeping out. Frame 3: half turn, Trent seen from the side in profile, the bass in a blue arc. Frame 4: three-quarter turn, the bass low and out. Frame 5: landing, knees bent, the bass swung through. Frame 6: standing back up with the bass at the hip.

  > One horizontal row of 6 frames. Trent turning through a full spin with his red bass swung around him, a blue motion arc behind the bass. Frame 1: wind-up, bass raised behind his head, facing right. Frame 2: turn starts, bass sweeping out. Frame 3: half turn in profile, bass in a blue arc. Frame 4: three-quarter turn, bass low and out. Frame 5: landing, knees bent, bass swung through. Frame 6: standing, bass at the hip. Feet on one baseline in every frame except the landing.

## Later, from the template (not built)

- **Groove system.** +10% groove gain from landing 3+ hit strings. +8% from zoning or space control. Trent's groove never decays while he moves forward.
- **Combo blow with Sam or Phil.** Rhythm Starter, then Groove Pull, then Heavy Finisher.
- **Faction Fury (no rush required).** Trent, Sam, J.E.D. and Phil, shown as a team finisher. Needs a team plan.
- **Sam.** His own file after Trent's sheets are in. His drums overlap Stan Lee's drum moves, so his moveset needs its own plan.

## Ending: the rehearsal room (victory clip, `trentEnding`, 9 s, silent)

Trent's victory ending, shown on the ending screen after his crawl. It is not an in-game sheet, so the green-screen row rules do not apply, and the in-game sprites are unchanged.

**Reference:** attach `refs/trent-full-body-pixel.png` to every shot. Trent must look exactly like it: shoulder-length brown hair under a black baseball cap with a white skull-and-wings logo, light stubble and a steady stare, dark denim jacket with metal snaps over a black hooded top, silver dog-tag pendant, red bass. Use the base look at the top of this file for the wording. **Style: the game's pixel art, not the cartoon ending clips.** The Buddy and J.E.D. endings are ink-outline cartoons, so do not match them. Attach the game's own art as the style reference: `rumble/src/assets/sprites/trent/idle.webp` (the in-game sprite, for the character's colours and pixel size) and, for Tavern shots, `rumble/src/assets/stages/boggs-bg.webp` (the room). Render at the game's pixel size: crisp square pixels, a limited palette like the sprites, no smooth gradients, no outlines drawn in ink, no soft blur. Generate at a low resolution (about 320 × 180) and scale up with nearest-neighbour to 1280 × 720 so the pixels stay square.

Format: 16:9, 1280 × 720 (pixel-art style, see above), 10 fps, about 9 seconds in three shots of 3 seconds each, no speech, no subtitles, no text in the frame except the whiteboard plan (keep it as unreadable scrawl). No real people, no logos, no photos.

> **Shot 1 (0 to 3 s), the Slow Retreat plan:** A rehearsal room with a table, amps, and a whiteboard covered in set-list scrawl. Four bandmates sit around the table with coffee. Trent stands at the board, one hand on a marker, pointing at the plan. [Attach the reference.]

> **Shot 2 (3 to 6 s), the bass:** Close on Trent setting the red bass back on its stand, then checking the strings one at a time, twice. The dog-tag pendant swings as he leans in. Cool, steady light from one window. [Attach the reference.]

> **Shot 3 (6 to 9 s), the door:** Trent walks to the door, flicks off the light, and pulls the door shut behind him. Through the glass the street is dark and quiet, with one streetlight. [Attach the reference.]

Status: prompt only. The crawl text is in `victoryStories.js` (Trent). Wire the clip to the ending scene code in `victoryScenes.js` once the clip exists.
