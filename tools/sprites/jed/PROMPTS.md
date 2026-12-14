# J.E.D.: sprite prompts and the riverboat level

J.E.D., "The Low End Legend" (The Slow Retreat faction). Groove fighter and lead guitarist. Straightforward and borderline rude; loud, laughs at his own jokes, and spills beer on you. Likes 90s punk, the kind of band that plays in a basement with a hand-painted sign. Winning quote: "Let me be free." Card tagline: "Raise hell. Spill beer. Smack gear." Locked "coming soon" on the select screen (`LOCKED_FIGHTERS` in `CharacterSelect.jsx`) until his sheets are wired. Row names, frame counts and move examples come from the J.E.D. sprite sheet template (attached 2026-12-14).

## Read first: where the sources disagree

- **Frame size.** The template says 128×128 per frame with a bottom-centre anchor. The working pipeline (HANDOFF.md) uses one green-screen row per animation, cut by `scut.py`, with a standing fighter about 222 px tall in a 232 px row. These prompts follow the pipeline, as Phil's and Buddy's do. Tell me if you want 128 px frames instead.
- **Look source.** The full-body reference sprite is the look: outfit, hair, glasses, beard, shoes and palette. The sheet's move examples are for poses and effects only.
- **Guitar.** The weapon is the gold Les Paul Custom, in every frame of every sheet. The sheet template shows a gold-top Les Paul, and the card says Les Paul; the Custom spec is from the user.
- **Frame counts.** A few template rows show more thumbnails than their labels. These prompts use the labels.
- **Ultimate input.** The template's text for Southern Draw is hard to read. It is written here as ← ← ↓ ↓ ↓ ↘ → → + P + K. Confirm it.
- **Spinning backhand.** Not in the template. Asked for in chat: a spinning back hand. Its input is a suggestion (↓↘→ + K), since J.E.D.'s other specials use ↓↘→ + P and ↓↙← + K.

## Base look (goes at the top of every prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the J.E.D. full-body reference sprite and the J.E.D. sprite sheet template. J.E.D.: a heavy, broad-shouldered rocker with short red-brown hair, a full ginger beard and a scowl. Silver-framed sunglasses with dark lenses. Sleeveless black shirt with three white up-arrows printed on the front. Frayed denim cutoff shorts with a short silver chain hanging from one front pocket. Black high-top canvas sneakers with white toes and white soles. Tattoos on both upper arms: a riverboat with smokestacks on one arm and a skull and crossbones on the other, and a small anchor on one forearm. Black studded wristbands. Tan skin with a red sunburn tone on the arms and face. A gold Les Paul Custom electric guitar on a black strap across the chest: gold finish, gold hardware, black-white-black multi-ply binding on the body and neck, and crown inlays on the ebony fretboard. The same guitar in every frame. Palette: black, denim blue, ginger red, tan skin, gold guitar, silver frames, white arrow prints. Effects in red (the scream and the sonic rings), tan-brown (the beer puddle), gold (the stun stars) and white (impact sparks).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The shirt, sunglasses, shorts, tattoos and guitar look identical in every frame. The guitar is in his hands or on its strap in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Sheets

Standing figure about 222 px tall in a 232 px row. Each section gives the engine sheet name, the template row and the frame count, then the prompt to send after the base look and row rules.

### Idle (`idle`, template row 01, 4 frames)

> Frames 1 to 4 in one row: a loose, cocky stance, weight on one leg. The gold Les Paul Custom held low across his body in both hands, the neck pointing forward to the right, the body at his hip. A slight bob and strum: the strumming hand stays at the bridge, and only the body bobs. 4 frames that loop cleanly.

### Walk (`walk`, template row 02, 6 frames)

> Frames 1 to 6 in one row: one full walking cycle, a swagger. The guitar hangs on its strap across his chest, arms swinging loosely, feet on one baseline. 6 frames that loop cleanly.

### Jump (`jumpAir`, template row 03, 3 frames)

> Frames 1 to 3 in one row: frame 1 rising from a crouch, knees bent. Frame 2 at the top of the jump, knees tucked, the guitar swung behind him on its strap. Frame 3 coming down, legs reaching for the floor. Feet not on the ground in frames 2 and 3.

### Hurt (`hitLight`, template row 04, 2 frames)

> Frames 1 to 2 in one row: frame 1 head snapping back, sunglasses knocked crooked, the guitar pulled back on its strap. Frame 2 recovering, one hand to the chest, the guitar swinging back to the front.

### Crouch enter (`crouchEnter`, template row 05, 2 frames)

> Frames 1 to 2 in one row: frame 1 knees bending and hips dropping, one hand on the guitar neck. Frame 2 the low crouch reached, both knees bent, the guitar held across the thighs.

*Check:* the crouch must read low. The head sits about 60 to 65 percent of his standing height, with the hips at knee height, as in the Phil prompts.

### Crouch idle (`crouchIdle`, template row 06, 2 frames)

> Frames 1 to 2 in one row: the low crouch held with a slight breathing bob, hips at knee height, guitar across the knees. The head stays at the same low height in both frames. 2 frames that loop cleanly.

### Crouch exit (`crouchExit`, template row 07, 2 frames)

> Frames 1 to 2 in one row: frame 1 pushing up out of the crouch, hips rising to a half squat. Frame 2 standing again, the guitar swinging back to the chest.

### Crouch attack (`crouchLight`, template row 08, 3 frames)

> Frames 1 to 3 in one row: frame 1 the low crouch, guitar held across the thighs. Frame 2 a low guitar swing forward. Frame 3 the swing at full extension, low to the floor, a small white impact spark at the guitar body. The head stays low in every frame.

### Dash (`dash`, template row 09, 6 frames)

> Frames 1 to 6 in one row: a forward dash. Body leaning into it, legs pumping, the guitar bouncing on its strap, a few grey motion lines behind his heels. Feet on one baseline except during the dash strides.

### Light attack (`lightAttack`, template row 10, 3 frames)

> Frames 1 to 3 in one row: a quick guitar strike. Frame 1 ready, the guitar held up by the neck. Frame 2 the guitar swung out in a short strike. Frame 3 at full extension with a small white impact spark at the guitar head.

### Medium attack (`lightAttack2`, template row 11, 3 frames)

> Frames 1 to 3 in one row: a wider guitar swing. Frame 1 wind-up, guitar drawn back. Frame 2 the guitar arcing across. Frame 3 at full extension with a white impact spark at the guitar body.

### Heavy attack (`heavyAttack`, template row 12, 3 frames)

> Frames 1 to 3 in one row: an overhead guitar chop. Frame 1 guitar raised over the shoulder. Frame 2 the guitar coming down. Frame 3 at impact with a small white spark and a puff of dust at the floor.

### Guitar smash (`guitarSmash`, template row 13, 4 frames, **new**)

> Frames 1 to 4 in one row: a big guitar smash. Frame 1 the guitar raised high over his head. Frame 2 mid-swing. Frame 3 the guitar driven down toward the floor, a burst of white sparks at impact. Frame 4 recovering, the guitar lifted back up. The guitar stays whole in every frame.

*Check:* the template row shows a smash but does not say whether the guitar breaks. This prompt keeps it whole. Say if it should break.

### Air attack (`jumpAttack`, template row 14, 3 frames)

> Frames 1 to 3 in one row: an airborne guitar swing. Frame 1 leaping with the guitar raised. Frame 2 swinging it down mid-air. Frame 3 landing as the swing hits, a small white spark at the guitar.

### Taunt, laugh (`taunt`, template row 15, 4 frames)

> Frames 1 to 4 in one row: a taunt, laughing at the opponent. Head back, mouth wide open, one hand on the guitar neck, a small bob through the four frames.

### Taunt, point (`tauntB`, template row 16, 4 frames)

> Frames 1 to 4 in one row: a taunt, pointing. The guitar held in one hand, the other arm pointing straight forward, chin up, sunglasses on, a small step through the four frames.

### Special 1: Profane Humor (`profaneHumor`, template row 17, 6 frames, ↓↘→ + P)

> Frames 1 to 6 in one row: J.E.D. points and laughs at the opponent. Frame 1 turning toward the opponent. Frames 2 to 3 the arm out, one finger pointing. Frames 4 to 5 head back, laughing, guitar held out to the side. Frame 6 pointing again. Small gold stun stars appear around the opponent's head in frames 5 and 6 only, drawn as a separate effect.

*Wiring later:* the stars are a separate effect, not part of the figure. The template says the move stuns; the stun timing is not set yet.

### Special 2: Muddy Rails (`muddyRails`, template row 18, 8 frames, ↓↙← + K)

> Frames 1 to 8 in one row: J.E.D. drinks a beer and spits it on the floor. Frames 1 to 2 raising a tall can to his lips, drinking. Frames 3 to 4 spitting, the stream arcing down to the floor. Frames 5 to 6 the can tossed aside, both hands free. Frames 7 to 8 a spreading tan-brown puddle of beer on the floor, with a small splash and a few gold sparkles. The guitar stays on its strap.

*Wiring later:* the puddle is a separate effect, not part of the figure, and it lasts 5 seconds. A fighter who touches it is knocked back.

### Ultimate: Southern Draw (`southernDraw`, template row 19, 10 frames, ← ← ↓ ↓ ↓ ↘ → → + P + K)

> Frames 1 to 10 in one row: J.E.D. screams at the opponent, then swings his guitar and bonks them. Frames 1 to 3 he leans in, mouth wide, screaming, with thin red sonic rings spreading out from his mouth. Frames 4 to 6 he swings the Les Paul back over his shoulder, feet planted. Frames 7 to 8 the guitar swung through. Frames 9 to 10 the guitar hits, a burst of red and white impact at the guitar head.

*Wiring later:* the sonic rings and the impact burst are separate effects. The scream stuns, and the swing knocks back hard.

### Spinning backhand (`spinningBackhand`, 6 frames, **new**, suggested input ↓↘→ + K)

> Frames 1 to 6 in one row: J.E.D.'s spinning backhand. Frame 1 a wind-up, body turned away from the opponent, the right arm drawn back across the chest, the guitar on its strap behind him. Frame 2 the spin starting, hips turning, the right arm starting to swing out. Frame 3 mid-spin, his back half turned to the camera, the right arm out flat at head height with the back of the hand leading. Frame 4 completing the spin, the arm sweeping through at chest height, a small white impact spark on the back of the hand. Frame 5 landed after the spin, arm extended, feet planted. Frame 6 recovering to a stance. The guitar stays on its strap in every frame.

*Wiring later:* a moving hitbox on frames 3 and 4, like Phil's Psycho Crusher. The spark is the impact on frame 4.

### Turn around (`turn`, template extra row, 4 frames, **new**)

> Frames 1 to 4 in one row: turning from facing right to facing left. Feet pivot in place, the guitar swings across the body on its strap, the figure stays the same scale in every frame.

### Knockback (`hitHeavy`, template row 20, 4 frames)

> Frames 1 to 4 in one row: knocked back. Frames 1 to 2 body arching backward, the sunglasses flying off, guitar flung back on its strap. Frame 3 at the furthest point. Frame 4 landing on the heels, one hand touching the floor.

### Get up (`getUp`, template row 21, 4 frames)

> Frames 1 to 4 in one row: getting up off the floor. Frame 1 on his back. Frame 2 rolling onto one side. Frame 3 on one knee with the guitar held across him. Frame 4 standing again.

### Victory (`victory`, template row 22, 4 frames)

> Frames 1 to 4 in one row: a victory pose. A rock stance, the guitar raised over his head, a loud cheer and bob, ending on the guitar held high.

## Suggested rows (not in the template, the engine needs them)

### Down (`down`, 2 frames)

> Frames 1 to 2 in one row: lying on his back on the floor, guitar beside him. Frame 2 a small shift, still flat on the floor.

### Knockdown (`knockdown`, 2 frames)

> Frames 1 to 2 in one row: knocked off his feet, body falling backward with the guitar flying up on its strap. Frame 2 landed flat on the floor with the guitar beside him.

## Not written yet

Phil's kit also has a jab and uppercut combo, a head stomp and back kicks. J.E.D.'s moves are similar in shape, but these are not written. Say if you want them.

## J.E.D. level: the riverboat deck

Stage id `riverboat` (not built yet). The level is J.E.D.'s home ground: a steamboat deck on a night river, with the stencilled arrows of his shirt on the cabin wall and punk flyers on a post.

### Riverboat deck, the background

> Side-view pixel-art stage background, 1024 by 576 px, the main deck of a steamboat on a wide river at night. The deck is wooden planks running across the whole width, worn and scuffed, with a dark metal rail along the back. On the left, the boat's white two-storey cabin with a row of lit windows and a striped awning over the doors. Stacked beer kegs and a coil of rope against the cabin wall. On the right, the big paddle wheel housing with its red-painted paddles half in the water, and a black smokestack trailing a thin grey plume. Behind the rail, the dark river with a moon-streaked surface, and a far shore of low trees with a few town lights. On the cabin wall, a large three-arrow stencil in white spray paint, all three arrows pointing up. On a support post, a couple of faded 90s punk flyers and stickers, with no text on them. Hanging lanterns with warm light. The bottom 80 px is the deck: the floor line sits at y 496, so the deck's near edge is there. Leave the middle of the deck open for fighting. No people in the scene. Palette: night blues, warm lantern orange, white cabin paint, red paddles, wood browns.

## Wiring later

J.E.D. is still locked on the select screen. Unlock him once the sheets are wired, the same way Phil was (Round 9b in HANDOFF.md). His normals, specials and ultimate need `JED_MOVES` in `moves.js`, and the spinning backhand needs a hitbox on frames 3 and 4. The riverboat needs its background art and a stage file.

## Riverboat hazard: the spinning paddle wheel

The approved riverboat background (attached 2026-12-14) has the paddle wheel painted in. It sits over the rail and the water, so it cannot be cut out cleanly. The wheel needs its own sprite, drawn over a background with the wheel removed.

Design, suggested (numbers are placeholders, to be tuned by feel): the wheel turns all the time and gives no warning. Its paddles sweep the deck in front of the wheel. A paddle that touches a standing fighter hits them with knockback toward the middle of the deck. The splash plays under the paddles at the waterline.

### Paddle wheel, spinning (`paddleWheel`, 6 frames, **new**)

> One horizontal row of 6 frames on solid flat #00FF00 green, no ground, no shadow. A riverboat paddle wheel seen from the side, face-on: an iron rim with rust spots, six flat red wooden paddle boards, each one sticking straight out past the rim like a paddle, spaced evenly around it, and a grey hub at the centre. No spokes, no wheel handles, no knobs on the rim: this is a paddle wheel, not a ship's helm. The same wheel as the approved riverboat background: rust-spotted grey housing, red paddle boards. Each frame is the same wheel turned a further 10 degrees clockwise than the frame before: frame 1 at 0 degrees, frame 2 at 10, frame 3 at 20, frame 4 at 30, frame 5 at 40, frame 6 at 50. Frame 6 leads back into frame 1, because 60 degrees is one paddle spacing, so the loop is seamless. The wheel is the same size in every frame, centred in a 256 px cell, about 240 px across. Pixel art, the same pixel scale as the stage. No water, no splash, no deck, no text.

### Splash at the paddles' waterline (`paddleSplash`, 4 frames, **new**)

> One horizontal row of 4 frames on solid flat #00FF00 green, no wheel. White and pale-blue water splash at the waterline, spray flicking up and falling back, about 200 px wide by 90 px tall per frame, in the same pixel-art style. Frame 1 a low splash. Frame 2 the spray rising. Frame 3 the biggest spray, with droplets flying. Frame 4 the spray falling back. Frame 4 leads back into frame 1, so it loops.

### Riverboat deck, the background without the wheel

The approved background with the paddle wheel and its splash removed. Everything else stays the same.

> Side-view pixel-art stage background, 1024 by 576 px, the main deck of a steamboat on a wide river at night. The deck is wooden planks running across the whole width, worn and scuffed, with a dark metal rail along the back. On the left, the boat's white two-storey cabin with a row of lit windows and a striped awning over the doors. Stacked beer kegs and a coil of rope against the cabin wall. On the right, the open river behind the rail, the rail continuing to the right edge of the stage, and a far shore of low trees with a few town lights. The space where a paddle wheel would sit is empty water and open river: no wheel, no splash. On the cabin wall, a large three-arrow stencil in white spray paint, all three arrows pointing up. On a support post, a couple of faded 90s punk flyers and stickers, with no text on them. Hanging lanterns with warm light. The bottom 80 px is the deck: the floor line sits at y 496. Leave the middle of the deck open for fighting. No people in the scene. Palette: night blues, warm lantern orange, white cabin paint, red and grey metal, wood browns.

*Wiring later:* the wheel is drawn over the deck at its own place, and the splash is drawn under the paddles. The stage needs its hazard code (the spin and the paddle hit) and the wheel-free background, after the art is in.
