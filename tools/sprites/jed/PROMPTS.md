# J.E.D.: sprite prompts and the riverboat level

J.E.D., "The Punk Rock Legend" (The Slow Retreat faction). Groove fighter and lead guitarist. Straightforward and borderline rude; loud, laughs at his own jokes, and spills beer on you. Likes 90s punk, the kind of band that plays in a basement with a hand-painted sign. Winning quote: "Let me be free." Card tagline: "Raise hell. Spill beer. Smack gear." Unlocked on the select screen (`LOCKED_FIGHTERS` in `CharacterSelect.jsx`) once his sheets were wired (Dec 14). Row names, frame counts and move examples come from the J.E.D. sprite sheet template (attached 2026-12-14).

## Read first: where the sources disagree

- **Frame size.** The template says 128×128 per frame with a bottom-centre anchor. The working pipeline (HANDOFF.md) uses one green-screen row per animation, cut by `scut.py`, with a standing fighter about 222 px tall in a 232 px row. These prompts follow the pipeline, as Phil's and Buddy's do. Tell me if you want 128 px frames instead.
- **Look source.** The full-body reference sprite is the look: outfit, hair, glasses, beard, shoes and palette. The sheet's move examples are for poses and effects only.
- **Guitar.** The weapon is the gold Les Paul Custom, in every frame of every sheet. The sheet template shows a gold-top Les Paul, and the card says Les Paul; the Custom spec is from the user.
- **Frame counts.** A few template rows show more thumbnails than their labels. These prompts use the labels.
- **Ultimate input.** The template's text for Southern Draw is hard to read. The game fires Southern Draw on Q with a full meter, so no input is written into the art.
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

### Ultimate: Southern Draw (`southernDraw`, template row 19, 10 frames, ultimate on Q with a full meter)

> Frames 1 to 10 in one row: J.E.D. screams at the opponent, then swings his guitar and bonks them. Frames 1 to 3 he leans in, mouth wide, screaming, with thin red sonic rings spreading out from his mouth. Frames 4 to 6 he swings the Les Paul back over his shoulder, feet planted. Frames 7 to 8 the guitar swung through. Frames 9 to 10 the guitar hits, a burst of red and white impact at the guitar head.

*Wiring (built):* the scream is frames 1 to 3. Its hit lands as frame 4 starts (tick 18) and drops the foe to their knees. The cinematic then holds him on frame 4 for a moment, and the solo uses the tauntB pose. Frames 5 to 10 are not shown in the new flow; keep them or trim them later. The sonic rings and the impact burst are separate effects, and they are not built.

### Beer smash, Southern Draw finisher (`beerSmash`, 4 frames, **new**)

> Frames 1 to 4 in one row: J.E.D. drinks a beer, then smashes the can on his own head. Frame 1 he lifts a silver beer can with a red label to his mouth in his right hand, the guitar on its strap across his chest. Frame 2 he tips his head back and drinks, the can tilted up, a little tan-brown foam at his lips. Frame 3 he flings the empty can up and raises that arm over his head, the can at the top of its arc. Frame 4 the can comes down hard on the top of his own head, a burst of tan-brown foam and white impact sparks around his head, his eyes squeezed shut and his face in a grin. The guitar stays on its strap in every frame.

*Wired:* the finisher plays this sheet (`beerSmash`, 8 ticks a frame). The can is part of the figure's art, and the foam and sparks are drawn into the sheet.

### Yellow bolt, Southern Draw projectile (`southernBolt`, 3 frames, **new**)

> One horizontal row of 3 frames on solid flat #00FF00 green, no figure. One jagged yellow lightning bolt, the kind of zigzag a guitar's feedback makes: a bright yellow bolt with a white-hot core and a thin gold glow, about 56 px wide and 44 px tall in every frame. Frame 1 the bolt in a tight zigzag. Frame 2 the same bolt re-jagged, a little longer, the tips split with small white sparks. Frame 3 a third zigzag, the glow brighter. The bolt is one shape, not a swarm. No ground, no shadow, no trail, no text. Frame 3 leads back into frame 1, so it flickers.

*Wired:* each bolt is a separate projectile, not part of the figure. It's the `southernBolt` sheet, turned to lie along its travel and drawn 96 px wide. The hitbox stays 56 by 44, and the sheet loops.

### Jedro Driver, → → + B (`psychoDriver`, 5 frames, wired)

> Frames 1 to 5 in one row: J.E.D.'s psycho driver, a flying dive forward. Frame 1 a low crouch, the knees bent and the body coiled, the guitar swung back behind his shoulder on its strap. Frame 2 he launches forward, the body low and flat, the head and shoulder leading, the arms pulled in. Frame 3 mid-dive, the body almost horizontal and head first, the Les Paul swinging out to the side. Frame 4 the dive at its hardest, the head and shoulder driving through at the opponent's height, a small white impact spark at the front of the head. Frame 5 the landing, feet skidding, the body still low, the guitar across the chest.

*Wired:* frame 3 turns him in toward the opponent, and the box goes live on the same tick (8 after the press, through frames 3 to 5). The spark on frame 4 is the hit. The input is → → + B, the forward-forward slot that Feedback uses for K. Crouch + B stays the low chop. The move is called the Jedro Driver; its code key stays `psychoDriver`.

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

## Heavy enders (combo sheets)

Each one finishes a three-press combo. The heavy comes last, so these are not in the template.

### Windmill, PKH heavy ender (`jedWindmill`, 4 frames, combo P, K, then H)

> Frames 1 to 4 in one row: a guitar windmill. Frame 1 the guitar raised behind his head by the neck, body twisting to the back. Frame 2 the guitar swung level across the front of him, arms out. Frame 3 the guitar low at the bottom of a full circle, a burst of white sparks at the front of the swing. Frame 4 the guitar back up over his shoulder, recovering. The guitar stays whole in every frame.

*Check:* the 4 frames and this look are my picks, since the earlier prompt is not on file. Say if it should differ.

### Low slam, KKH heavy ender (`jedLowSlam`, 3 frames, combo K, K, then H)

> Frames 1 to 3 in one row: a standing low slam. Frame 1 standing, the guitar held by the neck low at his side, knees bent. Frame 2 the guitar swept low across the floor in front of him, body leaning forward, the guitar head close to the floor. Frame 3 the guitar hits the floor, a burst of white sparks and a small tan dust puff at the strike, back upright. The guitar stays whole in every frame.

*Check:* this is the standing version, since the low chop (`crouchHeavy`) already uses the crouch. The 3 frames are my pick, as above.

## Grabs (grab, carry, throw)

The grab sheets were missing from the list. The engine already plays these names: the grab move (all three stances use one sheet), the carry while he walks with a foe, and the throw. Until they are cut, he shows his jab art for the grab and the throw, and the jab art again while carrying. The engine draws the foe, so these sheets show J.E.D. only.

### Grab, all stances (`grab`, 3 frames)

> Frames 1 to 3 in one row: J.E.D. grabs. Frame 1 the guitar swung round behind his back on its strap, both arms reaching forward, palms open. Frame 2 the hands closing on the foe's arms, body leaning in, knees bent. Frame 3 the hands locked, body dropped and pulling in, weight back. The guitar stays on its strap behind him in every frame.

*Check:* the 3 frames are my pick. The guitar goes behind his back so both hands are free. This one sheet serves the standing, crouch and air grabs. Say if you want the guitar in his hands instead.

### Carry (`carry`, 4 frames, loops while he walks with a foe)

> Frames 1 to 4 in one row: J.E.D. walks with a foe slung over one shoulder, a walk cycle. Frame 1 the front leg forward, one arm bent up and holding the foe's legs at his hip, the guitar on its strap behind his back. Frame 2 the legs passing under him, body upright. Frame 3 the back leg forward, the arm still holding the foe's legs. Frame 4 the legs passing under him again, body upright. Keep the shoulder the foe sits on clear, since the game draws the foe there.

*Check:* the game puts the foe over the shoulder by default, so the sheet leaves that shoulder open. The 4 frames loop, as Phil's and Stan's carries do.

### Throw (`throw`, 4 frames)

> Frames 1 to 4 in one row: J.E.D. throws the foe. Frame 1 the foe held in close, arms braced, knees bending. Frame 2 the body twisting to one side, the arms swinging up and back. Frame 3 the arms thrown forward at full reach, the release, a burst of white sparks at the hands. Frame 4 recovering, arms out in front, the guitar back on its strap. The guitar stays whole in every frame.

*Check:* the 4 frames are my pick, with the release on frame 3. Say if the release should land on another frame.

### Guitar slam, B while carrying (`jedSlam`, 4 frames)

> Frames 1 to 4 in one row: J.E.D. slams a foe he is carrying. The sheet shows J.E.D. only, with no foe in the art. Frame 1 knees bent, both arms up at shoulder height as if holding a body there. Frame 2 arms straight up overhead, body braced. Frame 3 arms swinging down in front of him, body bending forward, a burst of white sparks and a small tan dust puff at the floor in front of his feet. Frame 4 back upright, arms out. The guitar stays on its strap and whole in every frame.

*Check:* the impact lands on frame 3, when he drives the foe down. The game draws the foe, so leave the space over his shoulder and in front of him clear.

### Back suplex, Y while carrying (`jedSupplex`, 4 frames)

> Frames 1 to 4 in one row: J.E.D. suplexes a foe he is carrying. The sheet shows J.E.D. only, with no foe in the art. Frame 1 knees bent low, arms hooked low in front of him as if under a foe's waist. Frame 2 standing up, arms lifted at the waist, the back starting to arch. Frame 3 arched right back, arms straight up and over his head. Frame 4 falling back onto the floor behind him, the body bent over, a burst of white sparks and a small tan dust puff at the landing spot behind his heels. The guitar stays on its strap in every frame.

*Check:* the foe lands just before frame 4 starts, so the sparks and dust belong in frame 4. The game draws the foe, so leave the space over his head and behind him clear.

## Tags (tag in, tag out)

Until these are cut, a tag shows his idle art. The engine plays tag out for 18 ticks as he hops back to the bench, and tag in for the 14-tick run in from off-screen. Both sheets show J.E.D. only, as the other sheets do.

### Tag in (`tagIn`, 3 frames)

> Frames 1 to 3 in one row: J.E.D. runs in to take the fight. The sheet shows J.E.D. only. Frame 1 leaning forward mid-stride, the front leg reaching, the guitar swinging back on its strap. Frame 2 a full stride, arms pumping, the guitar bouncing on its strap. Frame 3 skidding to a stop in a fighting stance, knees bent, fists up, the guitar swung forward on its strap.

*Check:* the engine draws a speed trail behind him during the run, so keep speed lines out of the art. He runs toward the right, so the figure faces right.

### Tag out (`tagOut`, 3 frames)

> Frames 1 to 3 in one row: J.E.D. hops back off the stage to his bench. The sheet shows J.E.D. only. Frame 1 knees bending for the push-off, arms swinging back. Frame 2 airborne at the top of the hop, body leaning back, arms out for balance, the guitar on its strap swinging up. Frame 3 landing back on his heels, knees bent, hands up in a guard, still facing the foe.

*Check:* the engine does not turn him, so he keeps facing the foe while he goes out. The hop is one arc over the 18 ticks, with frame 2 at the top.

## Suggested rows (not in the template, the engine needs them)

### Down (`down`, 2 frames)

> Frames 1 to 2 in one row: lying on his back on the floor, guitar beside him. Frame 2 a small shift, still flat on the floor.

### Knockdown (`knockdown`, 2 frames)

> Frames 1 to 2 in one row: knocked off his feet, body falling backward with the guitar flying up on its strap. Frame 2 landed flat on the floor with the guitar beside him.

## Not written yet

Phil's kit also has a jab and uppercut combo, a head stomp and back kicks. J.E.D.'s moves are similar in shape, but these are not written. Say if you want them.

## Projectiles

J.E.D.'s projectiles. The low one is Grasshoppers: he strums and a swarm of emery grasshoppers hops along the floor toward the opponent. "Emery" is read as the grit of an emery board: the grasshoppers' bodies are dusted with sandpaper specks. The other two are made up for this file (names and inputs are placeholders to change). The projectile hookup (the hit, the speed, the stun) is not built yet.

### Grasshoppers, low projectile (`grasshopper`, 4 frames, suggested input ↓ ↓ + P)

> One horizontal row of 4 frames on solid flat #00FF00 green, no figure. A small swarm of three grasshoppers hopping together, drawn facing right, each about 30 px long, green-gold bodies covered in grit like an emery board: a fine sparkle of sand-coloured specks on each body. Wings flicking, legs tucked. Frame 1 the swarm low, wings up. Frame 2 the swarm higher, mid-hop. Frame 3 the swarm at the top of the hop, wings spread. Frame 4 the swarm coming down, wings folded. The swarm is about 90 px wide in every frame. Frame 4 leads back into frame 1, so it loops. No ground, no shadow, no trail, no text.

### Feedback wave, mid projectile (`feedback`, 4 frames, suggested input → → + K)

> One horizontal row of 4 frames on solid flat #00FF00 green, no figure. A feedback wave from an electric guitar, drawn facing right: a fan of thin red and white concentric sonic rings sweeping right from a single point on the left, the rings thickening and fading from frame to frame. Frame 1 a small ring at the source. Frame 2 two rings. Frame 3 three wider rings. Frame 4 the rings at full width with a gold spark at the front. About 120 px wide and 90 px tall in every frame. Frame 4 leads back into frame 1, so it loops.

### Bottle toss, high projectile (`bottleToss`, 3 frames, suggested input ↓↙← + P)

> One horizontal row of 3 frames on solid flat #00FF00 green, no figure. A beer bottle spinning end over end, brown glass, a gold-foil cap and a white label, with a short trail of tan beer droplets. Frame 1 the bottle at the top of its arc, neck down. Frame 2 the bottle turned sideways. Frame 3 the bottle neck up on the way down. The bottle stays whole in every frame; any shatter is a separate effect. About 40 px tall. Frame 3 leads back into frame 1, so the spin loops. No ground, no shadow, no text.

*Wiring later:* each projectile is a separate sprite that travels, not part of the figure, and each needs its own hitbox, speed and stun. Phil's projectiles are a separate to-do.

## J.E.D. level: the riverboat deck

Stage id `riverboat` (built: `rumble/src/game/stages/Stage_18_Riverboat.js`, hazard in `riverboatHazards.js`). The level is J.E.D.'s home ground: a steamboat deck on the Des Moines River at night, with the stencilled arrows of his shirt on the cabin wall and punk flyers on a post.

Built in three parts, in the same order as the train level: the city and the river first, then the boat (the stage), then the hazard assets. Each part is its own image, named like the train's files: `riverboat-bg.webp`, `riverboat-deck.webp`, `riverboat-paddle-wheel.webp` (6 frames) and `riverboat-splash.webp` (4 frames). Round 19 replaces the single painting from Round 17, which had the paddle wheel painted over the rail.

### 1. Background: Des Moines and the river

Attach the train's night painting (`rumble/src/assets/stages/train-bg-night.webp`) as the style reference, if the generator takes one.

> Side-view pixel-art stage background, 1024 by 576 px, night on the Des Moines River. Across the back, the downtown Des Moines skyline on the far bank: a row of glass office towers with rows of lit windows, one tall tower at the centre with a gold-lit top, a few building sides lit in purple and magenta, and low dark trees along the base of the skyline. A dark blue night sky with a few clouds above the skyline. In front of the skyline, the river fills the lower half of the picture: calm dark water with the city lights stretched down across it in soft rippling bands and a faint moon path. The river runs to the bottom edge of the picture. No boat, no deck, no railings, no people, no signs or readable text. Palette: night blues and purples, warm window orange, magenta neon accents, a gold tower top.

### 2. The boat (the stage)

Drawn on green so it can be keyed out and laid over the background.

> One horizontal stage piece on solid flat #00FF00 green, 1024 by 576 px: the deck and cabin of a steamboat, drawn as a layer over the river background (no sky, no water, no city; the green is keyed out later). The bottom 80 px is the deck: wooden planks running across the full width, worn and scuffed, with the top of the planks at y 496 (the floor line), so the deck's near edge is at the bottom of the picture. Along the back of the deck, a dark metal rail on posts at about y 430 to 470, running the full width. On the left, the boat's white two-storey cabin standing on the deck, a row of lit windows, and a striped awning over the doors. Stacked beer kegs and a coil of rope against the cabin wall. A three-arrow stencil in white spray paint on the cabin wall, all three arrows pointing up. On a support post on the right, a couple of faded 90s punk flyers and stickers, no text on them. Hanging lanterns with warm light under the cabin roof. Leave the middle of the deck open for fighting: above the planks, between x 320 and x 900, nothing but the rail. No paddle wheel, no people. Palette: white cabin paint, wood browns, dark metal, warm lantern orange, white stencil.

### 3. Hazard: paddle wheel (`paddleWheel`, 6 frames)

> One horizontal row of 6 frames on solid flat #00FF00 green, no ground, no shadow. A riverboat paddle wheel seen from the front and a little above, angled toward the viewer, the way a steamboat's wheel looks from the front of the deck. The wheel stays a round disc, so the angle shows in depth, not in squashing: a thick iron rim with rust spots, its width visible at the edge; six flat red wooden paddle boards, each one a block standing out past the rim, with its thickness and a darker shaded side showing; the boards spaced evenly around the rim; the nearest boards overlapping the rim; and a grey hub at the centre with the arms that join each board to it visible in depth. No handles, no knobs on the rim: this is a paddle wheel, not a ship's helm. Frame 1 the wheel at 0 degrees. Frame 2 the same wheel turned 10 degrees clockwise. Frame 3 the same wheel turned 20 degrees. Frame 4 the same wheel turned 30 degrees. Frame 5 the same wheel turned 40 degrees. Frame 6 the same wheel turned 50 degrees, and it leads back into frame 1, because 60 degrees is one paddle spacing, so the loop is seamless. Each frame is a square 256 px cell with the wheel centred, about 240 px across and 240 px tall, the same size in every frame. Pixel art, the same pixel scale as the stage. No water, no splash, no deck, no text.

*Note:* as cut (`tools/sprites/riverboat/cut.py wheel`), the strip is six square 364 px cells (2184 by 364 px), the wheel 340 px across with its hub in the cell's centre. The wheel sits behind the boat, its hub on the deck's top edge, so the deck covers its lower half. Attach the paddle wheel screenshot (Dec 14) as a style reference if the generator takes one.

### 4. Hazard: splash (`paddleSplash`, 4 frames)

> One horizontal row of 4 frames on solid flat #00FF00 green, no wheel. White and pale-blue water splash at the waterline, spray flicking up and falling back, about 260 px wide by 160 px tall per frame, in the same pixel-art style. Frame 1 a low splash. Frame 2 the spray rising. Frame 3 the biggest spray, with droplets flying. Frame 4 the spray falling back. Frame 4 leads back into frame 1, so it loops.

## Wiring later

J.E.D. was unlocked on Dec 14, once his sheets were wired (the same step Phil had). His normals, specials and ultimate need `JED_MOVES` in `moves.js`, and the spinning backhand needs a hitbox on frames 3 and 4. The riverboat's background, deck, splash and stage file are built; only the paddle wheel is being redrawn in an angled front view (see below).

## Riverboat hazard: the spinning paddle wheel

Design, suggested (numbers are placeholders, to be tuned by feel): the wheel turns all the time and gives no warning. It sits at the right edge, half in the river, its hub above the rail. Its paddles sweep the deck in front of it. A paddle that touches a standing fighter hits them with knockback toward the middle of the deck. The splash plays under the paddles at the waterline.

Built: the stage file (`Stage_18_Riverboat.js`) and the hazard (`riverboatHazards.js`, like `trainHazards.js`). The stage draws the river from part 1, so no separate wheel-free background is needed. The hub (`WHEEL_X`, `WHEEL_Y`) and the waterline (`WATER_Y`) are set in the stage file; the timing and damage are at the top of `riverboatHazards.js`. The stage borrows the train's music until the level has its own track.

## Riverboat hazard: the waiter and the spilled tray

Design, as built (numbers are placeholders): a waiter comes out of the cabin door with a tray and walks right across the deck at about 78 px a second. A standing fighter who bumps him makes him stumble, and the tray falls: the spilled food is a slip patch on the planks for eight seconds. A fighter whose feet are in the spill slides along the way they were moving and falls. The waiter walks off the right edge, then the next one comes out of the door ten seconds later. He is drawn in front of the rail, and the spill on the planks, both in code until the art below is cut.

Built: `riverboatHazards.js` (the waiter and spill logic and placeholder drawing), with the door position in `stages/riverboatLayout.js`. Until art exists, the waiter is drawn as a white shirt, a black vest and a tray.

### Waiter, walk cycle (6 frames, the waiter)

> One horizontal row of 6 frames on solid flat #00FF00 green, no ground, no shadow. A steamboat waiter seen from the side, walking to the right: a white shirt with the sleeves rolled, a black vest, black trousers, a black bow tie, and a white apron tied at the waist. His left arm is up at shoulder height, holding a round silver tray with two plates on it. His right arm swings at his side. The standing figure is 223 px tall with the feet on the baseline, centred in each 256 px cell. Frame 1 the right foot forward, the tray steady. Frame 2 the body lifted a little, the left foot passing. Frame 3 the left foot forward, the right arm swung back. Frame 4 the body lowest, the right foot passing. Frame 5 the right foot forward again, the tray steady. Frame 6 the left foot passing, the body lifted, and it leads back into frame 1, so it loops. Pixel art, the same pixel scale and palette as the riverboat stage: white, black, warm skin tones, wood brown on the tray. No text.

*Wired:* the walk cycle is for the walking state (the sheet is saved as `refs/waiter-walk-green.png`). Frame 1 is the frame he starts on.

### Waiter, falling and dropping the tray (6 frames)

> One horizontal row of 6 frames on solid flat #00FF00 green, no ground, no shadow. The same steamboat waiter as the walk cycle, seen from the side, facing right, with the tray in his left hand at the start. Frame 1 a jolt: he is walking, his front foot catches and his body jerks back, the tray tipping up off his palm and his right arm flung out for balance. Frame 2 the front foot slides out from under him, the body leaning far back, the tray leaving his hand and flying up and to the right, two plates still on it. Frame 3 mid-fall: the body nearly horizontal and tilting backward, the legs in the air, the arms out, the tray tumbling above him. Frame 4 he lands on his back on the planks, the legs up, one arm across his chest, dazed. Frame 5 he rolls onto one hand and lifts his shoulders, one knee bent. Frame 6 he is up on his feet again, shaking his head, brushing down the apron, with nothing in his hands. The standing figure is 223 px tall with the feet on the baseline, centred in each 256 px cell; in frames 3 and 4 he is lower and wider, still inside the cell. The tray is in the air in frames 2 and 3 only. Pixel art, the same pixel scale and palette as the walk cycle. No text.

*Wired:* the stumble plays this sheet, and the tray is drawn in the air by the sheet, not by code. Once it lands, the spilled tray below takes over.

### Spilled tray, the slip patch (1 frame)

> One frame on solid flat #00FF00 green, no figure, no shadow. A round silver serving tray lying flat on a wooden deck, seen from the side and a little above, tipped a little on its rim and empty of plates. Spilled on it and around it: a pale puddle of drink spreading across the planks, a few splashes of gravy, a bread roll and a slice of orange rolled off, and a scatter of peas and a fork. Everything lies flat on the ground: nothing stands up and nothing is in the air. About 230 px wide and 50 px tall, centred in a 256 px wide cell. Pixel art, the same pixel scale and palette as the stage: silver, white, wood brown, pale drink, orange. No text.

*Wired:* the spilled tray is the slip patch. It replaces the earlier spill prompt. Its slip zone is 110 px wide on the planks, so the art can be a little wider than that.

### Kitchen door, closed over the cabin doorway (1 frame)

> One frame on solid flat #00FF00 green, no figure, no shadow. A single swinging kitchen door seen straight on, closed, filling the whole frame: a cream painted wooden door made of two thin vertical planks, with a darker kick plate along the bottom 24 px. A small round black window with a light cream ring, placed near the top of the door at about the height of a man's eyes, its black glass flat and unshaded. Two small dark iron hinges on the left edge, and a plain round brass push plate on the right edge at waist height. The door is a flat panel with no frame around it and no perspective, shown closed, not swung open. About 63 px wide and 123 px tall, filling a 256 px wide cell, centred. Pixel art, the same pixel scale and palette as the stage: cream, pale wood, black, dark iron, brass. No text.

*Wired:* the door is drawn in code as a placeholder (the cream panel and the black circle in `riverboatHazards.js`). Once cut, the code shrinks the panel's width as it swings open, so one closed frame is enough. The hinges are on the left, so the swing turns on them.

## Redo: right hook, the second hit of the punch chain (`jedRightHook`, 3 frames)

The Dec 14 redo still throws the punch with the skull and crossbones arm. The punching arm must be the one with the riverboat tattoo (the smokestacks). The skull arm stays in a guard.

> Frames 1 to 3 in one row: J.E.D.'s right hook, the second hit after the left hook. The punch is thrown with the arm that has the riverboat tattoo, the smokestacks on the upper arm. The arm with the skull and crossbones stays bent in a guard in front of his chest in every frame. Frame 1 the riverboat arm cocked back by his shoulder, body turned away from the opponent, the skull arm guarding. Frame 2 the riverboat fist swinging round in a hook at head height across the front of him, body rotating into it. Frame 3 at full extension, the riverboat fist at the front, a small white impact spark at the knuckles, the skull arm still guarding. The guitar stays on its strap in every frame.

*Check:* the redo is the only J.E.D. art still open. Use the base look and row rules at the top of this file with 3 frames.

## Bottle toss wind-up (`jedBottleThrow`, 3 frames, the wind-up for ↓← + light)

Replaces the jab art the bottle toss uses now. The bottle itself is the separate `bottleToss` flying sprite, so the bottle is in his hand only in frame 1 and 2.

> Frames 1 to 3 in one row: J.E.D. throws a beer bottle, the wind-up before the bottle toss. Frame 1 a beer bottle held by the neck in his riverboat arm, down by his hip, the guitar on its strap across his chest. Frame 2 the riverboat arm cocked back over his shoulder, the bottle raised high behind his head, body turned back. Frame 3 the arm whipping forward and up, the bottle released, the hand open, a small trail of tan beer droplets at the fingers. The bottle is not in his hand in frame 3. The guitar stays on its strap in every frame.

*Check:* 3 frames and the riverboat arm are my picks, matching the right hook fix. The name `jedBottleThrow` is a placeholder until it is wired.
