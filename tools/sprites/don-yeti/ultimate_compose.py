"""Build Don Yeti's ultimate strip from frames of rows already wired (no new art).
Run from the repo root: python3 -B tools/sprites/don-yeti/ultimate_compose.py"""
from PIL import Image

D = "rumble/src/assets/sprites/don-yeti/"
CELL_H = 232
# (row, frames in that row, 1-based frame): the strum flurry, the Neck Thrust, then the rose finish
PLAN = [("donStrum", 4, 1), ("donStrum", 4, 2), ("donStrum", 4, 3), ("donStrum", 4, 4), ("donStrum", 4, 2), ("donStrum", 4, 3),
        ("special1", 4, 2), ("special1", 4, 3),
        ("victory", 4, 1), ("victory", 4, 2), ("victory", 4, 3), ("victory", 4, 4)]


def cell(name, n, i):
    im = Image.open(D + name + ".webp").convert("RGBA")
    w = im.width // n
    return im.crop(((i - 1) * w, 0, i * w, im.height))


cells = [cell(*p) for p in PLAN]
cw = max(c.width for c in cells)
out = Image.new("RGBA", (cw * len(cells), CELL_H), (0, 0, 0, 0))
for k, c in enumerate(cells):
    out.alpha_composite(c, (k * cw + (cw - c.width) // 2, 0))
out.save(D + "ultimate.webp", "WEBP", quality=92, method=6)
prev = Image.new("RGBA", out.size, (70, 70, 70, 255))
prev.alpha_composite(out)
prev.convert("RGB").save("/home/claude/don_work/ultimate_preview.png")
print("cell", cw, "frames", len(cells))
