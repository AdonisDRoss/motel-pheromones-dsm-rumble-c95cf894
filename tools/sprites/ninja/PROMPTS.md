# Ninja: sprite prompts

A ninja of the clan. Quick and quiet, all in black, a katana. Class: light (to confirm). Weapon: a katana, held in the right hand. Reference: the four-frame idle sheet from the first ninja upload (`refs/ninja-idle-sheet.png`) is the look until a full-body reference exists.

## Read first

- **Sources.** The idle sheet is the look. Match it: the hood, mask, red sash, and katana.
- **Buttons.** Ours: A = light, B = heavy, X = kick, the grab button for grabs, and Q for the ultimate with a full meter. Specials are a direction plus A, B or X. Keep the motions to the standard ones (↓→, ↓←, →→) so they register.
- **Frame size.** One 232 px row per animation with a standing figure about 222 px, as the other rows.
- **Light class.** Quick: short startup and recovery. Give light attacks fewer frames than the heavy's, not more reach.
- **Decisions.** Items marked **(to decide)** need an answer before their art is made.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the ninja idle reference sheet. A lean ninja dressed all in black: a black hood and face mask that leaves only the eyes showing, black tabi boots, black wrapped wrists, and a dark red sash tied at the waist with its ends hanging down the front leg. In his right hand, a katana, a long straight sword with a black-wrapped hilt, held low at his side with the blade angled down and forward. The blade is steel grey with a bright edge highlight. It stays in his hand in every frame unless the row says otherwise. Palette: black, charcoal, dark red sash, steel grey, pale eyes. Effects in white (impact sparks) and grey (smoke and dust).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The hood, mask, sash and katana look identical in every frame unless the row says otherwise. One 232 px row per animation, with the standing figure about 222 px tall. No shadow, no ground line, no border, no text, no UI.

## Standing and movement

- **Idle** (`idle`, 4 frames, dur 10, loop): done. The uploaded green sheet is this row.
- **Walk** (`walk`, 6 frames, dur 6, loop): light, quick steps, katana held low, the blade tip swaying a little.
- **Run** (`run`, 4 frames, dur 5, loop): a low, fast run, the blade trailing behind him.
- **Block** (`block`, 2 frames, dur 8, loop): the katana held flat across the body in front of the face, the free forearm braced under it.
- **Jump start** (`jumpStart`, 2 frames, dur 5, no loop): a low crouch and a push off the floor.
- **Jump** (`jumpAir`, 3 frames, dur 6, loop): knees tucked, katana held back over the shoulder.
- **Jump land** (`jumpLand`, 1 frame, dur 4): feet landing, knees bent, the blade low.
- **Dash** (`dash`, 6 frames, dur 3): a low, sliding lunge forward, the blade pointing ahead.
- **Hurt** (`hitLight`, 2 frames, dur 5): head snaps back, the mask pulled askew.
- **Knockback** (`hitHeavy`, 4 frames, dur 4): a full-body recoil, the katana held out to one side for balance.
- **Knockdown** (`knockdown`, 2 frames, dur 6): on his back, the katana sliding out of his hand to one side.
- **Down** (`down`, 1 frame, held): flat on the floor, the katana beside him.
- **Get up** (`getUp`, 4 frames, dur 4): pushes up onto one hand, then rises with the blade.
- **Turn around** (`turn`, 4 frames, dur 5, loop): a quick pivot on the heels, the blade sweeping round.
- **Tag in** (`tagIn`, 2 frames, dur 6): a quick step in, the blade raised.
- **Tag out** (`tagOut`, 2 frames, dur 6, loop): a quick step back, the blade lowered.
- **Taunt** (`taunt`, 4 frames, dur 8, loop): a short flourish, the katana spun once, the mask hiding a grin.
- **Headbanger taunt** (`tauntB`, 3 frames, dur 8, loop): a slow, silent bow, the blade held upright in front of him.
- **Victory** (`victory`, 4 frames, dur 8, no loop): a slow turn, the katana lowered in one hand, a short nod.

## Crouch

- **Crouch enter** (`crouchEnter`, 2 frames, dur 4), **crouch idle** (`crouchIdle`, 2 frames, dur 12, loop), **crouch exit** (`crouchExit`, 2 frames, dur 4): a low crouch with the blade near the floor.
- **Crouch light, crouch + A** (`crouchLight`, 3 frames, dur 4): a low blade jab.
- **Crouch heavy, crouch + B** (`crouchHeavy`, 3 frames, dur 5): a low, two-handed cut.
- **Crouch kick, crouch + X** (`crouchKick`, 3 frames, dur 4): a low sweeping leg kick.

## Standing attacks

- **Light, A** (`lightAttack`, 3 frames, dur 3): a quick thrust.
- **Medium, A then A** (`lightAttack2`, 3 frames, dur 4): a backhand slash.
- **Third light** (`lightAttack3`, 4 frames, dur 4): a reverse cut, the blade finishing high.
- **Heavy, B** (`heavyAttack`, 3 frames, dur 5): a two-handed overhead cut, a white spark at the blade's contact.
- **Kick, X** (`kick`, 4 frames, dur 4): a sharp front kick.

## Air attacks and jump-ins

- **Air light, air A** (`jumpLight`, 3 frames, dur 3, loop): a quick blade slash in the air.
- **Air heavy, air B** (`jumpAttack`, 3 frames, dur 5): a downward katana strike.
- **Air kick, air X** (`jumpKick`, 3 frames, dur 4): a tucked knee, then a kick out.
- **Jump-ins, up + A / B / X**: reuse the air sheets.

## Grab and throws

- **Grab** (`grab`, 4 frames, dur 5, no loop): an arm hooked around the foe, the blade hand held back.
- **Carry** (`carry`, 4 frames, dur 6, loop): the carry hold with no foe on the shoulder. The fist is raised at the shoulder and the katana stays low.
- **Forward throw, carry + B** (`slamForward`, 3 frames, dur 4): a shove forward.
- **Back throw, carry + X** (`slamBack`, 4 frames, dur 6): a backward drop.

## Specials (to decide)

Pick one for ↓→ + A and one for ↓← + A. Both options have a row ready to draw.

- **Shuriken** (`ninjaShuriken`, ↓→ + A, 3 frames, dur 4, no loop): a throwing star, wind-up, release, follow-through.
- **Smoke** (`ninjaSmoke`, ↓← + A, 4 frames, dur 4, no loop): he drops a smoke pellet, and the smoke grows around him.

Rushes (suggested, confirm):

- **Blink Cut** (`ninjaBlinkCut`, →→ + A, 4 frames, dur 3, no loop): a crouched lean-in, a fast cut, a finishing slash.
- **Spin Cut** (`ninjaSpinCut`, →→ + X, 6 frames, dur 3, no loop): a full spin with the katana out, the blade arcing.

## Ultimate: Blade Storm (to decide)

Q with a full meter. Suggested: a fast run of cuts, the blade a blur. Until the row exists, the code can use the existing `lightAttack3` row as a stand-in.

## Row prompts (paste after the base look and the row rules)

- **Shuriken** (`ninjaShuriken`, 3 frames): One horizontal row of 3 frames. Ninja side view facing right, a shuriken held in his right hand. Frame 1: wind-up, arm drawn back, shuriken held at the hip. Frame 2: release, arm whipping forward, the shuriken leaving his hand. Frame 3: follow-through, arm extended forward, hand open.
- **Smoke** (`ninjaSmoke`, 4 frames): One horizontal row of 4 frames. Ninja side view facing right. Frame 1: stance, a smoke pellet in his left hand. Frame 2: he drops it at his feet. Frame 3: grey smoke puffs out and half hides his legs. Frame 4: a larger smoke cloud around his body, his figure partly hidden.
- **Blink Cut** (`ninjaBlinkCut`, 4 frames): One horizontal row of 4 frames. Ninja side view facing right, the katana in his right hand. Frame 1: crouched lean-in, blade drawn back. Frame 2: running in, blade raised. Frame 3: a fast blur of a cut. Frame 4: final slash with a white flash at the impact. Feet on the floor line in every frame except the run.
- **Spin Cut** (`ninjaSpinCut`, 6 frames): One horizontal row of 6 frames. Ninja turning through a full spin with the katana held out, a motion arc behind the blade. Frame 1: wind-up, blade at the hip. Frame 2: turn starts, blade sweeping out. Frame 3: half turn in profile, blade in a bright arc. Frame 4: three-quarter turn, blade low and out, motion blur. Frame 5: landing, knees bent, blade swung through. Frame 6: standing, blade back at the hip. Feet on one baseline in every frame except the landing.
- **Blade Storm** (`ninjaBladeStorm`, 6 frames): One horizontal row of 6 frames. Ninja side view facing right, the katana blurring through a fast run of cuts. Frame 1: stance, blade raised. Frame 2: first cut, blade across. Frame 3: second cut, blade low. Frame 4: third cut, blade high. Frame 5: final cut, blade out with a white flash. Frame 6: stance, blade back at the hip.

## Decisions still open

- Class: light (fast, quicker attacks). Confirm or change.
- Specials: Shuriken or Smoke on ↓→ + A, and the other on ↓← + A.
- Rushes: Blink Cut and Spin Cut, to confirm.
- Ultimate: Blade Storm, to confirm.
- Ending clip: not started. Wire after the in-game sheets exist.
