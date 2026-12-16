import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

STAND = 222      # standing figure height in the strip
CELL_H = 232     # row height used by the other fighters' strips
FEET_Y = 227     # feet sit on this line inside the cell
PAD = 12         # horizontal padding per cell

SRC = {
    # walk: 6 frames, an easy stride with the guitar across the body
    "walk": ("/mnt/user-data/uploads/adcb1d03-image.png", 6),
    # idle: 4 frames, guitar across the body, a loose sway
    "idle": ("/mnt/user-data/uploads/c4a31d5a-image.png", 4),
    # victory: rose flipped up, rose caught in his teeth, cap tipped, guitar raised with the rose held
    "victory": ("/mnt/user-data/uploads/af2eff16-image.png", 4),
}
OUT = "/home/claude/don_work/out"
os.makedirs(OUT, exist_ok=True)


def fg_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # only the bright #00FF00 screen is background: the rose's dark green stem and leaves stay
    return ~((g > r + 50) & (g > b + 50) & (g > 170))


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


# sheets whose blue effects (sonic rings, groove lines) float apart from the figure: keep them too
EFFECTS = set()
KEEP_ALL = {"victory"}


def extract(name, path, n):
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
        keep = lab == (1 + int(np.argmax(sizes)))
        if name in KEEP_ALL:
            # the rose floats clear of the figure in frame 1: keep every sizeable piece
            for k in range(1, nlab + 1):
                if sizes[k - 1] >= 120:
                    keep |= lab == k
        if name in EFFECTS:
            for k in range(1, nlab + 1):
                comp = lab == k
                if sizes[k - 1] < 120:
                    continue
                px = a[:, x0:x1][comp]
                if px[:, 2].mean() > px[:, 0].mean() + 40:
                    keep |= comp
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
        print(name, "frame", i + 1, "x", x0 + xl, x0 + xr, "h", y1 - y0 + 1, "w", xr - xl + 1)
    return frames


def build(name, n):
    path = SRC[name][0]
    frames = extract(name, path, n)
    heights = [f.height for f in frames]
    # the standing figure sets the size: the median of the reference frames (all frames unless the
    # SRC entry gives a 1-based list, for a sheet whose other frames lie or fall)
    ref = SRC[name][2] if len(SRC[name]) > 2 else None
    ref_h = [heights[i - 1] for i in ref] if ref else heights
    # a fixed scale (4th entry) is for a sheet with no standing figure
    fixed = SRC[name][3] if len(SRC[name]) > 3 else None
    base = fixed if fixed is not None else STAND / float(np.median(ref_h))
    # feet sit on FEET_Y, so no frame may be taller than FEET_Y or its top is clipped
    s = min(base, FEET_Y / float(max(heights)))
    scaled = []
    for f in frames:
        nw, nh = max(1, round(f.width * s)), max(1, round(f.height * s))
        scaled.append(f.convert("RGBa").resize((nw, nh), Image.LANCZOS).convert("RGBA"))
    cw = max(f.width for f in scaled) + 2 * PAD
    sheet = Image.new("RGBA", (cw * n, CELL_H), (0, 0, 0, 0))
    tops = []
    for i, f in enumerate(scaled):
        left = i * cw + (cw - f.width) // 2
        top = FEET_Y - f.height
        tops.append((top, top + f.height))
        sheet.alpha_composite(f, (left, top))
    print(name, "scale", round(s, 4), "cell", cw, "x", CELL_H, "tops/bottoms", tops)
    out = os.path.join(OUT, name + ".webp")
    sheet.save(out, "WEBP", quality=92, method=6)
    # preview on a checker background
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
    for nm in sys.argv[1:]:
        build(nm, SRC[nm][1])
