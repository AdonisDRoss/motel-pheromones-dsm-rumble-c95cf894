# Don Yeti: sprite prompts

Don Yeti, "The Cold-Shoulder Crooner". Faction: Week Old Bread. Class: light (fast, quick recovery, mid-class stats). Weapon: an acoustic guitar. Personality: a Led Zeppelin fanatic, a gifted musician, cocky, and a poet and a lover at heart. His poses should read as confident showman: chin up, a smirk, a little swagger. (No band logos or lyrics in any art.) Card: `rumble/src/assets/cards/don-yeti-card.jpg`.

## Read first

- **References to attach in the art tool.** (1) A roster sprite for style, such as `tools/sprites/trent/refs/trent-full-body-pixel.png`: same pixel size, outline and shading. (2) A photo of the costume and guitar. Faces are tiny at sprite size, so the prompts describe the costume and leave the face to the style reference.
- **Buttons.** A = light, B = heavy, X = kick, the grab button for grabs, Q for the ultimate with a full meter. Specials are a direction plus A, B or X. Keep the motions standard (↓→, ↓←, →→).
- **Frame size.** One 232 px row per animation with a standing figure about 222 px, feet on one baseline, as Sam, Trent and J.E.D.
- **Light class.** Short wind-ups, quick recoveries, lighter footwork than Sam or Trent.
- **Guitar.** The acoustic is in his hands in every frame (on its strap across his back only when a pose needs both hands free).
- **Decisions.** Items marked **(to decide)** need an answer before their art is made.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, in the same style as the reference sprite. Don Yeti: a slim man with long, straight dark-brown hair falling past his shoulders, wearing a black dad cap with a small round multicolour patch on the front and a thin yellow cord around the crown. A grey heathered long-sleeve crew-neck sweater with a dark print across the chest. Dark teal-green jeans. Red checkered slip-on sneakers. **Holds a small-body acoustic guitar in every frame:** natural light spruce top, dark brown tortoiseshell pickguard, round soundhole, dark rosewood neck with small white dots, brown-red sides, on a black strap. Palette: black cap, dark-brown hair, grey sweater, teal jeans, red shoes, pale natural wood guitar. Effects in warm cream and pale yellow (sound waves, strum flashes).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The cap, hair, sweater, jeans, shoes and guitar look identical in every frame. The guitar is in his hands in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Standing and movement

- **Idle** (`idle`, 4 frames, dur 10, loop): guitar held across the body, a loose sway, a small nod to a slow beat.
- **Walk** (`walk`, 6 frames, dur 6, loop): an easy, light stride, the guitar neck angled forward.
- **Run** (`run`, 4 frames, dur 4, loop): a quick lean-forward jog, the guitar held tight to the side.
- **Block** (`block`, 2 frames, dur 8, loop): the guitar raised in both hands in front of the chest like a shield.
- **Jump start** (`jumpStart`, 2 frames, dur 6, no loop): a crouch and a push off the floor.
- **Jump** (`jumpAir`, 3 frames, dur 7, loop): knees tucked, the guitar held out to one side.
- **Jump land** (`jumpLand`, 1 frame, dur 5): a soft landing, knees bent.
- **Dash** (`dash`, 6 frames, dur 4): a quick low lunge forward, the guitar trailing.
- **Hurt** (`hitLight`, 2 frames, dur 6): a head snap back, hair swinging.
- **Knockback** (`hitHeavy`, 4 frames, dur 4): a full-body recoil, one hand losing the guitar's neck.
- **Knockdown** (`knockdown`, 2 frames, dur 6): on his back, the guitar flung out to one side.
- **Down** (`down`, 1 frame, held): flat on the floor, the cap off.
- **Get up** (`getUp`, 4 frames, dur 4): a push up on one arm, grabbing the guitar.
- **Back dash** (`backDash`, 6 frames, dur 4): a quick hop backward, the guitar held tight, a smirk.
- **Turn around** (`turn`, 4 frames, dur 6, loop): a quick pivot on the heels.
- **Tag in** (`tagIn`, 2 frames, dur 6): a stride in, the guitar raised.
- **Tag out** (`tagOut`, 2 frames, dur 6, loop): a wave and a backward step.
- **Taunt** (`taunt`, 4 frames, dur 8, loop): a slow, cocky strum, chin up, a smirk under the cap, a beckoning hand.
- **Hair-flip taunt** (`tauntB`, 3 frames, dur 8, loop): a slow, showy head toss, long hair swinging, the cap held on with one hand, a grin.
- **Victory** (`victory`, 4 frames, dur 8, no loop): a long-stemmed red rose held in his mouth by the stem, the thorns clear of his lips. Frame 1 he flips the rose up out of his pocket. Frame 2 he catches it in his teeth. Frame 3 he tips the cap brim with one hand, the guitar on its strap. Frame 4 he holds the pose: rose in mouth, a smirk around the stem, the guitar raised in one hand. Rose colours: deep red petals, dark green stem and leaves. Hold the last frame.

## Crouch

- **Crouch enter** (`crouchEnter`, 2 frames, dur 4), **crouch idle** (`crouchIdle`, 2 frames, dur 12, loop), **crouch exit** (`crouchExit`, 2 frames, dur 4).
- **Crouch light, crouch + A** (`crouchLight`, 3 frames, dur 4): a low jab with the guitar's headstock.
- **Crouch heavy, crouch + B** (`crouchHeavy`, 3 frames, dur 5): a low swing of the guitar body.
- **Crouch kick, crouch + X** (`crouchKick`, 3 frames, dur 4): a low sweeping leg.

## Standing attacks

- **Light, A** (`lightAttack`, 3 frames, dur 4): a quick headstock jab.
- **Medium, A then A** (`lightAttack2`, 3 frames, dur 5): a backhand swing of the guitar neck.
- **Third light** (`lightAttack3`, 4 frames, dur 4): a two-handed overhead chop with the guitar.
- **Heavy, B** (`heavyAttack`, 3 frames, dur 5): a full wind-up and a big swing of the guitar body, a cream flash on contact.
- **Kick, X** (`kick`, 4 frames, dur 4): a front kick, the guitar held out of the way.

## Air attacks and jump-ins

- **Air light, air A** (`jumpLight`, 3 frames, dur 3, loop): a headstock swipe in the air.
- **Air heavy, air B** (`jumpAttack`, 3 frames, dur 5): a downward guitar-body smash.
- **Air kick, air X** (`jumpKick`, 3 frames, dur 4): a knee tuck and a kick out.
- **Jump-ins, up + A / B / X**: reuse the air sheets.

## Grab and throws

- **Grab** (`grab`, 4 frames, dur 6, no loop): the guitar swung onto its strap, both arms in for a grab.
- **Carry** (`carry`, 4 frames, dur 6, loop): the foe over one shoulder, the guitar on its strap.
- **Slam 1, carry + B: Hurricanrana** (`slamHurricanrana`, 5 frames, dur 4, no loop): the wrestling move. The foe is not drawn (the game places them), so the row shows Don only, with the guitar swung onto his back on its strap so it stays clear. Frame 1 a crouch and a spring up, both hands reaching out as if gripping the foe's head. Frame 2 he is airborne, legs spread wide, clamping around where the foe's neck would be. Frame 3 he is upside down at the top of the flip, legs still scissored and hands planted out front. Frame 4 he rolls through, the legs whipping over. Frame 5 he lands in a crouch, one hand on the floor, head up, a smirk. Cream flash lines on the roll.
- **Slam 2, carry + X** (`slamBack`, 4 frames, dur 6): a backward drop, the guitar on its strap.

## Specials (to decide)

Proposed set, to confirm. One projectile (3 second cooldown, as the others), Donny's Spin Kick, one melee heavy, one back special, a rush and a spin.

- **Strum Wave** (`donStrum`, ↓→ + A, projectile): a wide strum, a ring of sound rolls out. Caster pose only, no painted effect: the wave is its own projectile art.
- **Spin Kick** (`spinKick`, ↓→ + X, 8 frames, dur 5, no loop): exactly Donny's spin kick (and Buddy's), same frame data and spin mechanics (moves.js: `makeMove("spinKick", 5, 24, 14, 14, 7, 54, 54, 6, 0.5)`, vx 6.4, vy -8.4, `spin: true`). Jumping spin kick, guitar swung out on its strap. Frame 1 crouch and take-off. Frames 2 and 3 rising, the body starting to turn. Frame 4 the mid-spin frame, drawn square to the camera with the guitar swung out (the game squeezes this frame to make the turn; set `spinFrames` once the art is in). Frames 5 and 6 airborne, the kick leading, a cream arc trailing the boot. Frames 7 and 8 landing on both feet. Feet on one baseline on the ground frames.
- **Neck Thrust** (`special1`, ↓→ + B): a lunging two-handed thrust with the headstock.
- **Capo Slide** (`special2`, ↓← + A): a low sliding step with the guitar held up behind him.
- **Fretboard Rush** (`donRush`, →→ + A, 4 frames, dur 3): a lunge in and a strike with the guitar body.
- **Spinning Guitar Swing** (`donSpin`, →→ + X, 6 frames, dur 3): one full turn with the guitar held out, a cream arc following it.

## Later

- **Ultimate** (to decide): needs a full meter. Needs a concept before art (the cinematic and the foe's reaction).
- **Ending** (to decide): a victory clip.
