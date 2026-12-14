# Phil: sprite prompts

Phil, "The Wrecking Force" (The Slow Retreat faction). Groove fighter and rhythm guitarist, heavy hitter in close range and mosh pits. Locked "coming soon" on the select screen (`LOCKED_FIGHTERS` in `CharacterSelect.jsx`). Row names, frame counts and move examples come from the Phil sprite sheet template (attached 2026-12-13).

## Read first: where the sources disagree

- **Frame size.** The template says 128×128 per frame with a bottom-centre anchor. The working pipeline (HANDOFF.md) uses one green-screen row per animation, cut by `scut.py`, with a standing fighter about 222 px tall in a 232 px row, the same as Buddy. These prompts follow the pipeline. Tell me if you want 128 px frames instead.
- **Frame counts.** A few template rows show more thumbnails than their labels. These prompts use the labels.
- **Engine names.** The template row names are mapped to engine sheet names in each section. Sheets marked **new** need move wiring in `moves.js` before they show in game.
- **Not in the template.** The engine also needs `down` and `knockdown` for a knockdown. They are listed at the end as suggested rows.

## Base look (goes at the top of every prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the Phil sprite sheet template. Phil: a heavy, broad-shouldered rocker with short brown hair and a full brown beard. Sleeveless black shirt with three white up-arrows printed on the front. Pink-red neckerchief knotted at his neck. Frayed denim cutoff shorts. Black high-top sneakers with white toes and soles. Tattoos on both forearms and upper arms, and dark tattoos on both calves and thighs. A cream-coloured semi-hollow Telecaster-style electric guitar with a brown leather strap across his chest. Palette: deep reds and browns, black, dark navy denim, cream guitar, tan skin, white arrow prints. Effects in fire orange (bonfire), gold (coins), pink-red (arrows) and dark silhouettes (mosh pit).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The shirt, neckerchief, shorts, tattoos and guitar look identical in every frame. The guitar is in his hands or on its strap in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Sheets

Standing figure about 222 px tall in a 232 px row. Each section gives the engine sheet name, the template row and the frame count, then the prompt to send after the base look and row rules.

### Idle (`idle`, template row 01, 4 frames)

> Frames 1 to 4 in one row: relaxed stance, weight on one leg, guitar held low in both hands, a slight bob and strum. 4 frames that loop cleanly.

### Walk (`walk`, template row 02, 6 frames)

> Frames 1 to 6 in one row: one full walking cycle. The guitar hangs on its strap across his chest, arms swinging loosely, feet on one baseline. 6 frames that loop cleanly.

### Jump (`jumpAir`, template row 03, 3 frames)

> Frames 1 to 3 in one row: frame 1 rising from a crouch, knees bent. Frame 2 at the top of the jump, knees tucked, the guitar swung behind him on its strap. Frame 3 coming down, legs reaching for the floor. Feet not on the ground in frames 2 and 3.

### Hurt (`hitLight`, template row 04, 2 frames)

> Frames 1 to 2 in one row: frame 1 head snapping back and the chest hit, guitar pulled back on its strap. Frame 2 recovering, one hand to the chest, the guitar swinging back to the front.

### Crouch enter (`crouchEnter`, template row 05, 2 frames)

> Frames 1 to 2 in one row: frame 1 knees bending and hips dropping, one hand on the guitar neck. Frame 2 the low crouch reached, both knees bent, guitar held across the thighs.

### Crouch idle (`crouchIdle`, template row 06, 2 frames)

> Frames 1 to 2 in one row: a low crouch held with a slight breathing bob, guitar across the knees. 2 frames that loop cleanly.

### Crouch exit (`crouchExit`, template row 07, 2 frames)

> Frames 1 to 2 in one row: frame 1 pushing up out of the crouch. Frame 2 standing again, the guitar swinging back to the chest.

### Crouch attack (`crouchLight`, template row 08, 3 frames)

> Frames 1 to 3 in one row: frame 1 ready, low, guitar held across the thighs. Frame 2 a low guitar swing forward. Frame 3 the swing at full extension, low to the floor, a small white impact spark at the guitar body.

### Dash (`dash`, template row 09, 6 frames)

> Frames 1 to 6 in one row: a forward dash. Body leaning into it, legs pumping, guitar bouncing on its strap, a few grey motion lines behind his heels. Feet on one baseline except during the dash strides.

### Back dash (`backDash`, template row 10, 6 frames) — **new**

> Frames 1 to 6 in one row: a backward dash. Body leaning back, feet skidding backward, guitar held across the chest, a few faint grey motion lines behind him.

### Light attack (`lightAttack`, template row 11, 3 frames)

> Frames 1 to 3 in one row: a quick guitar strike. Frame 1 ready, the guitar held up by the neck. Frame 2 the guitar swung out in a short strike. Frame 3 at full extension with a small white impact spark at the guitar head.

### Medium attack (`lightAttack2`, template row 12, 3 frames)

> Frames 1 to 3 in one row: a wider guitar swing. Frame 1 wind-up, guitar drawn back. Frame 2 the guitar arcing across. Frame 3 at full extension with a white impact spark at the guitar body.

### Heavy attack (`heavyAttack`, template row 13, 3 frames)

> Frames 1 to 3 in one row: an overhead guitar chop. Frame 1 guitar raised over the shoulder. Frame 2 the guitar coming down. Frame 3 at impact with a small white spark and a puff of dust at the floor.

### Guitar smash (`guitarSmash`, template row 14, 4 frames) — **new**

> Frames 1 to 4 in one row: a big guitar smash. Frame 1 the guitar raised high over his head. Frame 2 mid-swing. Frame 3 the guitar driven down toward the floor, a burst of white sparks at impact. Frame 4 recovering, the guitar lifted back up. The guitar stays whole in every frame.

*Check:* the template row shows a smash but does not say whether the guitar breaks. This prompt keeps it whole. Say if it should break.

### Air attack (`jumpAttack`, template row 15, 3 frames)

> Frames 1 to 3 in one row: an airborne guitar swing. Frame 1 leaping with the guitar raised. Frame 2 swinging it down mid-air. Frame 3 landing as the swing hits, a small white spark at the guitar.

### Taunt, laugh (`taunt`, template row 16, 4 frames)

> Frames 1 to 4 in one row: a taunt, laughing. Head back, one hand on the guitar neck, mouth open, a small bob through the four frames.

### Taunt, point (`tauntB`, template row 17, 4 frames)

> Frames 1 to 4 in one row: a taunt, pointing. Guitar held in one hand, the other arm pointing straight forward, chin up, a small step through the four frames.

### Turn around (`turn`, template extra row, 4 frames) — **new**

> Frames 1 to 4 in one row: turning from facing right to facing left. Feet pivot in place, the guitar swings across the body on its strap, the figure stays the same scale in every frame.

### Special 1: Phil Dozer (`philDozer`, template row 18, 10 frames, ↓↙←→ + P) — **new**

> Frames 1 to 10 in one row: Phil starts a mosh pit and charges back and forth. Frames 1 to 3: he starts running forward, guitar held in both hands, shoulders down. Frames 4 to 6: he charges back the other way, body low and hitting outward. Frames 7 to 10: a crowd of small dark mosh-pit silhouettes swirls around him, Phil in the middle of the pit, still driving forward. The crowd is dark silhouettes only, no colour.

*Wiring later:* several hits on frames 4, 6, 8 and 10, since the move hits multiple times.

### Special 2: The Unemployed (`unemployed`, template row 19, 7 frames, ↓↙← + K) — **new**

> Frames 1 to 7 in one row: Phil throws change from his pocket at the opponent. Frames 1 to 2 reaching into his pocket. Frames 3 to 4 the arm snapping forward and the coins flying out. Frames 5 to 7 the arm extended with a few small gold coins flying to the right, then recovering.

*Wiring later:* small hits on frames 4 to 6, one per coin, each doing a small amount.

### Special 3: Bonfire (`bonfire`, template row 20, 8 frames, ↓↘→ + P, hold) — **new**

> Frames 1 to 8 in one row: Phil throws a burning log. Frames 1 to 2 a squat and set, the log at his shoulder. Frames 3 to 4 the throw, the log leaving his hands with a fire trail. Frames 5 to 6 the log flying across the stage, flames behind it. Frames 7 to 8 the log hits and bursts into a fire explosion with orange embers, and smaller burning logs break away.

*Wiring later:* hitbox on the impact frames 7 to 8 (explosion), with the burning log as the projectile on frames 4 to 6.

### Ultimate: Arrows (`arrows`, template row 21, 14 frames, ← ↙ ↓ ↘ → → + P + K) — **new**

> Frames 1 to 14 in one row: Phil kneels, aims his guitar, and fires a powerful arrow. Frames 1 to 3 he kneels on one knee, guitar raised like a bow, aiming. Frames 4 to 6 he draws the guitar into the firing position. Frames 7 to 9 a pink-red arrow of light forms along the neck and he fires. Frames 10 to 14 the arrow flies to the right in a line with a pink-red glow, and an arrow impact star appears at the end in the last frames.

*Wiring later:* the arrow hits on frames 10 to 14 (projectile), and the ultimate's cinematic runs on the kneel.

### Knockback (`hitHeavy`, template row 22, 4 frames)

> Frames 1 to 4 in one row: knocked back. Frames 1 to 2 body arching backward, guitar flung back on its strap. Frame 3 at the furthest point. Frame 4 landing on the heels, one hand touching the floor.

### Get up (`getUp`, template row 23, 4 frames)

> Frames 1 to 4 in one row: getting up off the floor. Frame 1 on his back. Frame 2 rolling onto one side. Frame 3 on one knee with the guitar held across him. Frame 4 standing again.

### Victory (`victory`, template row 24, 4 frames)

> Frames 1 to 4 in one row: a victory pose. A rock stance, the guitar raised over his head, a small cheer and bob, ending on the guitar held high.

## Suggested rows (not in the template, the engine needs them)

### Down (`down`, 2 frames)

> Frames 1 to 2 in one row: lying on his back on the floor, guitar beside him. Frame 2 a small shift, still flat on the floor.

### Knockdown (`knockdown`, 2 frames)

> Frames 1 to 2 in one row: knocked off his feet, body falling backward with the guitar flying up on its strap. Frame 2 landed flat on the floor with the guitar beside him.

## Round 2: Psycho Crusher, head stomp, back kicks

Phil faces right, so a back kick goes out behind him, to the left. Use the base look and the row rules above.

### Psycho Crusher (`psychoCrusher`, 6 frames, **new**, suggested input ↓↘→ + K)

> Frames 1 to 6 in one row: Phil's Psycho Crusher, a spinning leap. Frame 1 a low crouch, the guitar held back across his hip. Frame 2 he springs up, arms wide, the guitar swung back over his shoulder. Frame 3 airborne, body starting to turn into a flip, the guitar out in front. Frame 4 at full rotation, body tucked and spinning, the guitar swung round in a wide arc. Frame 5 coming down, feet reaching for the floor, the guitar still out. Frame 6 landed in a low crouch, a small white impact spark at the guitar. The guitar stays whole in every frame.

*Wiring later:* the hit is on the spin, frames 3 to 5 (a moving hitbox), and it lands on frame 6.

### Head stomp (`headStomp`, 4 frames, **new**, airborne, suggested input: in the air, ↓ + K)

> Frames 1 to 4 in one row: Phil's head stomp, a jump that comes straight down. Frame 1 a jump start, knees pulled up, the guitar held across the chest. Frame 2 at the top of the jump, one leg straight with the heel pointing down, body upright. Frame 3 dropping fast, the stomping leg driving down, the guitar swung behind him on its strap. Frame 4 landed on the stomp, a small burst of white dust at the feet.

*Wiring later:* the hit is on frames 3 and 4, straight down, so it can be made to bounce off a fallen opponent.

### Back kick, ground (`kick`, 4 frames, replaces the kick row, **redraw**)

> Frames 1 to 4 in one row: Phil's back kick. He faces right, so the kick goes out behind him to the left. Frame 1 turned over his front leg, weight on the front foot, the guitar held across the chest. Frame 2 the back leg starting to lift, the heel swinging back. Frame 3 full back kick, the back leg straight out behind him, body leaning forward, the guitar held out in front. Frame 4 the leg pulling back in, returning to stance. The kick leg is always behind him, never in front.

### Back kick, air (`jumpKick`, 3 frames, **redraw**)

> Frames 1 to 3 in one row: Phil's air back kick. He faces right, so the kick goes out behind him to the left. Frame 1 leaping, the guitar held across the chest. Frame 2 the back leg kicked straight out behind him in mid-air, the guitar swung forward. Frame 3 coming down, the back leg tucked back in, feet not yet on the floor.

## Round 3: jab, uppercut combo, low crouch

### Jab (`lightAttack`, 3 frames, **redraw**, replaces the guitar strike as the light attack)

> Frames 1 to 3 in one row: Phil's jab. Frame 1 fists up in a guard, body turned slightly, the guitar hanging on its strap across the chest. Frame 2 the lead fist shooting straight forward from the shoulder, the rear fist tucked. Frame 3 at full extension, the lead arm straight, a small white impact spark at the fist. The guitar stays on the strap in every frame, not in the hand.

### Uppercut, the second hit of the jab combo (`uppercut`, 4 frames, **new**)

> Frames 1 to 4 in one row: Phil's uppercut, the second hit after the jab. Frame 1 the body dropping and turning into the punch, the rear fist low by the hip. Frame 2 the legs driving up, the fist rising from the hip. Frame 3 at full extension, the fist up at chin height, body rising onto the toes. Frame 4 a small white impact spark at the fist, the body recovering. The guitar stays on the strap behind his back.

*Wiring later:* the combo is jab, then uppercut if the light button is pressed again soon after the jab lands.

### Low crouch (all four crouch sheets, **redraw**)

The crouch art so far is not low enough: the figure stands about as tall as idle. In every crouch frame, the head must be clearly lower than in the standing pose, about 60 to 65 percent of his standing height, with the hips at knee height. The head is the same size as in the idle pose.

> **Crouch enter** (`crouchEnter`, 2 frames): Frames 1 to 2 in one row: Phil dropping into a crouch. Frame 1 a half squat, knees bent, the guitar held across the body. Frame 2 the full crouch: hips down to knee height, thighs close to level, knees wide, the guitar held across the thighs.

> **Crouch idle** (`crouchIdle`, 2 frames): Frames 1 to 2 in one row: the full crouch held with a slight breathing bob, hips at knee height, guitar across the knees. The head stays at the same low height in both frames. 2 frames that loop cleanly.

> **Crouch exit** (`crouchExit`, 2 frames): Frames 1 to 2 in one row: frame 1 the full crouch pushing up, hips rising to a half squat. Frame 2 back to standing, the guitar swinging back to the chest.

> **Crouch attack** (`crouchLight`, 3 frames): Frames 1 to 3 in one row: a low guitar attack from the crouch. Frame 1 the full crouch, guitar held across the thighs. Frame 2 the guitar swung low across in front of him, still crouched. Frame 3 full extension in the crouch, arms straight, a small white impact spark at the guitar. The head stays low in every frame.

## Round 5: the last three crouch sheets

Done: the jab (`lightAttack`, 3 frames), the uppercut (`uppercut`, 4 frames) and the low crouch idle (`crouchIdle`, 2 frames). The crouch idle is the reference for the three sheets still to redraw: the same low crouch, hips at knee height, the head the same small size as idle.

Only these three still need art. Use the base look and row rules at the top of this file.

> **Crouch enter** (`crouchEnter`, 2 frames): Frames 1 to 2 in one row, matching the crouch idle. Frame 1 a half squat, hips about halfway down, the guitar still held at the chest. Frame 2 the full low crouch exactly as the crouch idle: hips at knee height, guitar across the thighs, the head at the same low height.

> **Crouch exit** (`crouchExit`, 2 frames): Frames 1 to 2 in one row, matching the crouch idle. Frame 1 the full crouch pushing up, hips rising to a half squat, guitar still across the thighs. Frame 2 back to standing, the guitar swinging back to the chest.

> **Crouch attack** (`crouchLight`, 3 frames): Frames 1 to 3 in one row, matching the crouch idle. Frame 1 the full crouch, guitar across the thighs. Frame 2 a low guitar swing from the crouch, the guitar head swept low across the body. Frame 3 the swing finished, a small white impact spark at the end of the swing, still in the low crouch.

## Round 6: slams, jump-ins and the missing states

Wired this round with existing art (no new sheets): back special ↓← X = `coinPunch` (Unemployed); special ↓→ X = `guitarStrike`; jump-ins ↑ A = `uppercut`, ↑ B = `lightAttack2`, ↑ X = `jumpKick`; grab then B = driver slam (`guitarStrike` art); grab then X = powerbomb (`bonfire` art). The two slams use stand-in art until their own sheets below are drawn.

Only Phil is in these frames: the victim is drawn by the slam pose table, so keep Phil alone.

> **Powerbomb** (`slamPowerbomb`, 4 frames): Frames 1 to 4 in one row. Frame 1 squatted low, arms open as if hooking someone. Frame 2 standing up, arms lifting. Frame 3 arms straight up overhead, the guitar hanging on its strap behind him. Frame 4 bent forward, arms swinging down in front.

> **Driver slam** (`slamDriver`, 3 frames): Frames 1 to 3 in one row. Frame 1 the guitar held overhead in both hands. Frame 2 the guitar at full height. Frame 3 the guitar driven down in front, knees bent.

The ultimate (Arrows) is rebuilt to this spec, so these four replace the old 14-frame Arrows row:

> **Lock-in** (`ultLock`, 2 frames): Frames 1 to 2 in one row. Frame 1 the back dash finishing, feet planted, a pink-red energy bow appearing in his left hand. Frame 2 standing locked in place, bow held level, guitar slung back on his shoulder.

> **Aim** (`ultAim`, 3 frames): Frames 1 to 3 in one row, the same stance as lock-in, the pink-red energy bow raised. Frame 1 aiming low, bow angled toward the floor. Frame 2 aiming mid, bow level. Frame 3 aiming high, bow tilted up.

> **Fire** (`ultFire`, 3 frames): Frames 1 to 3 in one row. Frame 1 the bow string drawn back, a pink-red glow along the bow. Frame 2 the arrow leaving, the bow snapped forward. Frame 3 recoil, bow lowered, the glow fading.

> **Arrow** (`arrow`, 1 frame): A single pink-red energy arrow pointing right, a glowing shaft with a bright head and a faint white core, about 80 px long, on the green background. The engine rotates it to the aim, so draw it level.

Missing states the engine asks for that have no sheet yet (each one shows the idle pose until drawn):

> **Block** (`block`, 2 frames): Frames 1 to 2 in one row. Guitar held up across the chest like a shield, both arms braced, knees slightly bent. Frame 2 the same with a small shake.

> **Run** (`run`, 4 frames): Frames 1 to 4 in one row. A run, body leaning forward, guitar bouncing on its strap, feet on one baseline.

> **Rising** (`jumpStart`, 2 frames): Frames 1 to 2 in one row. Rising fast off the ground, knees tucked, guitar on its strap behind him.

> **Dash kick** (`sweep`, 2 frames): Frames 1 to 2 in one row. Frame 1 leaning into a dash, one leg sweeping low. Frame 2 full extension, low and flat to the floor.

> **Third jab** (`lightAttack3`, 3 frames): Frames 1 to 3 in one row. Frame 1 ready, guitar held by the neck. Frame 2 a quick jab out. Frame 3 full extension, a small white spark at the guitar head.

> **Tag out** (`tagOut`, 2 frames): Frames 1 to 2 in one row. Phil jogs back toward the bench, guitar on the strap, looking back over his shoulder.

> **Tag in** (`tagIn`, 2 frames): Frames 1 to 2 in one row. Phil runs in, guitar swinging on its strap, ending in a stance.

Already in this file: down, knockdown, getUp, victory, taunt, tauntB, heavyAttack, hitHeavy (knockback), jumpAttack (air attack), guitar smash and turn around.

## Wiring later

Phil is still locked on the select screen. The normals, specials, back special, jump-ins and slams are bound in `moves.js` (`PHIL_MOVES`, `PHIL_SPECIALS`, `BACK_SPECIALS`, `PHIL_JUMPINS`) and `fighter.js` (the carry menu). Not drawn yet: the sheets above, the old ultimate row (replaced by the four ultimate rows), and the down and knockdown rows.

## Round 11: strum (Phil), the pump guy and fireball (Cum and Stay), and the Cum and Stay background

Wired later: the strum replaces `jumpLight` (the air light, now on the crouch art). The pump guy and fireball are for the Cum and Stay level, which is not built yet. Already in this file, not repeated: heavy attack (`heavyAttack`, row 13), knockdown (`knockdown`, 2 frames) and driver slam (`slamDriver`, 3 frames).

### Strum, air light (`jumpLight`, 3 frames, **new**, replaces the crouch art)

> **Strum** (`jumpLight`, 3 frames): Frames 1 to 3 in one row. Phil in the air, knees bent, the same crouched pose as the crouch art, the guitar across his body on its strap. His strumming hand (his right) sweeps across the body of the guitar: frame 1 the hand up near the bridge, frame 2 the hand mid-sweep, frame 3 the hand low by the sound hole. His other hand holds the neck, the same in every frame. Only the strumming arm moves.

### Pump guy, Cum and Stay level (`pumpGuy`, 4 frames, **new**, not Phil)

Not Phil, so do not use the base look. Use the row rules and this:

> Pixel-art bystander, full body, side view facing right, the same pixel scale as Phil: a standing figure about 222 px tall in a 232 px row. A gas station customer, a man in a grey work jacket and a cap, a cigarette between two fingers. One horizontal row of 4 frames. Frame 1 standing at the pump, the nozzle in his car's fuel door, watching the tank fill, looking across the lane. Frame 2 the cigarette up at his lips. Frame 3 the cigarette falling from his fingers, his head turning down toward the pump. Frame 4 stepping back from the pump, eyes wide, leaning away.

### Fireball hazard, Cum and Stay level (`fireball`, 4 frames, **new**, not Phil)

> One horizontal row of 4 frames on the solid #00FF00 green background, no figure. A fireball rolling low and fast along the floor from the foot of a gas pump: a ball of orange and yellow flame with a dark red core and a trail of sparks, about 90 px across, drawn facing right. Frame 1 flame just spilling out of the pump's base. Frame 2 the full ball. Frame 3 the ball stretched into a streak. Frame 4 the full ball with a longer trail. It loops, so frame 4 must lead back into frame 1.

### Cum and Stay level, the background (not Phil)

> Side-view pixel-art stage background, 1024 by 576 px, a gas station forecourt at night. A wide, open fight lane in the concrete lot in front of the store front, with no cars and nothing parked. On the right, the store front: a glass front with lit windows, shelves visible through the glass, and a red and white sign reading CUM AND STAY above the doors. On the left, two gas pump islands under a flat white canopy with fluorescent lights, pumps in fire-engine red with hoses hanging. The lot is concrete with one faint painted line. A dark sky with a few stars and a tall light pole. The bottom 80 px is the fight floor: the floor line sits at y 496, so the lot's near edge is there. Leave the middle of the lot open for fighting. Palette: night blues, sodium orange, fluorescent white, fire-engine red.

### Air punch, air light alternative (`jumpPunch`, 3 frames, **new**)

Use this instead of the strum if the air light should punch rather than strum. The engine has no `jumpPunch` wiring yet; it would replace the `jumpLight` art on the air light.

> **Air punch** (`jumpPunch`, 3 frames): Frames 1 to 3 in one row. Phil in the air, knees tucked, feet off the floor, the guitar slung behind him on its strap. Frame 1 the right fist pulled back by his shoulder. Frame 2 the right fist punched straight out in front, arm fully extended, body leaning into it. Frame 3 the arm pulling back, the body still in the air. No sparks and no white speed lines: the loader drops near-white pixels.

## Round 12: the combo chain (second and third kicks, three heavy enders)

Phil's combos follow the J.E.D. rules. Punches are jab then uppercut (PP). Kicks are back kicks, so every kick goes behind him. These are the second and third kicks and the three heavy enders. Use the base look and row rules at the top of this file. The sheet names are placeholders until the engine is wired.

### Back kick, second hit (`philKick2`, 3 frames, combo K, K)

> Frames 1 to 3 in one row: Phil's second back kick, following the first. Frame 1 the back leg pulled in under him after the first kick, weight on the front foot, the guitar held across the chest. Frame 2 the back leg kicked straight out behind him, body leaning forward, the guitar held out in front. Frame 3 the leg pulling back in, the heel tucked under him, ready to strike again. The kick leg is always behind him, never in front.

### Spinning back kick, third hit (`philKick3`, 4 frames, combo K, K, K)

> Frames 1 to 4 in one row: Phil's spinning back kick, the third kick. Frame 1 the back leg winding up, the guitar held across the chest. Frame 2 his body turning over the front leg, the back leg swinging round. Frame 3 full extension, the back leg straight out behind him, a small white impact spark at the heel. Frame 4 the leg pulling in and back to stance. The kick leg is always behind him, never in front.

### Headbutt, PPH heavy ender (`philHeadbutt`, 4 frames, combo P, P, then H)

> Frames 1 to 4 in one row: Phil's headbutt, after the uppercut. Frame 1 head pulled back, chest out, the guitar hanging on its strap behind him. Frame 2 leaning in, the head driving forward at chest height. Frame 3 the headbutt lands, a small white impact spark at the forehead, his body jerking back. Frame 4 recovering, back upright, the guitar swinging back to the chest.

### Shoulder charge, PKH heavy ender (`philShoulder`, 3 frames, combo P, K, then H)

> Frames 1 to 3 in one row: Phil's shoulder charge, after a jab and a kick. Frame 1 crouched low, shoulder dropped, the guitar held across the chest. Frame 2 driving forward, body tilted into the charge, shoulder first, feet pushing off. Frame 3 at full lean, a small white impact spark at the shoulder, feet skidding on the floor.

### Heel stomp, KKH heavy ender (`philHeelStomp`, 3 frames, combo K, K, then H)

> Frames 1 to 3 in one row: Phil's heel stomp, after two back kicks. Frame 1 the front leg lifted high, knee up, the guitar held across the chest. Frame 2 the heel driving down toward the floor in front of him, body leaning back. Frame 3 landed on the stomp, a small burst of white dust at the heel, the guitar swinging on its strap.

*Check:* the second and third kicks and the three enders are my picks for Phil's kit. Say if you want a different move for any of them. The frame counts (3, 4, 4, 3, 3) are mine too. The engine's sweep sheet (his dash kick) could stand in for `philKick2` if you'd rather reuse art.
