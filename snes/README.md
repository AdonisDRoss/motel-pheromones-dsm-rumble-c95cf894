# SNES port (separate from the web game)

Nothing here is read by the web build. The web game lives in `rumble/` and publishes to `docs/`.
This folder only reads sprite sheets from `rumble/src/assets/` and never writes to them.

## Status

- `tools/convert_sprite.py`: converts a horizontal strip of frames to SNES 4bpp tiles
  and one 16-colour palette (colour 0 transparent). It checks its own output by decoding it.
- `assets/donny/donny_sweep_h64.*`: Donny's sweep scaled to 64 px tall (88x64 px, 11x8 tiles per frame),
  four frames from `rumble/src/assets/sprites/donny/sweep.webp`. This is the chosen size.
- `assets/donny/donny_sweep.*`: the same sweep at source resolution (224x168 px), kept for reference.

- `rom/build_bringup.py`: builds `rom/bringup.sfc` (32 KB) and `rom/bringup_256k.sfc` (256 KB), LoROM ROMs that turn the screen green.
  The machine code is hand-assembled, and the script checks the header and the PPU writes with a
  small interpreter. `bringup_256k.sfc` loads and runs in Tiny Emulator (iOS). The 32 KB file
  failed to load there ("Load content failed"), so the 256 KB size is the one to use.

- `rom/build_donny.py`: builds `rom/donny_test.sfc` (256 KB LoROM). It copies the 64 px tiles,
  palette and sprite table into video memory with DMA and shows Donny's four frames in a 2x2 grid
  (96 sprites, 16x16 each). The script checks the DMA transfers with a small interpreter.
  `donny_test.sfc` loads and shows the four frames in Tiny Emulator (iOS), as confirmed by the user.
- `rom/build_anim.py`: builds `rom/donny_anim.sfc` (256 KB LoROM). It shows one sweep frame at a time,
  centred, cycling 0-3. Each frame holds for 7 vertical blanks (about 117 ms at 60 Hz), and each sprite
  table loads by DMA at the start of a vertical blank. The script checks the DMA transfers and the
  vblank timing with a small interpreter. `donny_anim.sfc` loads and cycles the frames in Tiny Emulator (iOS), as confirmed by the user.
- `rom/build_move.py`: builds `rom/donny_move.sfc` (256 KB LoROM). The sweep cycles as before, and the D-pad moves
  Donny one pixel per vblank, clamped to X 0-160 and Y 0-160. Each vblank, the code writes the 24 active sprites to
  OAM through $2104, and the frame bits select the sweep frame. The script checks the setup DMA and every OAM block
  against a Python model of a scripted D-pad sequence, using `rom/snes_cpu.py` (a small 65816 interpreter).
  `donny_move.sfc` loads, cycles the frames and moves with the D-pad in Tiny Emulator (iOS), as confirmed by the user.
- `assets/donny/{idle,crouch,sweep}_u64.*`: Donny's idle (6 frames), crouch (2) and sweep (4) at 64 px tall, all
  with one crop box (67,64,286,248 in cell coordinates) and one scale (0.3478), so every frame is 80x64 px.
  The converter takes that box as an optional sixth argument.
- `rom/donny_pack.py`: packs frames for sprite memory. Each frame is 8 tile rows of 16 slots (4 KB). A frame is
  streamed into slot 0 by DMA when it changes, with its palette.
- `rom/build_fighter.py`: builds `rom/donny_fight_m1.sfc` (256 KB LoROM). Donny idles, walks with left and right,
  and crouches while Down is held. The script checks the DMA transfers and every OAM write against a Python model.
  It has not been run in an emulator yet.
- `rom/snes_cpu.py`: the small 65816 interpreter. It now also covers CMP, ADC #, and VRAM address tracking for DMA.

## Size

- 64 px tall: 11 KB of tiles, about 17% of the SNES's 64 KB video memory.
- 96 px tall: 24 KB, about 37%. Measured with the converter, not used.
- Donny is 88 px wide at 64 px tall, so he needs two sprites side by side.

## Open decisions

- Scale is set to 64 px tall for now. Revisit only if the roster's tile budget allows more.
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
