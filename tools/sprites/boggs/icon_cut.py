"""Boggs the Tavern: the map icon. Keys the green background to transparent, crops to the building and fits it in a 192 px box.

Run: PYTHONDONTWRITEBYTECODE=1 python3 -I -B tools/sprites/boggs/icon_cut.py [SRC] [OUT]
Defaults: SRC is the uploaded icon, OUT is rumble/src/assets/venues/boggs.webp (relative to the repo root).
Green is keyed on the same test as the other venue icons: green clearly above red and blue. The anti-aliased edge
gets a partial alpha, and its green spill is pulled back toward the neutral colour so no green halo shows.
"""
import os
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads/f8095ed3-image.png"
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "..", "..", "rumble", "src", "assets", "venues", "boggs.webp")
BOX = 192


def key(rgb):
    a = rgb.astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = g - np.maximum(r, b)  # how far green sits above the other two
    # fully green where the spill is big, fully opaque where it is near zero, a ramp between
    alpha = np.clip(1.0 - (spill - 40.0) / 60.0, 0.0, 1.0)
    # pull spilled green back to the mean of red and blue on the partly transparent edge
    fix = np.minimum(g, np.maximum(r, b) + 8.0)
    out = a.copy()
    out[..., 1] = np.where(alpha < 1.0, fix, g)
    return out.astype(np.uint8), (alpha * 255).astype(np.uint8)


def main():
    im = Image.open(SRC).convert("RGB")
    rgb, alpha = key(np.asarray(im))
    rgba = Image.fromarray(np.dstack([rgb, alpha]), "RGBA")
    box = alpha.nonzero()
    y0, y1 = box[0].min(), box[0].max() + 1
    x0, x1 = box[1].min(), box[1].max() + 1
    fig = rgba.crop((x0, y0, x1, y1))
    s = BOX / max(fig.width, fig.height)
    fig = fig.resize((max(1, round(fig.width * s)), max(1, round(fig.height * s))), Image.LANCZOS)
    canvas = Image.new("RGBA", (BOX, BOX), (0, 0, 0, 0))
    canvas.paste(fig, ((BOX - fig.width) // 2, (BOX - fig.height) // 2), fig)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    canvas.save(OUT, "WEBP", lossless=True)
    print("saved", os.path.abspath(OUT), canvas.size, "figure", fig.size)


if __name__ == "__main__":
    main()
