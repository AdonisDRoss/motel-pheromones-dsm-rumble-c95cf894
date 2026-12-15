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

## Ultimate (to decide)

- **Drum Solo** (Q with a full meter): a fast fill on the drums, the sticks blurring, ending in a big cymbal crash.

## Later

- Sam's lines and story, to be written once his personality is settled.
- The victory row needs to be checked against his card.
