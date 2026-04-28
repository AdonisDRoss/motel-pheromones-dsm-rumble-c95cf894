# Session 5 — Meta-Flow + Sprite & Stage Integration

This session has three parallel threads that ship together:

1. **Meta-flow**: title → character select → intro splash → match → round over → win quote → back to select.
2. **Full sprite integration**: every fighter uses their actual sprite sheet (idle/walk/jump/hurt/light/heavy/kick/specials/ultimate/KO/victory/portrait).
3. **Lefty's Block, real stage**: background art, 3 platform tiers (640/384/192), Neon Edge electric hazard, Alley Pit, animated crowd & FX.

Confirmed decisions: **strict Bird super rule**, **full sprite integration**, **full stage with hazards**, **single round, first to KO all 3**.

---

## 1. Asset pipeline (foundation — do first)

- Copy all uploaded sheets into `src/assets/sprites/` under fighter folders, plus `src/assets/stage/` for Lefty's Block:
  - `sprites/jt.png`, `sprites/hew.png`, `sprites/donny.png`, `sprites/stanlee.png`, `sprites/amber.png`, `sprites/bird.png`
  - `sprites/portraits/*.png` (cropped 128×128 portraits — extracted from sheets)
  - `sprites/factions/{motel,lonewolf,lmnop,joint}.png` (logos cropped from cards)
  - `stage/leftys-block.png` (full venue background)
  - `stage/hazards/{neon-edge,alley-pit,fan,sign}.png`
- Build a small **sheet-slicing script** I run once (Node, not shipped) that crops each row from the cards into a tight per-fighter sheet stripped of the documentation panels. Output: `src/assets/sprites/<fighter>/sheet.png` + a `frames.json` describing each animation row.
- Define a typed manifest `src/game/sprites/manifest.ts`:
  ```ts
  type AnimName = "idle"|"walk"|"jump"|"hurt"|"crouch_idle"|"crouch_attack"
                 |"sweep"|"light"|"heavy"|"kick"|"special1"|"special2"|"special3"
                 |"combo_starter"|"combo_follow"|"combo_finish"|"ultimate"
                 |"taunt"|"victory"|"ko";
  ```
  Each fighter declares row index + frame count + fps + loop flag per anim.

## 2. Sprite rendering layer

New module `src/game/sprites/`:

- `loader.ts` — preloads all sheets; returns a `SpriteBank` keyed by FighterId. Game waits at a loading screen until ready.
- `animator.ts` — per-fighter animation state machine: `(state, frame, elapsed)` → current sub-rect. Handles loop vs one-shot, hurt interrupts, attack-timed transitions tied to existing `attackActive`/`hitstun` counters.
- `draw.ts` — `drawFighterSprite(ctx, fighter, bank)` replacing the colored rectangle in `fighter.ts` render. Anchors at bottom-center to match sheet spec. Keeps current colored shape as fallback if sheet missing.

Existing physics (`fighter.ts`, `team.ts`) is untouched — sprites are **render-only**. Hitboxes stay the current rectangles, so gameplay tuning from S1–S4 is preserved.

State → animation mapping rules:
- `hitstun > 0` → `hurt`
- `attackActive > 0 && attackKind` → `light`/`heavy`/`kick`/`special*` (track which attack started it)
- `!onGround && vy < 0` → `jump`
- `Math.abs(vx) > 0.5` → `walk`
- else → `idle`
- super scenes already drive their own ghost sprites — those will be replaced with `ultimate` row playback for the active fighter.

## 3. Character-specific supers (replace generic ghost dashes)

Wire each fighter's documented ultimate into `supers.ts`:
- **JT — See The Light** (7s): vertical light pillars on enemy active position, 3 hits.
- **Hew — General Orders** (8s): bass pulse rings; disables enemy's super charge for 8s (their meter freezes).
- **Donny — Chair Flip**: chair spawn, sit, flip-kick lunge, big single hit + knockdown.
- **Stan Lee — Drum Roll** (8 frames): AOE shockwave that **reverses enemy controls 6s** (input remap on the enemy's active fighter).
- **Amber — Hair Transformation**: brief invuln + hair-tip blue→gold palette swap, three precision orb hits.
- **Bird — Rage Break** (5s active + 3s exhausted): self-buff +50% dmg, +25% atk speed, super armor (ignore hitstun); after 5s, `exhausted` flag prevents action 3s.

Combo Blow / Triple Super remain as Session 4, with the **strict Bird rule** enforced:
- `canTeamSuper(team)`: returns false if any participating member uses a different `meterKind` than the initiator. Bird (Rage) cannot Combo Blow with Groove teammates and vice-versa.
- UI hint: when player presses Super and only Bird is full but partners are Groove, splash text reads "NEEDS A RAGE PARTNER".

## 4. Lefty's Block stage

Replace `stage.ts` drawing with the real venue:

- Background image scaled to STAGE_W×STAGE_H (existing 1024×576). Source is 4096×896 — downscale once at build with the slicing script and ship a 1024×576 baked PNG; keep the original at 2× for future zoom.
- **Platforms** re-tuned to match sheet ratios: ground (~y=496), platform 1 (~y=336), platform 2 (~y=176). Pass-through behavior unchanged.
- **Neon Edge hazard** (rooftop right edge): rectangle hitbox at platform-2 right side; entering it deals 6 dmg + small upward knockback + electric shock VFX, with 30f cooldown per fighter.
- **Alley Pit** (ground-level left gap): pit rectangle; falling into it = 10 dmg + auto-respawn at safe ground point + brief invuln. Does not KO.
- Animated overlays (each its own draw layer in `stage.ts`):
  - rooftop fan (4f loop)
  - neon sign flicker (4f)
  - lights flicker (4f)
  - crowd: `idle` baseline, switch to `cheer` on player hit, `boo` on player KO, `push` during a Faction Fury cinematic
- Weather: off by default; `WeatherMode = none|rain|fog` set in match config (used later, no UI yet).

Hazard system goes in new `src/game/hazards.ts` with a generic `Hazard` interface so more can be added later.

## 5. Meta-flow (the screens)

New `src/game/scenes/` with a top-level scene controller:

```
SceneId = "title" | "select" | "intro" | "match" | "round_over" | "win"
```

Scene controller lives in `src/game/scene.ts`; `GameCanvas.tsx` consumes it and renders the active scene's `draw(ctx)` + handles `input(state)`. The existing match loop becomes the `match` scene — minimal refactor.

### 5a. Title screen
- Painted background using Lefty's Block art darkened.
- Big "MOTEL PHEROMONES RUMBLE" title, small "LEFTY'S BLOCK" subtitle, "PRESS START / TAP" prompt.
- One menu: `Start Match`. (No Bo3 toggle this session per your answer.)
- Inputs: `Enter`/`Space`/`KeyJ` or tap → go to `select`.

### 5b. Character select
- Two-column grid (P1 left, P2 right), 6 portraits each side using extracted 128×128 portraits.
- Each card shows: portrait, name, faction logo, meter type chip (GROOVE blue / RAGE red), one-line role.
- **Pick 3 per side.** Order matters (becomes lead → 2nd → 3rd).
- P1 navigation: WASD + `J` confirm + `K` back. P2: arrows + `Numpad1` confirm + `Numpad2` back. Touch: tap to select.
- Footer shows P1 team strip + P2 team strip building up.
- "READY" button enabled when both sides have 3.
- AI fallback: if P2 hasn't touched select within 3s of P1 confirming, auto-fill P2 with a randomized team. (Same hands-off flow as current single-player.)

### 5c. Intro splash
- Faction-vs-faction card: "MOTEL PHEROMONES vs JOINT PAIN" (or whatever the picks combine to — show all unique faction logos per side).
- Three lead portraits per side animate in from edges.
- 2.5s with skip on any input.
- Then transitions to `match`.

### 5d. Match (existing gameplay, with sprites + hazards)
- Same as today, just with sprite rendering, real stage, hazards, and character-specific supers.

### 5e. Round over
- Triggered when any team has all 3 KO'd (existing condition).
- Freeze the match canvas, dim it, overlay:
  - "K.O." big splash for ~1s
  - then "WINNER: <FACTION NAME>" with faction logo
  - bottom: "TAP TO CONTINUE"
- Click/tap → win screen.

### 5f. Win quote screen
- Winning team's lead fighter portrait large on left.
- Win quote text on right in punk font. Stub placeholders per fighter (1 line each), e.g.:
  - JT: "That's the rhythm. That's the law."
  - Hew: "Plug in. Settle down."
  - Donny: "Lefty's stays standing."
  - Stan Lee: "…"
  - Amber: "Calculated. Strategized. Done."
  - Bird: "SAY YOUR NAME. I'LL CROSS IT OUT."
- Buttons: `Rematch` (same teams → intro) · `Character Select` (back to 5b) · `Title` (back to 5a).

## 6. Audio cues (small additions)
- Title BGM stub (low-volume placeholder)
- Select cursor blip + confirm chime
- Intro whoosh
- Round-over KO impact + crowd cheer/boo (use existing crowd anim trigger)
- Win quote sting

Use existing `src/game/audio/` synth approach — no new asset files required.

## 7. File touch list (technical section)

**New files**
- `src/game/sprites/manifest.ts`, `loader.ts`, `animator.ts`, `draw.ts`
- `src/game/scenes/title.ts`, `select.ts`, `intro.ts`, `roundOver.ts`, `winQuote.ts`
- `src/game/scene.ts` (controller)
- `src/game/hazards.ts`
- `src/game/quotes.ts` (placeholder win lines + faction names)
- `src/assets/sprites/**`, `src/assets/stage/**`, `src/assets/portraits/**`, `src/assets/factions/**`
- `scripts/slice-sheets.mjs` (dev-only, not shipped)

**Edited**
- `src/game/types.ts` — add `SceneId`, faction enum, `attackKind` field on Fighter, `exhausted` flag, `controlsReversed` flag, `superDisabledFrames` field.
- `src/game/fighter.ts` — call sprite renderer; set `attackKind` when starting attacks; honor `exhausted`/`controlsReversed`/super-armor.
- `src/game/team.ts` — expose helpers for faction lookup, `canTeamSuper`.
- `src/game/supers.ts` — replace generic ghost cinematics with character ultimates; enforce strict Bird rule; new "NEEDS A RAGE PARTNER" hint.
- `src/game/stage.ts` — replace drawing with venue art + overlays + retuned platforms.
- `src/game/input.ts` — scene-aware input (menu nav vs match).
- `src/components/game/GameCanvas.tsx` — drive scene controller; show loading screen until sprite bank ready.
- `src/pages/Index.tsx` — header text + chrome unchanged structurally; just label updated to "Session 5".

## 8. Out of scope (next sessions)

- Best-of-3, round timer, options menu (deferred per your answer)
- Weather toggles in UI
- Player-written win quotes (placeholders shipping; swap text anytime)
- Adding more Rage fighters so Bird unlocks team supers
- Stage variants beyond Lefty's Block

---

**Build order I'll follow once approved**
1. Slice sheets + asset pipeline (foundation)
2. Sprite loader + animator + render layer (still on current stage)
3. Scene controller + title + character select + intro + round over + win quote
4. Lefty's Block stage swap + hazards
5. Character-specific supers + strict Bird gating
6. Polish pass: audio cues, crowd reactions, faction colors in HUD
