# Trent: sprite prompts

Trent, "The Low End Legend". Groove fighter and bassist (The Slow Retreat faction). Mid class. Weapon: red Precision-style bass. Card: `rumble/src/assets/cards/trent-card.jpg`.

## Read first: where the sources disagree

- **Sources.** Two refs in `refs/`: `trent-full-body-pixel.png` is the look and overrides the card. `sprite-sheet-template.png` gives the rows, frame counts, moves and inputs; these prompts follow it. The card gives the tagline and the stats.
- **Look.** The reference differs from the card: a black baseball cap with a skull-and-wings logo (the card shows a beanie), a dark denim jacket, and a red Precision-style bass with a black pickguard. Like Buddy's reference, it faces the viewer. The rows ask for side view facing right, as Buddy's rows do.
- **Tagline.** "The Low End Legend" is Trent's. The template and his card both use it. J.E.D.'s tagline is changing to "The Punk Rock Legend": his prompt header is updated, but his card art still prints the old line.
- **Frame size.** The template says 128 × 128 px per frame with a bottom-centre anchor. The pipeline uses one 232 px row per animation with a standing figure about 222 px, as J.E.D.'s and Buddy's do. These prompts follow the pipeline. Say if you want 128 px frames.
- **Buttons.** The template labels the attacks P and K. The game uses A, B and X. Map them when wired. J.E.D.'s notes also use P and K.
- **Inputs.** Read from the template image. Check Slide Groove and Rhythm Breaker before wiring, because the arrow runs were hard to read.
- **Ultimate.** The template gives a motion input. The game fires ultimates on Q with a full meter, so no input is written into the art.
- **Not on the template.** Air attack, knockback, get up, down and knockdown. They are kept from the first draft; confirm them.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the Trent full-body reference sprite. Trent: a bassist with shoulder-length brown hair under a black baseball cap with a white skull-and-wings logo on the front. Light stubble and a steady, serious stare. A dark denim jacket, open, with metal snaps and chest pockets, over a black hooded top. A silver dog-tag pendant on a chain at the neck. Black jeans. Black high-top sneakers with white soles and white laces. Tan skin. A red Precision-style bass with a black pickguard on a black strap across the chest, the same bass in every frame. Palette: black, denim navy, brown hair, tan skin, red bass, silver, white, and electric blue for the bass effects. Effects in electric blue (bass waves, groove lines and pulses), white (impact sparks) and grey (dust).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The cap, jacket, hooded top and bass look identical in every frame. The bass is on its strap or in his hands in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Grid rows (template rows 01 to 21)

Standing figure about 222 px tall in a 232 px row. Each section gives the template row, the engine sheet name (proposed, set at wiring) and the frame count, then the prompt to send after the base look and row rules.

### 01 Idle (`idle`, 4 frames)

> Frames 1 to 4 in one row: a loose, steady stance, weight on one leg. The bass held low across his body in both hands, the neck pointing forward to the right. A slight bob: the plucking hand stays at the strings, and only the body bobs. 4 frames that loop cleanly.

### 02 Walk (`walk`, 6 frames)

> Frames 1 to 6 in one row: one full walking cycle, an easy groove. The bass hangs on its strap across his chest, arms swinging loosely, feet on one baseline. 6 frames that loop cleanly.

### 03 Jump (`jumpAir`, 2 frames)

> Frames 1 to 2 in one row: frame 1 rising from a crouch, knees bent, the bass held up by the neck. Frame 2 airborne, knees tucked, the bass swung behind him on its strap. Feet off the ground in frame 2.

### 04 Hurt (`hitLight`, 2 frames)

> Frames 1 to 2 in one row: frame 1 head snapping back, the cap knocked crooked, the bass pulled back on its strap. Frame 2 recovering, one hand to the chest, the bass swinging back to the front.

### 05 Crouch enter (`crouchEnter`, 2 frames)

> Frames 1 to 2 in one row: frame 1 knees bending and hips dropping, one hand on the bass neck. Frame 2 the low crouch reached, both knees bent, the bass held across the thighs.

*Check:* the head sits about 60 to 65 percent of his standing height, as in the J.E.D. prompts.

### 06 Crouch idle (`crouchIdle`, 2 frames)

> Frames 1 to 2 in one row: the low crouch held with a slight breathing bob, hips at knee height, bass across the knees. The head stays at the same low height in both frames. 2 frames that loop cleanly.

### 07 Crouch exit (`crouchExit`, 2 frames)

> Frames 1 to 2 in one row: frame 1 pushing up out of the crouch, hips rising to a half squat. Frame 2 standing again, the bass swinging back to the chest.

### 08 Crouch attack (`crouchLight`, 3 frames)

> Frames 1 to 3 in one row: frame 1 the low crouch, bass held across the thighs. Frame 2 a low bass swing forward. Frame 3 the swing at full extension, low to the floor, a small white impact spark at the bass body. The head stays low in every frame.

### 09 Dash (`dash`, 6 frames)

> Frames 1 to 6 in one row: a forward dash. Body leaning into it, legs pumping, the bass bouncing on its strap, a few grey motion lines behind his heels. Feet on one baseline except during the dash strides.

### 10 Back dash (`backDash`, 6 frames)

> Frames 1 to 6 in one row: a backward hop-dash. Body leaning away, the bass swung out in front on its strap, a few grey motion lines behind his heels as he goes back. Feet on one baseline except during the strides.

### 11 Light attack (`lightAttack`, 3 frames)

> Frames 1 to 3 in one row: a quick bass strike. Frame 1 ready, the bass held up by the neck. Frame 2 the bass swung out in a short strike. Frame 3 at full extension with a small white impact spark at the bass body.

### 12 Medium attack (`lightAttack2`, 3 frames)

> Frames 1 to 3 in one row: a wider bass swing. Frame 1 wind-up, bass drawn back. Frame 2 the bass arcing across. Frame 3 at full extension with a white impact spark at the bass body.

### 13 Heavy attack (`heavyAttack`, 3 frames)

> Frames 1 to 3 in one row: an overhead bass chop. Frame 1 bass raised over the shoulder. Frame 2 the bass coming down. Frame 3 at impact with a small white spark and a puff of dust at the floor.

### 14 Bass slide (`bassSlide`, 4 frames) — the Slide Groove sheet

> Frames 1 to 4 in one row: a low bass slide. Frame 1 the bass swung down across the body, knees bending. Frame 2 sliding low along the floor, body flat, bass held out in front. Frame 3 the slide at full stretch, a grey dust streak behind the heels and a blue groove line trailing from the bass. Frame 4 standing back up. Feet on the floor line in frames 1 and 4.

### 15 Headbanger (`headbanger`, 3 frames)

> Frames 1 to 3 in one row: headbanging with the bass. Frame 1 head up, hair forward. Frame 2 head down, hair flying, the bass rocking on its strap. Frame 3 head up again, hair back. Feet on one baseline.

### 16 Low sweep (`lowSweep`, 3 frames)

> Frames 1 to 3 in one row: a low sweep. Frame 1 crouched, the bass held low across the thighs. Frame 2 the bass and one leg swept low across the floor at ankle height. Frame 3 recovering, a small grey dust puff at the floor.

### 17 Bass pop (`bassPop`, 3 frames) — the Bass Pop Shot sheet

> Frames 1 to 3 in one row: a bass pop. Frame 1 the thumb pulling the string back, bass held out in front. Frame 2 the pluck, a white impact spark at the bass body and a blue shockwave starting from it. Frame 3 the bass lifted back, the blue shockwave spreading to the right. The shockwave is part of the row, as the template shows.

### 18 Tag in (`tagIn`, 2 frames)

> Frames 1 to 2 in one row: tagging in. Frame 1 running in from the side, the bass on its strap bouncing. Frame 2 planting both feet, the bass swung into the ready pose.

### 19 Tag out (`tagOut`, 2 frames)

> Frames 1 to 2 in one row: tagging out. Frame 1 the bass lifted, turning away. Frame 2 jogging off to the side, the bass on its strap.

### 20 Taunt (`taunt`, 3 frames)

> Frames 1 to 3 in one row: a cool, relaxed taunt with the bass. Frame 1 a head nod. Frame 2 the bass lifted to the chest in one hand. Frame 3 chin up, a small bob. 3 frames that loop cleanly.

*Check:* the template's taunt row is small. Match its pose against row 20 when the frames come back.

### 21 Victory (`victory`, 3 frames)

> Frames 1 to 3 in one row: a victory. Frame 1 the bass held up by the neck. Frame 2 the bass raised overhead in both hands. Frame 3 a grin, the bass swung back onto its strap, arms out.

### Turn around (`turn`, 4 frames) — extra panel on the template

> Frames 1 to 4 in one row: turning from facing right to facing left. Feet pivot in place, the bass swings across the body on its strap, the figure stays the same scale in every frame.

## Specials and ultimate (the template's Special Moves panel)

Each special has a strip on the template. Slide Groove and Bass Pop Shot use grid rows 14 and 17 above. The other three have no grid row, so their own frames are the sheets below.

### Bassline Pulse (`bassPulse`, 2 frames, ↓ ↓ → + P)

> Frames 1 to 2 in one row: a bass pulse. Frame 1 Trent strikes the low string with a hard pluck, the bass held in front of him. Frame 2 the bass pulled back after the pluck, blue sonic rings leaving the bass forward. The rings are part of the row.

*Wiring:* the template says the pulse "travels forward", so it is likely a projectile, not a melee hit. Confirm when wired.

### Groove Pull (`groovePull`, 2 frames, ↓ ↙ ← + K)

> Frames 1 to 2 in one row: a groove pull. Frame 1 Trent plucks the bass toward his body, the hand pulling back. Frame 2 the hand held back, a blue wave line stretching out toward the opponent. The wave is part of the row.

*Wiring:* the template says it pulls the opponent slightly toward him, so it needs a pull on hit, not just damage.

### Rhythm Breaker (`rhythmBreaker`, 4 frames, ↓ ↓ → ↘ ↓ ↙ ← + K)

> Frames 1 to 4 in one row: a flurry of fast bass strikes and pops. Frame 1 a strike, the bass swung across. Frame 2 a pop, a small blue burst at the bass. Frame 3 a second strike, the bass low. Frame 4 a heavy hit, the bass swung through with a blue burst. Feet planted in every frame.

*Wiring:* the template says multi-hits, ending in a heavy hit that launches.

### Bassline Dominance, ultimate (`bassDominance`, frames not on the template, ← ↙ ↘ ↓ → → ← → + P + K)

> A relentless bass solo: Trent rocks with the bass, sonic waves pushing out from the bass and the opponent pushed back. Posters and debris fly around the opponent. Frame count to set when the ultimate is built.

*Wiring:* the game fires ultimates on Q with a full meter. The motion input stays on the template only.

## Not on the template (kept from the first draft; confirm)

### Air attack (`jumpAttack`, 3 frames)

> Frames 1 to 3 in one row: an airborne bass swing. Frame 1 leaping with the bass raised. Frame 2 swinging it down mid-air. Frame 3 landing as the swing hits, a small white spark at the bass.

### Knockback (`hitHeavy`, 4 frames)

> Frames 1 to 4 in one row: a heavy knockback. Frame 1 staggering, body leaning back. Frame 2 the feet leaving the floor, the bass flying up on its strap. Frame 3 falling flat, the body in the air. Frame 4 sitting up, one hand on the floor. The feet share one floor line in every frame.

### Get up (`getUp`, 4 frames)

> Frames 1 to 4 in one row: getting up from the floor. Frame 1 lying on his back. Frame 2 sitting up, one arm pushing. Frame 3 kneeling, the bass held in one hand. Frame 4 standing, the bass back on its strap.

### Down (`down`, 2 frames)

> Frames 1 to 2 in one row: frame 1 falling back, one arm out. Frame 2 lying on his back, flat, the bass on his chest. Hold on the last frame.

### Knockdown (`knockdown`, 2 frames)

> Frames 1 to 2 in one row: frame 1 the body falling back, feet in the air, the bass swinging out on its strap. Frame 2 lying flat on the floor.

## Later, from the template (not built)

- **Groove system.** +10% groove gain from landing 3+ hit strings. +8% from zoning or space control. Trent's groove never decays while he moves forward.
- **Combo blow with Sam or Phil.** Rhythm Starter, then Groove Pull, then Heavy Finisher.
- **Faction Fury (no rush required).** Trent, Sam, J.E.D. and Phil, shown as a team finisher. Needs a team plan.
- **Jump-ins, the bass smash, and the carry, grab and slam sheets.** Not on the template. Decide later.
- **Sam.** His own file after Trent's sheets are in. His drums overlap Stan Lee's drum moves, so his moveset needs its own plan.
