# Trent: sprite prompts

Trent, groove fighter and bassist (The Slow Retreat faction). Mid class. Weapon: Fender bass. Card: `rumble/src/assets/cards/trent-card.jpg`.

## Read first: where the sources disagree

- **Look source.** The full-body reference is `refs/trent-full-body-pixel.png`, and it overrides the card. The reference differs from the card in four places: a black baseball cap with a skull-and-wings logo (the card shows a beanie), a dark denim jacket, a red Precision-style bass with a black pickguard, and black high-top sneakers. Like Buddy's reference, it faces the viewer. The rows ask for side view facing right, as Buddy's rows do. Send the reference with every row.
- **Row numbers.** The J.E.D. and Phil files number the template rows differently (`hitHeavy` is row 20 in one, row 22 in the other). These prompts give the engine sheet name and the frame count only. Send the sprite-sheet template with each row if you have it.
- **Tagline.** The card says "THE LOW END LEGEND". The header of `tools/sprites/jed/PROMPTS.md` uses the same line for J.E.D. Check which one is right before any line uses it.
- **Frame size.** The same pipeline as J.E.D.: one green-screen row per animation, cut by `scut.py`, a standing fighter about 222 px tall in a 232 px row.
- **Not written yet.** The specials, the ultimate, the jump-ins, the bass smash and the carry and slam sheets. They wait for the moveset.

## 0. Full-body reference (done)

Saved as `tools/sprites/trent/refs/trent-full-body-pixel.png` (1024 × 1536). Front-facing, like Buddy's reference. To regenerate it, use this prompt:

> Pixel-art fighting-game character, full body, standing, front view facing the viewer, relaxed neutral stance. Trent: a bassist with shoulder-length brown hair under a black baseball cap with a white skull-and-wings logo. Light stubble and a steady, serious stare. A dark denim jacket, open, with metal snaps and chest pockets, over a black hooded top. A silver dog-tag pendant on a chain at the neck. Black jeans. Black high-top sneakers with white soles and white laces. A red Precision-style bass with a black pickguard on a black strap across the chest. Tan skin. Solid flat #00FF00 green background. One figure. No shadow, no ground line, no border, no text, no UI.

## Base look (goes at the top of every row prompt)

> Pixel-art fighting-game character, full body, side view facing right, matching the Trent full-body reference sprite. Trent: a bassist with shoulder-length brown hair under a black baseball cap with a white skull-and-wings logo on the front. Light stubble and a steady, serious stare. A dark denim jacket, open, with metal snaps and chest pockets, over a black hooded top. A silver dog-tag pendant on a chain at the neck. Black jeans. Black high-top sneakers with white soles and white laces. Tan skin. A red Precision-style bass with a black pickguard on a black strap across the chest, the same bass in every frame. Palette: black, denim blue, brown hair, tan skin, red bass, silver, white. Effects in white (impact sparks) and grey (dust).

## Row rules (goes after the base look in every prompt)

> Solid flat #00FF00 green background. One horizontal row of N frames, side by side. Frames do not touch; leave a clear green gap between frames. Every frame is the same scale, with the feet on one shared baseline. The cap, jacket, hooded top and bass look identical in every frame. The bass is on its strap or in his hands in every frame, as the row says. No shadow, no ground line, no border, no text, no UI.

## Sheets

Standing figure about 222 px tall in a 232 px row. Each section gives the engine sheet name and the frame count, then the prompt to send after the base look and row rules.

### Idle (`idle`, 4 frames)

> Frames 1 to 4 in one row: a loose, steady stance, weight on one leg. The bass held low across his body in both hands, the neck pointing forward to the right. A slight bob: the plucking hand stays at the strings, and only the body bobs. 4 frames that loop cleanly.

### Walk (`walk`, 6 frames)

> Frames 1 to 6 in one row: one full walking cycle, an easy groove. The bass hangs on its strap across his chest, arms swinging loosely, feet on one baseline. 6 frames that loop cleanly.

### Jump (`jumpAir`, 3 frames)

> Frames 1 to 3 in one row: frame 1 rising from a crouch, knees bent. Frame 2 at the top of the jump, knees tucked, the bass swung behind him on its strap. Frame 3 coming down, legs reaching for the floor. Feet not on the ground in frames 2 and 3.

### Hurt (`hitLight`, 2 frames)

> Frames 1 to 2 in one row: frame 1 head snapping back, the cap knocked crooked, the bass pulled back on its strap. Frame 2 recovering, one hand to the chest, the bass swinging back to the front.

### Crouch enter (`crouchEnter`, 2 frames)

> Frames 1 to 2 in one row: frame 1 knees bending and hips dropping, one hand on the bass neck. Frame 2 the low crouch reached, both knees bent, the bass held across the thighs.

*Check:* the head sits about 60 to 65 percent of his standing height, as in the J.E.D. prompts.

### Crouch idle (`crouchIdle`, 2 frames)

> Frames 1 to 2 in one row: the low crouch held with a slight breathing bob, hips at knee height, bass across the knees. The head stays at the same low height in both frames. 2 frames that loop cleanly.

### Crouch exit (`crouchExit`, 2 frames)

> Frames 1 to 2 in one row: frame 1 pushing up out of the crouch, hips rising to a half squat. Frame 2 standing again, the bass swinging back to the chest.

### Crouch attack (`crouchLight`, 3 frames)

> Frames 1 to 3 in one row: frame 1 the low crouch, bass held across the thighs. Frame 2 a low bass swing forward. Frame 3 the swing at full extension, low to the floor, a small white impact spark at the bass body. The head stays low in every frame.

### Dash (`dash`, 6 frames)

> Frames 1 to 6 in one row: a forward dash. Body leaning into it, legs pumping, the bass bouncing on its strap, a few grey motion lines behind his heels. Feet on one baseline except during the dash strides.

### Back dash (`backDash`, 6 frames)

> Frames 1 to 6 in one row: a backward hop-dash. Body leaning away, the bass swung out in front on its strap, a few grey motion lines behind his heels as he goes back. Feet on one baseline except during the strides.

### Light attack (`lightAttack`, 3 frames)

> Frames 1 to 3 in one row: a quick bass strike. Frame 1 ready, the bass held up by the neck. Frame 2 the bass swung out in a short strike. Frame 3 at full extension with a small white impact spark at the bass body.

### Medium attack (`lightAttack2`, 3 frames)

> Frames 1 to 3 in one row: a wider bass swing. Frame 1 wind-up, bass drawn back. Frame 2 the bass arcing across. Frame 3 at full extension with a white impact spark at the bass body.

### Heavy attack (`heavyAttack`, 3 frames)

> Frames 1 to 3 in one row: an overhead bass chop. Frame 1 bass raised over the shoulder. Frame 2 the bass coming down. Frame 3 at impact with a small white spark and a puff of dust at the floor.

### Air attack (`jumpAttack`, 3 frames)

> Frames 1 to 3 in one row: an airborne bass swing. Frame 1 leaping with the bass raised. Frame 2 swinging it down mid-air. Frame 3 landing as the swing hits, a small white spark at the bass.

### Taunt, laugh (`taunt`, 4 frames)

> Frames 1 to 4 in one row: a taunt, a cool laugh at the opponent. Head tipped back, one hand on the bass neck, a small bob through the four frames.

### Taunt, point (`tauntB`, 4 frames)

> Frames 1 to 4 in one row: a taunt, pointing. The bass held in one hand, the other arm pointing straight forward, chin up, a small step through the four frames.

### Turn around (`turn`, 4 frames)

> Frames 1 to 4 in one row: turning from facing right to facing left. Feet pivot in place, the bass swings across the body on its strap, the figure stays the same scale in every frame.

### Knockback (`hitHeavy`, 4 frames)

> Frames 1 to 4 in one row: a heavy knockback. Frame 1 staggering, body leaning back. Frame 2 the feet leaving the floor, the bass flying up on its strap. Frame 3 falling flat, the body in the air. Frame 4 sitting up, one hand on the floor. The feet share one floor line in every frame.

### Get up (`getUp`, 4 frames)

> Frames 1 to 4 in one row: getting up from the floor. Frame 1 lying on his back. Frame 2 sitting up, one arm pushing. Frame 3 kneeling, the bass held in one hand. Frame 4 standing, the bass back on its strap.

### Victory (`victory`, 4 frames)

> Frames 1 to 4 in one row: a victory. Frame 1 the bass held up by the neck. Frames 2 to 3 the bass raised high, arms rising. Frame 4 the bass held up in both hands, chin up, a grin.

### Down (`down`, 2 frames)

> Frames 1 to 2 in one row: frame 1 falling back, one arm out. Frame 2 lying on his back, flat, the bass on his chest. Hold on the last frame.

### Knockdown (`knockdown`, 2 frames)

> Frames 1 to 2 in one row: frame 1 the body falling back, feet in the air, the bass swinging out on its strap. Frame 2 lying flat on the floor.

## Still to write

- Specials and the ultimate. Need the moveset: names, inputs, and whether each is a melee, a projectile or a grab.
- Jump-ins, the bass smash, and the carry, grab and slam sheets.
- Sam gets his own file after Trent's sheets are in. His drumming overlaps Stan Lee's drum moves, so his moveset needs its own plan.
