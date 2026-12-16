# Sam: sprite prompts

Sam, a scene veteran and an experienced drummer. Cool and funny, unbothered, the one who has seen every show in town. Faction: The Slow Retreat. Class: heavy. Weapon: a pair of wooden drumsticks. Reference: `refs/sam-full-body.png`.

## Read first

- **Sources.** `refs/sam-full-body.png` is the look. It overrides the card.
- **Buttons.** Ours: A = light, B = heavy, X = kick, the grab button for grabs, and Q for the ultimate with a full meter. Specials are a direction plus A, B or X, as on the other fighters. Keep the motions to the standard ones (↓→, ↓←, →→) so they register.
- **Frame size.** One 232 px row per animation with a standing figure about 222 px, as Trent's and J.E.D.'s.
- **Heavy class.** Sam's frames are heavier and slower to recover. Give the heavy attacks more frames of recovery, not more reach.
- **Decisions.** Items marked **(to decide)** need an answer before their art is made. Stan Lee's drum moves are his own, so Sam's drum moves should differ from them.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the Sam full-body reference sprite. Sam: a stocky, muscular man with a short salt-and-pepper beard and black square-framed glasses, wearing a black backwards snapback cap. A black sleeveless shirt with "THE SLOW" printed in white across the chest. A silver chain necklace with a ring pendant. Heavily tattooed arms in blue-grey and orange ink. Olive green cargo shorts with a tiger-stripe pattern, a silver wallet chain hanging from one pocket, frayed jagged hems. A skull tattoo on the left knee. Black and white high-top sneakers with laces. A pair of wooden drumsticks, in one hand or tucked in his back pocket, the same in every frame. Palette: black, olive green, tan skin, blue-grey and orange tattoo ink, silver, white. Effects in white (impact sparks), grey (dust) and orange (drum hit flashes).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The cap, glasses, shirt, shorts and tattoos look identical in every frame. The drumsticks are in his hand or pocket in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Standing and movement

- **Idle** (`idle`, 4 frames, dur 10, loop): arms loosely crossed, weight shifting, a slow nod to a beat only he can hear.
- **Walk** (`walk`, 6 frames, dur 6, loop): an easy, heavy stride, drumsticks swinging a little.
- **Run** (`run`, 4 frames, dur 5, loop): a lumbering jog, shoulders down.
- **Block** (`block`, 2 frames, dur 8, loop): arms up in front of the face, the sticks crossed over the forearms.
- **Jump start** (`jumpStart`, 2 frames, dur 6, no loop): a crouch and a push off the floor.
- **Jump** (`jumpAir`, 3 frames, dur 7, loop): knees tucked, sticks held out to the sides.
- **Jump land** (`jumpLand`, 1 frame, dur 5): a heavy landing, knees bent.
- **Dash** (`dash`, 6 frames, dur 4): a shoulder-first lunge forward, the sticks trailing.
- **Hurt** (`hitLight`, 2 frames, dur 6): a head snap back, glasses knocked askew.
- **Knockback** (`hitHeavy`, 4 frames, dur 4): a full-body recoil, the sticks flying out.
- **Knockdown** (`knockdown`, 2 frames, dur 6): on his back, one arm flung out.
- **Down** (`down`, 1 frame, held): flat on the floor, the cap off.
- **Get up** (`getUp`, 4 frames, dur 4): a slow push up on one arm, shaking his head.
- **Turn around** (`turn`, 4 frames, dur 6, loop): a quick pivot on the heels.
- **Tag in** (`tagIn`, 2 frames, dur 6): a shrug and a stride in, sticks raised.
- **Tag out** (`tagOut`, 2 frames, dur 6, loop): a wave and a backward step.
- **Taunt** (`taunt`, 4 frames, dur 8, loop): a deadpan wave of one drumstick, a half-smirk.
- **Headbanger taunt** (`tauntB`, 3 frames, dur 8, loop): a slow, deliberate headbang, the cap held on.
- **Victory** (`victory`, 4 frames, dur 8, no loop): a finished grin, the sticks crossed, a short nod.

## Crouch

- **Crouch enter** (`crouchEnter`, 2 frames, dur 4), **crouch idle** (`crouchIdle`, 2 frames, dur 12, loop), **crouch exit** (`crouchExit`, 2 frames, dur 4).
- **Crouch light, crouch + A** (`crouchLight`, 3 frames, dur 4): a low jab with one stick.
- **Crouch heavy, crouch + B** (`crouchHeavy`, 3 frames, dur 5): a low, heavy swing of both sticks.
- **Crouch kick, crouch + X** (`crouchKick`, 3 frames, dur 4): a low sweeping leg.

## Standing attacks

- **Light, A** (`lightAttack`, 3 frames, dur 4): a quick stick jab.
- **Medium, A then A** (`lightAttack2`, 3 frames, dur 5): a backhand swing with the sticks.
- **Third light** (`lightAttack3`, 4 frames, dur 4): a two-handed cross with the sticks.
- **Heavy, B** (`heavyAttack`, 3 frames, dur 5): a full wind-up and a big drum-stick smash, the orange hit flash on contact.
- **Kick, X** (`kick`, 4 frames, dur 4): a front kick.

## Air attacks and jump-ins

- **Air light, air A** (`jumpLight`, 3 frames, dur 3, loop): a stick swipe in the air.
- **Air heavy, air B** (`jumpAttack`, 3 frames, dur 5): a downward stick strike.
- **Air kick, air X** (`jumpKick`, 3 frames, dur 4): a knee tuck and a kick out.
- **Jump-ins, up + A / B / X**: reuse the air sheets.

## Grab and throws

- **Grab** (`grab`, 4 frames, dur 6, no loop): both arms in, a bear-hug grab.
- **Carry** (`carry`, 4 frames, dur 6, loop): the foe over one shoulder.
- **Forward throw, carry + B** (`slamForward`, 3 frames, dur 4): a heavy shove forward.
- **Back throw, carry + X** (`slamBack`, 4 frames, dur 6): a backward drop.

## Specials (to decide)

Sam's specials are not chosen yet. Two options for the first special, to confirm:

- **Rimshot** (`special1`, ↓→ + B): a stick slammed on the rim, a crack of sound (orange flash).
- **Cool Down** (`special2`, ↓← + A): a shrug and a deadpan turn, a short, funny flurry of stick taps.

## Ultimate: Drum Solo (decided)

Q with a full meter. The hits are as before. When the foe is launched, Sam hops up, falls with them drumming on their body, and when they land he steps back and spins a drumstick. Two new rows are needed. Until they exist, the code uses `jumpAttack` for the fall and `taunt` for the spin. The step back uses the existing `walk` row.

Prepend the base look and the row rules to each prompt below.

- **Drum fall** (`ultFall`, 4 frames, dur 4, loop): Sam in the air, knees tucked, both sticks swinging down in fast strikes on a drum that is not drawn. Frames: 1 sticks raised high, 2 right stick striking down, 3 left stick striking down, 4 both sticks up for the next hit. Same figure scale as the other air rows.

  > One horizontal row of 4 frames. Sam in mid-air, knees tucked, both drumsticks striking downward in quick alternating hits, as in a drum fill. Frame 1: both sticks raised high. Frame 2: right stick striking down. Frame 3: left stick striking down. Frame 4: both sticks raised for the next hit.

- **Stick spin** (`ultSpin`, 6 frames, dur 5, no loop): Sam standing after the landing. He tosses one drumstick up, spins it, catches it, and gives the slow nod. Frames: 1 stance with a stick in hand, 2 stick flicked up at shoulder height, 3 stick at the top of its arc, 4 stick spinning in a motion blur with the arm extended, 5 stick caught, 6 back to stance with the stick twirled.

  > One horizontal row of 6 frames. Sam standing, side view facing right. Frame 1: stance, a drumstick in his right hand. Frame 2: he flicks the stick up to shoulder height. Frame 3: the stick at the top of its arc. Frame 4: the stick spinning, drawn as a motion blur, arm extended. Frame 5: the stick caught in his hand. Frame 6: back to stance with the stick twirled once.

## Throws (Cymbal Toss and Stick Throw)

Prepend the base look and the row rules to each prompt. These replace the `lightAttack2` and `lightAttack3` stand-ins the two projectile specials use for their throwing pose.

- **Cymbal throw** (`samCymbalThrow`, 3 frames, dur 4, no loop): Sam throws a cymbal forward with his right arm. Frame 1: wind-up, the cymbal held at his hip in his right hand, arm drawn back. Frame 2: release, the arm whipping forward, the cymbal leaving his fingers. Frame 3: follow-through, arm extended forward, hand open, the cymbal gone.

  > One horizontal row of 3 frames. Sam side view facing right, a cymbal held at his right hip. Frame 1: wind-up, arm drawn back, cymbal held low. Frame 2: release, arm whipping forward, cymbal leaving his hand. Frame 3: follow-through, arm extended forward with an open hand. Feet on one baseline in every frame.

- **Stick throw** (`samStickThrow`, 3 frames, dur 4, no loop): Sam flicks a drumstick forward. Frame 1: wind-up, stick pinched between his fingers, wrist cocked back. Frame 2: flick, the wrist snapping forward, the stick leaving his hand. Frame 3: follow-through, arm forward, hand open.

  > One horizontal row of 3 frames. Sam side view facing right, a drumstick pinched between the fingers of his right hand. Frame 1: wind-up, wrist cocked back. Frame 2: flick, wrist snapping forward, stick leaving his hand. Frame 3: follow-through, arm forward, hand open. Feet on one baseline in every frame.

Each row is 232 px tall with the standing figure at 222 px, as the other rows.

## Rushes and spins (Sam)

Prepend the base look and the row rules to each prompt. Inputs: Drum Rush is →→ + A. Cymbal Spin is →→ + X.

- **Drum Rush** (`samDrumRush`, 4 frames, dur 3, no loop): Sam drives in and finishes with a crash. Frame 1: crouched lean-in, both sticks held high. Frame 2: running in, sticks raised. Frame 3: flurry, arms blurring as the sticks strike across. Frame 4: final crash strike with an orange flash on the impact.

  > One horizontal row of 4 frames. Sam side view facing right, a drumstick in each hand. Frame 1: crouched lean-in, sticks held high. Frame 2: running in, sticks raised. Frame 3: flurry, arms blurring, sticks striking across. Frame 4: final crash strike with an orange flash at the impact. Feet on the floor line in every frame except the run.

- **Cymbal Spin** (`samCymbalSpin`, 6 frames, dur 3, no loop): Sam spins once with a cymbal held out, sweeping it around, then lands. Frame 1: wind-up, cymbal held at the hip. Frame 2: turn starts, the cymbal sweeping out. Frame 3: half turn in profile, the cymbal in a bright arc. Frame 4: three-quarter turn, the cymbal low and out, motion blur. Frame 5: landing, knees bent, the cymbal swung through. Frame 6: standing, cymbal back at the hip.

  > One horizontal row of 6 frames. Sam turning through a full spin with a brass cymbal held out in his right hand, a motion arc behind the cymbal. Frame 1: wind-up, cymbal held at the hip, facing right. Frame 2: turn starts, cymbal sweeping out. Frame 3: half turn in profile, cymbal in a bright arc. Frame 4: three-quarter turn, cymbal low and out, motion blur. Frame 5: landing, knees bent, cymbal swung through. Frame 6: standing, cymbal back at the hip. Feet on one baseline in every frame except the landing.

Each row is 232 px tall with the standing figure at 222 px, as the other rows.

## Later

- Sam's lines and story, to be written once his personality is settled.
- The victory row needs to be checked against his card.

## Ending: the Tavern (victory clip, `samEnding`, 9 s, silent)

Sam's victory ending, shown on the ending screen after his crawl. It is not an in-game sheet, so the green-screen row rules do not apply, and the in-game sprites are unchanged.

**Reference:** attach `refs/sam-full-body.png` to every shot. Sam must look exactly like it: stocky, short salt-and-pepper beard, black square-framed glasses, black backwards snapback cap, black sleeveless "THE SLOW" shirt, silver chain with a ring pendant, heavily tattooed arms, green camo cargo shorts, black sneakers. Use the base look at the top of this file for the wording. **Style: the game's pixel art, not the cartoon ending clips.** The Buddy and J.E.D. endings are ink-outline cartoons, so do not match them. Attach the game's own art as the style reference: `rumble/src/assets/sprites/sam/idle.webp` (the in-game sprite, for the character's colours and pixel size) and, for Tavern shots, `rumble/src/assets/stages/boggs-bg.webp` (the room). Render at the game's pixel size: crisp square pixels, a limited palette like the sprites, no smooth gradients, no outlines drawn in ink, no soft blur. Generate at a low resolution (about 320 × 180) and scale up with nearest-neighbour to 1280 × 720 so the pixels stay square.

Format: 16:9, 1280 × 720 (pixel-art style, see above), 10 fps, about 9 seconds in three shots of 3 seconds each, no speech, no subtitles, no text in the frame. No real people, no logos, no photos.

> **Shot 1 (0 to 3 s), the Tavern after closing:** Interior of the back room with the little stage, the hanging lamps and the pool table. The stage lights are low and the band packs up behind him. Sam sits alone at the bar with a cold bottle, sticks tucked in his back pocket, a slow grin. Warm amber light, a few chairs up on the tables. [Attach the reference.]

> **Shot 2 (3 to 6 s), the bar:** Close on Sam's hand tapping a drum rhythm on the bar with the sticks, his head giving the slow nod he gives every beat. The bartender slides a fresh bottle across into frame, and Sam nods without looking up. Keep the glasses and the chain in view. [Attach the reference.]

> **Shot 3 (6 to 9 s), the empty pit:** Wide, from the stage. The floor in front of the band is empty, a single ceiling fan turning slowly over it. Sam walks out of the bar into the pit, stops in the middle, and taps out one last beat on his thigh before the light goes down. [Attach the reference.]

Status: prompt only. The crawl text is in `victoryStories.js` (Sam). Wire the clip to `LMNOP_CLIP`-style scene code in `victoryScenes.js` once the clip exists.
