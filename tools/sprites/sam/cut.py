import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

STAND = 222      # standing figure height in the strip
CELL_H = 232     # row height used by the other fighters' strips
FEET_Y = 227     # feet sit on this line inside the cell
PAD = 12         # horizontal padding per cell
MIN_PART = 120   # keep every separate piece this big: sparks, dust, the orange drum-hit flash

# batch 1 of PROMPTS.md, in the order of the rows: (green-screen upload, frames)
SRC = {
    "idle": ("/mnt/user-data/uploads/597ecc81-image.jpg", 4),
    "walk": ("/mnt/user-data/uploads/8ef688a3-image.jpg", 6),
    "run": ("/mnt/user-data/uploads/b13c6b31-image.jpg", 4),
    "block": ("/mnt/user-data/uploads/47259638-image.jpg", 2),
    "lightAttack": ("/mnt/user-data/uploads/caaf0611-image.jpg", 3),
    "heavyAttack": ("/mnt/user-data/uploads/19a3e840-image.jpg", 3),
    "kick": ("/mnt/user-data/uploads/5881ba01-image.jpg", 4),
    "hitLight": ("/mnt/user-data/uploads/414c0792-image.jpg", 2),
}
OUT = "/home/claude/trent_work/sam_out"
os.makedirs(OUT, exist_ok=True)


def fg_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ~((g > r + 50) & (g > b + 50))


def splits(fg, n):
    prof = fg.sum(axis=0).astype(float)
    sm = np.convolve(prof, np.ones(31) / 31, mode="same")
    w = fg.shape[1]
    cuts = []
    for i in range(1, n):
        c = int(i * w / n)
        half = w // (2 * n)
        lo, hi = max(0, c - half), min(w, c + half)
        cuts.append(lo + int(np.argmin(sm[lo:hi])))
    return cuts


def extract(path, n):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fg = fg_mask(a)
    cuts = splits(fg, n)
    bounds = [0] + cuts + [a.shape[1]]
    frames = []
    for i in range(n):
        x0, x1 = bounds[i], bounds[i + 1]
        m = fg[:, x0:x1]
        lab, nlab = ndi.label(m)
        sizes = ndi.sum(m, lab, range(1, nlab + 1))
        keep = np.zeros(m.shape, dtype=bool)
        for k in range(nlab):
            if sizes[k] >= MIN_PART:
                keep |= lab == (k + 1)
        if not keep.any():
            keep = lab == (1 + int(np.argmax(sizes)))
        ys, xs = np.where(keep)
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        rgb = a[:, x0:x1][y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        # despill green on the edge pixels
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
        frames.append(Image.fromarray(rgba, "RGBA"))
        print("  frame", i + 1, "h", y1 - y0 + 1, "w", xr - xl + 1)
    return frames


def idle_base():
    # every row uses the idle figure's scale, so the block and the wind-ups are the same size as the stance
    frames = extract(SRC["idle"][0], SRC["idle"][1])
    base = STAND / float(np.median([f.height for f in frames]))
    print("idle base scale", round(base, 4))
    return base


def build(name, n, base):
    print(name)
    frames = extract(SRC[name][0], n)
    heights = [f.height for f in frames]
    # feet sit on FEET_Y, so no frame may be taller than FEET_Y or its top is clipped
    s = min(base, FEET_Y / float(max(heights)))
    scaled = []
    for f in frames:
        nw, nh = max(1, round(f.width * s)), max(1, round(f.height * s))
        scaled.append(f.convert("RGBa").resize((nw, nh), Image.LANCZOS).convert("RGBA"))
    cw = max(f.width for f in scaled) + 2 * PAD
    sheet = Image.new("RGBA", (cw * n, CELL_H), (0, 0, 0, 0))
    for i, f in enumerate(scaled):
        left = i * cw + (cw - f.width) // 2
        top = FEET_Y - f.height
        sheet.alpha_composite(f, (left, top))
    print(name, "scale", round(s, 4), "cell", cw, "x", CELL_H, "frames", n)
    out = os.path.join(OUT, name + ".webp")
    sheet.save(out, "WEBP", quality=92, method=6)
    prev = Image.new("RGBA", sheet.size, (60, 60, 60, 255))
    d = ImageDraw.Draw(prev)
    for y in range(0, sheet.height, 16):
        for x in range(0, sheet.width, 16):
            if (x // 16 + y // 16) % 2:
                d.rectangle([x, y, x + 15, y + 15], fill=(90, 90, 90, 255))
    prev.alpha_composite(sheet)
    prev.convert("RGB").save(os.path.join(OUT, name + "_preview.png"))
    return out, cw, s


if __name__ == "__main__":
    names = sys.argv[1:] or list(SRC)
    base = idle_base()
    for nm in names:
        build(nm, SRC[nm][1], base)
