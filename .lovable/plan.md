# Motel Pheromones Rumble — 5-Session Roadmap

A 2D browser-playable 3v3 tag-team platform fighter. Local 2-player on one keyboard. Punk-rock comic-book vibe. Built one playable session at a time so you can feel progress after each one.

Stage: **Lefty's Block** — three-tier rooftop street arena (main floor + two side platforms + top platform, all pass-through except the floor).

Roster: JT, Bird, Hew, Amber, Donny, Stan Lee — all share the same moveset/stats in v1; differ by name and color. Unique kits come later.

---

## Session 1 — Movement + Attacks

Goal: one fighter on Lefty's Block that feels good to control and can hit a training dummy.

- Lefty's Block stage rendered (main floor + 3 pass-through platforms, punk-comic backdrop)
- Left/right walk, jump, double-jump, drop-through platforms (down + jump)
- Basic attack (jab) — short range, small damage, small knockback
- Damage % accumulates per fighter; knockback scales with damage
- Static training dummy on stage to hit
- Both players' control schemes wired (P1: WASD+F, P2: Arrows+J)

End of session: you can move around, jump between platforms, and whack the dummy with satisfying knockback.

## Session 2 — Tag System

Goal: real 3v3 with tag swaps and offscreen healing.

- Team of 3 fighters per side; only 1 active at a time
- Tag button swaps active fighter with next reserve (P1: H, P2: L)
- Brief invuln + landing animation for the incoming fighter
- Tagged-out fighters slowly heal HP while benched
- Per-fighter HP; at 0 HP a fighter is KO'd and can't be tagged in
- Lose all 3 = lose the round
- Two teams of 3 fighting on Lefty's Block (default rosters; select screen comes in Session 5)
- Round-end detection + simple "WINNER" text overlay

End of session: a full match plays out — tag, heal, KO, win/lose.

## Session 3 — Meters

Goal: the two resource systems that drive everything later.

- **Rage meter** — builds from dealing and taking damage; decays after ~2s idle; visible per active fighter
- **Groove meter** — builds only on landed hits and combo continuations; never decays; visible per active fighter
- Reserves keep their meters while benched (so tag strategy matters)
- HUD shows both meters for the active fighter on each side, plus 3 HP bars per team
- Visual flash + chirp when a meter caps (audio added in Session 5; for now, visual only)

End of session: meters fill and behave correctly — but nothing spends them yet.

## Session 4 — Supers

Goal: the big payoff moves — specials, supers, Combo Blow, Triple Super.

- **Special** (P1: G, P2: K) — costs Rage; bigger damage and knockback than the jab
- **Super** (Groove + special button) — full Groove spent; cinematic hit with brief screen freeze, big knockback, big damage
- **Combo Blow** (assist) — when active and one reserve both have full Rage, tag+attack together calls the reserve in for a one-shot assist hit, then they leave; active fighter keeps fighting
- **Triple Super** — when all 3 fighters have full Groove, super input launches all three attacking together for massive damage
- All four moves share the same moveset across the roster for v1

End of session: full combat sandbox — every system is live and combos exist.

## Session 5 — Polish + UI

Goal: it looks, feels, and sounds like an arcade brawler. Front-end screens + juice.

- **Title screen** — logo, PRESS START, comic-book background
- **Character select screen** — split P1/P2, 6 portraits with faction colors, pick 3 each, lock-in animation
- **Round-over screen** — winning team callout, rematch / back-to-select
- **HUD pass** — punk-flyer typography, halftone textures, stylized HP and meter bars, KO portraits dim out
- **Hit visuals** — yellow/pink starbursts + speed lines on jabs; comic word splashes (POW, BAM, THWACK, KRAK) on specials, supers, and KOs
- **Hitstop** — brief freeze on specials, supers, and KOs (scaled by damage); jabs stay snappy
- **Screen shake** — scaled by hit weight (tiny on jabs, big on supers/KOs)
- **Sound** — synthesized Web Audio SFX for jab / special / super / KO / tag / jump / land / meter cap; mute toggle in HUD corner

End of session: shippable prototype. Pick teams, fight a round, feel every hit.

---

## Technical notes

- Plain React + a `<canvas>` running a fixed-timestep game loop (60Hz update, render on rAF). No game framework; small bundle, fast iteration.
- Game state lives in a plain TS object outside React. React renders only menus and the HUD overlay (subscribed via a tiny store) so combat isn't bottlenecked by re-renders.
- Custom AABB physics; pass-through platforms gated by vertical velocity + drop input.
- Single keydown/keyup listener writes into a per-player input map; the loop reads each tick.
- File layout grows session by session:
  - S1: `src/game/{loop,physics,fighter,stage,input}.ts`, `src/pages/Index.tsx` mounts the canvas
  - S2: `src/game/team.ts`, `src/game/tag.ts`
  - S3: `src/game/meters.ts`, `src/components/hud/`
  - S4: `src/game/moves/{special,super,assist,triple}.ts`
  - S5: `src/game/fx/` (particles, splashes, shake, hitstop), `src/game/audio/sfx.ts`, `src/components/menus/{Title,Select,RoundOver}.tsx`
- No backend in v1.
