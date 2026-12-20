"""Packs Donny's pose frames for the sprite memory and builds the data tables the ROM reads.

All poses share one crop box and scale (see convert_sprite.py), so every frame is
10x8 tiles (80x64 px) and uses the same sprite layout.

Sprite memory is 16 tiles wide, and a 16x16 sprite block reads the tile at T and
T+1 and T+16 and T+17. So a frame is stored as 8 tile rows of 16 slots (4096 bytes),
with the 10 tiles of each row in slots 0-9. A frame is streamed into slot 0 by DMA
when it changes.

Frame order: idle 0-5, crouch 6-7, sweep 8-11. Frame i sits in ROM at file offset
0x10000 + i*0x1000 (bank 2 and up). Its palette is at file 0xD000 + i*32.
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "assets", "donny")
TILES_W, TILES_H = 10, 8
FRAME_BYTES = 4096                  # 8 rows x 16 slots x 32 bytes
IMG_BASE = 0x10000                  # file offset of frame 0
PAL_BASE = 0xD000                   # file offset of palette 0 (32 bytes per frame)
SRC_LO, SRC_HI, SRC_BK = 0xD200, 0xD210, 0xD220    # DMA source tables, 12 entries each
PAL_LO, PAL_HI = 0xD230, 0xD240                    # palette address tables, 12 entries each
OAM_BASE = 0xD300                   # 20 sprite blocks x 4 bytes: rest position, tile, attribute
OAM_INIT = 0xD400                   # 544 bytes: whole OAM table with the unused sprites hidden
POSES = [("idle_u64", 6), ("crouch_u64", 2), ("sweep_u64", 4)]
NFRAMES = sum(n for _, n in POSES)
BLOCKS_X, BLOCKS_Y = 5, 4           # 16x16 sprite blocks: 80x64 px
GROUND_Y = 144                      # top of the fighter on screen


def load_pose(name, n):
    with open(os.path.join(ASSETS, name + ".4bpp"), "rb") as f:
        tiles = f.read()
    with open(os.path.join(ASSETS, name + ".pal"), "rb") as f:
        pal = f.read()
    per = TILES_W * TILES_H * 32
    assert len(tiles) == per * n and len(pal) == 32, f"unexpected size in {name}"
    return [tiles[k * per:(k + 1) * per] for k in range(n)], pal


def frame_images():
    """Return (images, palettes): one 4096-byte image and one 32-byte palette per frame."""
    images, pals = [], []
    for name, n in POSES:
        frames, pal = load_pose(name, n)
        for fr in frames:
            img = bytearray(FRAME_BYTES)
            for ty in range(TILES_H):
                for tx in range(TILES_W):
                    src = (ty * TILES_W + tx) * 32
                    dst = (ty * 16 + tx) * 32
                    img[dst:dst + 32] = fr[src:src + 32]
            images.append(bytes(img))
            pals.append(pal)
    assert len(images) == NFRAMES
    return images, pals


def write_tables(rom):
    """Write the DMA source tables, palette address tables, OAM tables and palettes."""
    images, pals = frame_images()
    rom[IMG_BASE:IMG_BASE + FRAME_BYTES * NFRAMES] = b"".join(images)
    rom[PAL_BASE:PAL_BASE + 32 * NFRAMES] = b"".join(pals)
    for i in range(NFRAMES):
        rom[SRC_LO + i] = 0x00
        rom[SRC_HI + i] = 0x80 + ((i & 7) << 4)     # bank 2 at $8000, then $8000 + i*$1000
        rom[SRC_BK + i] = 2 + (i >> 3)
        pal_addr = PAL_BASE + 32 * i
        rom[PAL_LO + i] = pal_addr & 0xFF
        rom[PAL_HI + i] = pal_addr >> 8
    base = bytearray()
    for by in range(BLOCKS_Y):
        for bx in range(BLOCKS_X):
            base += bytes([16 * bx, GROUND_Y + 16 * by, 2 * bx + 32 * by, 0x30])
    assert len(base) == 80
    rom[OAM_BASE:OAM_BASE + 80] = base
    init = bytearray()
    for _ in range(128):
        init += bytes([0, 240, 0, 0])               # hidden
    high = bytearray(32)
    for n in range(BLOCKS_X * BLOCKS_Y):
        high[n // 4] |= 2 << ((n % 4) * 2)          # large size (16x16)
    rom[OAM_INIT:OAM_INIT + 512] = init
    rom[OAM_INIT + 512:OAM_INIT + 544] = high
    return images, pals
