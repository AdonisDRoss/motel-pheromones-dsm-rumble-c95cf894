#!/usr/bin/env python3
"""Convert a horizontal strip of sprite frames to SNES 4bpp tiles and a 16-colour palette.

Usage:
  python3 convert_sprite.py <sheet.webp> <frames> <out_dir> <name> [target_height]

With target_height (a multiple of 8), every frame is scaled to that height first.

Reads the sheet only (never writes into rumble/). Writes:
  <name>.pal   16 x BGR555 colours, 2 bytes each, little-endian. Entry 0 is transparent.
  <name>.4bpp  8x8 tiles, 32 bytes each, frame by frame, row-major within a frame.
  <name>.json  layout: tile grid per frame, crop box in source cell coordinates, colour counts.

The frames share one crop box (the union of their opaque areas, rounded to 8 pixels),
so a frame lines up with the others when the animation plays. A pixel is opaque when
its alpha is at least 128. Colours 1-15 come from median cut over the opaque pixels of
all frames together.
"""
import json
import os
import sys

from PIL import Image

OPAQUE = 128


def snes_colour(r, g, b):
    """8-bit RGB to BGR555: bits 0-4 red, 5-9 green, 10-14 blue."""
    r5, g5, b5 = (round(c * 31 / 255) for c in (r, g, b))
    return r5 | (g5 << 5) | (b5 << 10)


def unpack_colour(v):
    """BGR555 back to approximate 8-bit RGB."""
    return tuple(round(((v >> s) & 31) * 255 / 31) for s in (0, 5, 10))


def encode_tile(grid):
    """8x8 grid of palette indices (0-15) to 32 bytes of SNES 4bpp planar data."""
    out = bytearray(32)
    for y in range(8):
        planes = [0, 0, 0, 0]
        for x in range(8):
            v = grid[y][x]
            bit = 7 - x  # leftmost pixel is the high bit
            for p in range(4):
                if (v >> p) & 1:
                    planes[p] |= 1 << bit
        out[2 * y] = planes[0]
        out[2 * y + 1] = planes[1]
        out[16 + 2 * y] = planes[2]
        out[17 + 2 * y] = planes[3]
    return bytes(out)


def decode_tile(b):
    grid = [[0] * 8 for _ in range(8)]
    for y in range(8):
        p0, p1, p2, p3 = b[2 * y], b[2 * y + 1], b[16 + 2 * y], b[17 + 2 * y]
        for x in range(8):
            bit = 7 - x
            grid[y][x] = ((p0 >> bit) & 1) | (((p1 >> bit) & 1) << 1) \
                | (((p2 >> bit) & 1) << 2) | (((p3 >> bit) & 1) << 3)
    return grid


def main():
    sheet, frames, out_dir, name = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
    target_h = int(sys.argv[5]) if len(sys.argv) > 5 else None
    im = Image.open(sheet).convert("RGBA")
    W, H = im.size
    cw = W // frames
    cells = [im.crop((k * cw, 0, (k + 1) * cw, H)) for k in range(frames)]

    # Shared crop box: union of the opaque areas, rounded out to multiples of 8.
    boxes = []
    for c in cells:
        mask = c.getchannel("A").point(lambda a: 255 if a >= OPAQUE else 0)
        boxes.append(mask.getbbox())
    if len(sys.argv) > 6:
        # Explicit box "x0,y0,x1,y1" in cell coordinates, so several sheets share one anchor.
        x0, y0, x1, y1 = (int(v) for v in sys.argv[6].split(","))
    else:
        x0 = min(b[0] for b in boxes) // 8 * 8
        y0 = min(b[1] for b in boxes) // 8 * 8
        x1 = -(-max(b[2] for b in boxes) // 8) * 8
        y1 = -(-max(b[3] for b in boxes) // 8) * 8
    w, h = x1 - x0, y1 - y0
    crops = [c.crop((x0, y0, x1, y1)) for c in cells]

    # Optional scale: resize every frame to the same target height (a multiple of 8).
    # Resizing happens in premultiplied alpha so edges don't pick up the colour of
    # the transparent pixels around them.
    scale = 1.0
    if target_h:
        new_h = target_h
        new_w = -(-round(w * new_h / h) // 8) * 8
        scale = new_h / h
        crops = [c.convert("RGBa").resize((new_w, new_h), Image.LANCZOS).convert("RGBA") for c in crops]
        w, h = new_w, new_h

    # Palette: median cut over every opaque pixel of every frame.
    opaque = []
    for c in crops:
        px = c.load()
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a >= OPAQUE:
                    opaque.append((r, g, b))
    sample = Image.new("RGB", (len(opaque), 1))
    sample.putdata(opaque)
    q = sample.quantize(colors=15, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:15 * 3]
    pal += [0] * (15 * 3 - len(pal))
    colours = [tuple(pal[k * 3:k * 3 + 3]) for k in range(15)]

    cache = {}

    def nearest(rgb):
        """Index 0-14 of the closest of the 15 palette colours."""
        if rgb not in cache:
            cache[rgb] = min(range(15), key=lambda k: sum((rgb[i] - colours[k][i]) ** 2 for i in range(3)))
        return cache[rgb]

    # Map every frame to indices: 0 = transparent, 1-15 = palette entries.
    grids = []
    for c in crops:
        px = c.load()
        grids.append([[0 if px[x, y][3] < OPAQUE else nearest(px[x, y][:3]) + 1 for x in range(w)]
                      for y in range(h)])

    tw, th = w // 8, h // 8
    tiles = bytearray()
    for g in grids:
        for ty in range(th):
            for tx in range(tw):
                tile = [[g[ty * 8 + yy][tx * 8 + xx] for xx in range(8)] for yy in range(8)]
                tiles += encode_tile(tile)

    palette = bytearray(2)  # entry 0 is transparent (written as 0)
    for k in range(15):
        palette += snes_colour(*pal[k * 3:k * 3 + 3]).to_bytes(2, "little")

    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, name + ".pal"), "wb") as f:
        f.write(palette)
    with open(os.path.join(out_dir, name + ".4bpp"), "wb") as f:
        f.write(tiles)

    colours_used = [len({v for row in g for v in row} - {0}) for g in grids]
    meta = {
        "source": os.path.basename(sheet),
        "frames": frames,
        "cell_width": cw,
        "crop_box": [x0, y0, x1, y1],
        "scale": round(scale, 4),
        "size_px": [w, h],
        "tile_grid": [tw, th],
        "tiles_per_frame": tw * th,
        "colours_used_per_frame": colours_used,
        "format": "SNES 4bpp planar, 8x8 tiles, 32 bytes each; colour 0 transparent; "
                  "palette BGR555 x16 with entry 0 unused; frames in sheet order",
    }
    with open(os.path.join(out_dir, name + ".json"), "w") as f:
        json.dump(meta, f, indent=2)

    # Verify: decode the written files and compare with the indices we meant to write.
    with open(os.path.join(out_dir, name + ".4bpp"), "rb") as f:
        data = f.read()
    with open(os.path.join(out_dir, name + ".pal"), "rb") as f:
        pdata = f.read()
    assert len(data) == frames * tw * th * 32, "tile data size mismatch"
    assert len(pdata) == 32, "palette size mismatch"
    per = tw * th * 32
    for fi, g in enumerate(grids):
        for ty in range(th):
            for tx in range(tw):
                off = fi * per + (ty * tw + tx) * 32
                got = decode_tile(data[off:off + 32])
                want = [[g[ty * 8 + yy][tx * 8 + xx] for xx in range(8)] for yy in range(8)]
                assert got == want, f"tile mismatch frame {fi} tile {tx},{ty}"

    # Colour error: source opaque pixels against the SNES colour they were given.
    errs = []
    for fi, c in enumerate(crops):
        g = grids[fi]
        for y in range(h):
            for x in range(w):
                if g[y][x] == 0:
                    continue
                r, gg, b, _ = c.getpixel((x, y))
                v = int.from_bytes(pdata[g[y][x] * 2:g[y][x] * 2 + 2], "little")
                pr, pg, pb = unpack_colour(v)
                errs.append(max(abs(r - pr), abs(gg - pg), abs(b - pb)))
    print(f"{name}: crop {w}x{h} px, tiles {tw}x{th} per frame, frames {frames}")
    print(f"  colours used per frame: {colours_used}")
    print(f"  palette entries: 15, max channel error {max(errs)}, mean {sum(errs)/len(errs):.2f}")
    print(f"  wrote {len(tiles)} tile bytes, {len(palette)} palette bytes; decode check passed")


if __name__ == "__main__":
    main()
