# SNES port (separate from the web game)

Nothing here is read by the web build. The web game lives in `rumble/` and publishes to `docs/`.
This folder only reads sprite sheets from `rumble/src/assets/` and never writes to them.

## Status

- `tools/convert_sprite.py`: converts a horizontal strip of frames to SNES 4bpp tiles
  and one 16-colour palette (colour 0 transparent). It checks its own output by decoding it.
- `assets/donny/donny_sweep.*`: Donny's sweep, four frames from `rumble/src/assets/sprites/donny/sweep.webp`,
  at source resolution (no scaling yet).

## Open decisions

- Scale. The crop is 224x168 px. The SNES draws sprites up to 64x64, so the figure either
  has to be scaled down or built from several sprites.
- Colour loss. Fifteen colours per sprite is a hard limit. The worst pixel is off by up to 154
  in one channel (mean about 11), usually a rare highlight that median cut drops.
- VRAM. Four frames at this size are about 75 KB of tiles, above the SNES's 64 KB of VRAM before
  any background is loaded.

## Format

`<name>.4bpp`: 8x8 tiles, 32 bytes each. Bitplanes 0 and 1 for each row come first (2 bytes per row),
then bitplanes 2 and 3. Leftmost pixel is the high bit. Frames are stored one after another, row-major.

`<name>.pal`: 16 colours, 2 bytes each, BGR555 (bits 0-4 red, 5-9 green, 10-14 blue), little-endian.
Entry 0 is written as 0 and is transparent.

`<name>.json`: crop box in source-cell coordinates, tile grid per frame, and colours used per frame.
