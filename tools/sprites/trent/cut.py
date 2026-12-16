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
    "idle": ("/mnt/user-data/uploads/614446a1-image.png", 4),
    "walk": ("/mnt/user-data/uploads/a1c3c351-image.png", 6),
    "run": ("/mnt/user-data/uploads/8fa5c976-image.png", 4),
    "block": ("/mnt/user-data/uploads/590e63fc-image.png", 2),
    "jumpStart": ("/mnt/user-data/uploads/d919bc24-image.png", 2),
    "jumpAir": ("/mnt/user-data/uploads/68d435d2-image.png", 3),
    "jumpLand": ("/mnt/user-data/uploads/f329b94d-image.png", 1),
    "hitLight": ("/mnt/user-data/uploads/f520d700-image.png", 2),
    "dash": ("/mnt/user-data/uploads/0365ffcb-image.png", 6),
    "backDash": ("/mnt/user-data/uploads/eefbbee9-image.png", 6),
    "hitHeavy": ("/mnt/user-data/uploads/dac6167f-image.png", 4, [1, 2]),
    "knockdown": ("/mnt/user-data/uploads/eef36626-image.png", 2),
    "down": ("/mnt/user-data/uploads/2fd67ead-image.png", 1),
    "getUp": ("/mnt/user-data/uploads/0b8adfc5-image.png", 4, [4]),
    "turn": ("/mnt/user-data/uploads/cb2f6bfe-image.png", 4),
    "tagIn": ("/mnt/user-data/uploads/14b42e0f-image.png", 2),
    "tagOut": ("/mnt/user-data/uploads/2acb868b-image.png", 2),
    "taunt": ("/mnt/user-data/uploads/f14cd877-image.jpg", 4),
    "tauntB": ("/mnt/user-data/uploads/28197e17-image.png", 3),
    "crouchEnter": ("/mnt/user-data/uploads/aedbcf90-image.png", 2, [1]),
    # no standing figure in these two: they take the crouchEnter scale (222 / 1301), as all four share one canvas size
    "crouchIdle": ("/mnt/user-data/uploads/4d867a6d-image.png", 2, None, 222 / 1301),
    "crouchExit": ("/mnt/user-data/uploads/47e9a5cc-image.png", 2, [2]),
    "crouchLight": ("/mnt/user-data/uploads/0d4eb0f7-image.png", 3, None, 222 / 1301),
    "crouchHeavy": ("/mnt/user-data/uploads/2177a615-image.png", 3, [3]),
    "crouchKick": ("/mnt/user-data/uploads/d491131e-image.png", 3, None, 222 / 1301),
    "lightAttack": ("/mnt/user-data/uploads/2dd94fee-image.png", 3),
    # the second press of A: the game plays it from the lightAttack2 key
    "lightAttack2": ("/mnt/user-data/uploads/b2d57214-image.png", 3),
    "heavyAttack": ("/mnt/user-data/uploads/ef33f34b-image.png", 3),
    # frames 1 and 4 are the standing figure; 2 and 3 are the leg extended
    "kick": ("/mnt/user-data/uploads/6b852993-image.png", 4, [1, 4]),
    "jumpLight": ("/mnt/user-data/uploads/90393609-image.png", 3),
    # the wind-up holds the bass over the head, so the height cap sets this scale
    "jumpAttack": ("/mnt/user-data/uploads/2053e771-image.png", 3),
    "jumpKick": ("/mnt/user-data/uploads/95f0b725-image.png", 3),
    "grab": ("/mnt/user-data/uploads/6d29da36-image.png", 4),
    "carry": ("/mnt/user-data/uploads/84396622-image.png", 4),
    "slamForward": ("/mnt/user-data/uploads/8ea0fc86-image.png", 3),
    "slamBack": ("/mnt/user-data/uploads/dc089f21-image.png", 4, [4]),
    "bassPulse": ("/mnt/user-data/uploads/4fd27216-image.png", 2),
    "groovePull": ("/mnt/user-data/uploads/a6c34396-image.png", 2),
    "bassSlide": ("/mnt/user-data/uploads/3bfc9dec-image.png", 4, [1, 4]),
    "bassPop": ("/mnt/user-data/uploads/9ab1eb27-image.png", 3),
    "rhythmBreaker": ("/mnt/user-data/uploads/ec9a0122-image.png", 4),
    # Bass Rush (→→ + A): 4 frames, the lunge and the strike with its spark; Spinning Bass Swing (→→ + X): 6 frames with the blue arcs
    "trentBassRush": ("/mnt/user-data/uploads/a0aa097f-image.png", 4),
    "trentBassSpin": ("/mnt/user-data/uploads/26efff2e-image.png", 6),
    "bassDominance": ("/mnt/user-data/uploads/2b6863f7-image.png", 10),
    # the third hit of the A chain: the bass is raised over the shoulder in frame 1
    "lightAttack3": ("/mnt/user-data/uploads/427d2c07-image.png", 4),
    # victory: bass up by the neck, bass overhead, grin with the bass on its strap, bass in one hand
    "victory": ("/mnt/user-data/uploads/806b7082-image.jpg", 4),
}
OUT = "/home/claude/trent_work/out"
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


# sheets whose blue effects (sonic rings, groove lines) float apart from the figure: keep them too
EFFECTS = {"bassPulse", "bassSlide", "groovePull", "bassPop", "rhythmBreaker", "bassDominance", "trentBassRush", "trentBassSpin"}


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
