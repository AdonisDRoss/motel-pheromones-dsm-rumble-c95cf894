# Motel Pheromones DSM Rumble (standalone)

The punk-comic 3v3 tag brawler, rebuilt as plain React + JavaScript (JSX). No Lovable, no Supabase, no router.
One build makes two versions from the same `src/`:

- **GitHub Pages (full quality):** `docs/index.html` plus every image and sound as its own file in `docs/assets/`.
  Nothing is squeezed, so this is the sharpest version.
- **Single file (for the Claude chat preview):** `rumble/dist/index.html`, everything inlined and the images
  re-compressed so it stays under ~16 MB. The same file is wrapped as `docs/motel-pheromones-rumble.jsx`
  to drop into any React app.

## Play

- **GitHub Pages:** in the repo's *Settings → Pages*, choose *Deploy from a branch*, branch `main`, folder `/docs`.
  The game will be at `https://adonisdross.github.io/motel-pheromones-dsm-rumble-c95cf894/`.
- **Locally:** run `python3 -m http.server` inside `docs/` and open `http://localhost:8000`
  (the full-quality build loads its images as files, so it needs a web server; or open `rumble/dist/index.html` directly).

## Build

```bash
cd rumble
npm install
npm run build      # GitHub build (docs/ + docs/assets/) and the single-file chat build (dist/ + the .jsx)
npm run watch      # rebuilds the GitHub build every time you save a file in src/
node build.mjs --full                 # GitHub build only
node build.mjs --chat --jpg 70 --webp 75   # chat build only, squeezed harder if it goes over 16 MB
```

The chat build needs Python 3 with Pillow (`pip install pillow`) for the image re-compression
(`tools/compress_for_chat.py`); copies are cached in `dist/chat-assets/`.

```bash
```

Commit `docs/` after building so GitHub Pages serves the new version.

## Where things live

| File | What it does |
|---|---|
| `src/main.jsx`, `src/App.jsx` | Entry point; loads fonts + styles, mounts the scenes |
| `src/components/game/SceneController.jsx` | Title → character select → fight flow (3v3, 1v1, training) |
| `src/components/game/TitleScreen.jsx` | Title menu |
| `src/components/game/CharacterSelect.jsx` | Pick-your-fighter screen (Dummy locked as P2 in training) |
| `src/components/game/GameCanvas.jsx` | Game loop, 4:00 round clock, pause menu + move list, ultimate cinematic, training panel |
| `src/components/game/MobileGamepad.jsx` | On-screen stick and A/B/X/Y/L/R buttons for phones |
| `src/components/game/ControlsScreen.jsx` | Controls page |
| `src/game/moves.js` | **Every move**: stance × button tables, specials (↓→ + button), jump-ins (↑ + A/X), grabs/throws, ultimate, JT's holy-light beam, combo list, per-fighter walk/jump profiles |
| `src/game/fighter.js` | Fighter state, movement, blocking, cancels, hit reactions, drawing (incl. JT size factor `SIZE_FIX`) |
| `src/game/projectiles.js` | Donny's hat, JT's stick throw, Hew's bass toss (flies out and returns) |
| `src/game/beams.js` | JT's aimed holy-light beam |
| `src/game/training.js` | Training-mode settings (dummy behaviour, infinite health) |
| `src/game/sprites/sheets.js` | **Sprite table**: which image + frame count/speed each animation uses, per fighter |
| `src/game/sprites/animator.js` | Picks the animation for the current state and advances frames |
| `src/game/sprites/jtV3.js` | JT's older v3 sprite set |
| `src/game/sprites/manifest.js` | Character cards and faction art |
| `src/game/input.js` | Keyboard mapping (P1: WASD + F/G/R/T, Q ultimate, H tag) |
| `src/game/hud.js` | Health/meter bars and the round clock |
| `src/game/stages/Stage_02_LeftysRooftop.js` | Lefty's Block stage, platforms, parallax |
| `src/game/team.js`, `meters.js`, `ai.js`, `hazards.js`, `supers.js`, `camera.js` | Tagging, groove/rage meters, CPU opponent, stage hazards, team supers, camera |
| `src/game/fx/*`, `src/game/audio/sfx.js` | Particles, screen shake, hit-stop, comic splashes, sound |
| `src/game/audio/music.js`, `src/assets/audio/` | Title theme + Lefty's stage track ("Last Coin Standing"); add a level's track to `TRACKS` |
| `src/game/victoryLines.js` | Winner quotes, 5 per fighter — edit freely |
| Jackson | idle / walk / run / dash drawn (`src/assets/sprites/jackson/`); attacks borrow the dash lunge until his attack sheets arrive. Specials: Pick Shot, Slapback Echo, Duck Walk Rush |
| Stages | `src/game/stages/index.js` lists them (shown on the stage select after fighter select); `stages/current.js` holds the active level's size/platforms. LMNOP Warehouse = `Stage_03_Lmnop.js` + `game/lmnopHazards.js` (carousel press, flash dryer, ink) |
| Rounds | best two of three; round pips under the timer (`ROUNDS_TO_WIN` in `GameCanvas.jsx`) |
| KO flow (in `GameCanvas.jsx`) | slow-mo KO cam → skippable replay (last 5 s are recorded every frame) → winner pose + speech bubble |
| `src/styles/gameCss.js` | Pre-compiled Tailwind CSS for the UI |
| `src/shell.html` | Page shell: fonts and the fit-to-screen layer that scales the game to any screen |
| `src/assets/` | Title art, cards, stage background, and every sprite strip (`sprites/<fighter>/<animation>.webp`) |

## Adding or replacing sprites

1. Put the strip (frames side by side, transparent background) in `src/assets/sprites/<fighter>/<animation>.webp`.
2. In `src/game/sprites/sheets.js`, import it and point the animation at it: `{ url: myImg, frames: 4, dur: 6, loop: false, w: 228, h: 148 }`
   (`dur` = game ticks per frame at 60 fps).
3. `npm run build`.

## Notes

- UI styling uses Tailwind classes compiled ahead of time into `src/styles/gameCss.js`. A class that isn't already used somewhere
  won't exist there; use an inline `style={{ ... }}` or add the CSS rule to that file.
- The Lovable app in the repo's top-level `src/` is the old version and is not used by this build.
