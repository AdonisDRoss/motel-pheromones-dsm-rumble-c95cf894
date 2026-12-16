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
    # run: 4 frames, a lean-forward jog
    "run": ("/mnt/user-data/uploads/4485af7b-image.png", 4),
    # block: 2 frames, the guitar raised like a shield
    "block": ("/mnt/user-data/uploads/38ee21d3-image.png", 2),
    # jumpStart: 2 frames, the crouch and the push off
    "jumpStart": ("/mnt/user-data/uploads/4bc8c3f2-image.png", 2),
    # jumpAir: 3 frames, knees tucked, in the air
    "jumpAir": ("/mnt/user-data/uploads/a56f6e51-image.png", 3),
    # dash: 6 frames, a low lunge
    "dash": ("/mnt/user-data/uploads/2993aa9a-image.png", 6),
    # hitLight: 2 frames, the head snap and the stagger
    "hitLight": ("/mnt/user-data/uploads/2fe374b9-image.png", 2),
    # hitHeavy: 4 frames, the cap flying off, thrown back
    "hitHeavy": ("/mnt/user-data/uploads/4ad93fbe-image.png", 4),
    # --- batch 2 ---
    # jumpLand: 1 frame, a soft landing (fixed scale: the knees-bent figure is shorter than a standing one)
    "jumpLand": ("/mnt/user-data/uploads/0fcca2c6-image.png", 1, None, 0.1327),
    # knockdown: 2 frames, thrown back, then flat on his back (fixed scale: lying body about 205 px long)
    "knockdown": ("/mnt/user-data/uploads/7c78f6d0-image.png", 2, None, 0.159),
    # down: 1 frame, flat out, cap beside his head (fixed scale, same body length)
    "down": ("/mnt/user-data/uploads/71da47be-image.png", 1, None, 0.095),
    # getUp: 4 frames, sized from the standing last frame
    "getUp": ("/mnt/user-data/uploads/35ef7a75-image.png", 4, [4]),
    # backDash: 6 frames, a hop backward (fixed scale: the ready-stance frame comes to about 217 px)
    "backDash": ("/mnt/user-data/uploads/4e3bf282-image.png", 6, None, 0.262),
    # turn: 4 frames, a pivot on the heels, the last frame facing left
    "turn": ("/mnt/user-data/uploads/7b8ec098-image.png", 4),
    # tagIn: 2 frames, a stride in, then the guitar raised overhead (fixed scale)
    "tagIn": ("/mnt/user-data/uploads/f28f963e-image.png", 2, None, 0.2),
    # tagOut: 2 frames, a wave and a step back, the guitar on his back
    "tagOut": ("/mnt/user-data/uploads/e4288043-image.png", 2),
    # --- batch 3 ---
    "taunt": ("/mnt/user-data/uploads/5a3ebc75-image.png", 4),
    "tauntB": ("/mnt/user-data/uploads/37fa180c-image.png", 3),
    # crouch rows: drawn larger than the standing rows, so a fixed scale (crouch about 150 px, like Sam's)
    "crouchEnter": ("/mnt/user-data/uploads/2eb4c3d7-image.png", 2, None, 0.198),
    "crouchIdle": ("/mnt/user-data/uploads/3c04d341-image.png", 2, None, 0.148),
    "crouchExit": ("/mnt/user-data/uploads/7e2f3742-image.png", 2, [2]),
    "crouchLight": ("/mnt/user-data/uploads/1bdf8d8c-image.png", 3, None, 0.148),
    "crouchHeavy": ("/mnt/user-data/uploads/b537c1d5-image.png", 3, None, 0.148),
    "crouchKick": ("/mnt/user-data/uploads/e5a818b0-image.png", 3, None, 0.148),
    # --- batch 4: attacks ---
    "lightAttack": ("/mnt/user-data/uploads/96b03aca-image.png", 3, [3]),
    "lightAttack2": ("/mnt/user-data/uploads/eb9e00be-image.png", 3, [3]),
    # the overhead frame is taller than the cell, so the cut is clamped smaller and the sheet gets a row scale
    "lightAttack3": ("/mnt/user-data/uploads/8863ef74-image.png", 4, [1, 4]),
    "heavyAttack": ("/mnt/user-data/uploads/dc431c72-image.png", 3, None, 0.24),
    "kick": ("/mnt/user-data/uploads/8b2dc8f4-image.png", 4, [1, 4]),
    "jumpLight": ("/mnt/user-data/uploads/06c0bd82-image.png", 3, None, 0.225),
    "jumpAttack": ("/mnt/user-data/uploads/f6559c8d-image.png", 3, None, 0.225),
    "jumpKick": ("/mnt/user-data/uploads/b10a5987-image.png", 3, None, 0.225),
    # --- batch 5: grabs, slams and specials ---
    "grab": ("/mnt/user-data/uploads/126e46a0-image.png", 4, [1]),
    "carry": ("/mnt/user-data/uploads/01af7e98-image.png", 4),
    "slamHurricanrana": ("/mnt/user-data/uploads/593add77-image.png", 5, None, 0.232),
    "slamBack": ("/mnt/user-data/uploads/9e4d10a6-image.png", 4, None, 0.231),
    "donStrum": ("/mnt/user-data/uploads/86b52874-image.png", 4, [1, 4]),
    "spinKick": ("/mnt/user-data/uploads/2f59e4da-image.png", 7, [7]),
    # the Neck Thrust (the guitar neck jabbed out); the replacement uppercut is still to come
    "special1": ("/mnt/user-data/uploads/63888ea4-image.png", 4, [4]),
    "special2": ("/mnt/user-data/uploads/a50f05e9-image.png", 4, [4]),
    "donRush": ("/mnt/user-data/uploads/f8e371bd-image.png", 4, [4]),
    "donSpin": ("/mnt/user-data/uploads/96534af0-image.png", 6, [6]),
    # Strum Wave projectile: 4 looping frames of sound arcs (fixed scale: the widest wave comes to about 120 px tall)
    "donStrumWave": ("/mnt/user-data/uploads/9296d221-image.png", 4, None, 0.34),
    # Record Player (the flying guitar spin, ↓→ + B): 3 frames, the centre frame is the one that spins (stand-in art, to be redone)
    "recordPlayer": ("/mnt/user-data/uploads/6846f562-image.jpg", 3, None, 0.317),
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
    nz = np.where(prof > 0)[0]
    x0, x1 = (int(nz.min()), int(nz.max()) + 1) if len(nz) else (0, w)
    cuts = []
    for i in range(1, n):
        # split the span that holds figures (not the empty margins) into n windows
        c = int(x0 + i * (x1 - x0) / n)
        half = (x1 - x0) // (2 * n)
        lo, hi = max(0, c - half), min(w, c + half)
        win = sm[lo:hi]
        # the centre of the widest empty gap in the window (rows with a few figures and big margins), else the lowest point
        empty = win <= max(1.0, win.min() + 1.0)
        best, run0, best_len, run_len = None, 0, 0, 0
        for x, e in enumerate(list(empty) + [False]):
            if e:
                if run_len == 0:
                    run0 = x
                run_len += 1
            else:
                if run_len > best_len:
                    best, best_len = run0 + run_len // 2, run_len
                run_len = 0
        cuts.append(lo + (best if best is not None else int(np.argmin(win))))
    return cuts


# sheets whose blue effects (sonic rings, groove lines) float apart from the figure: keep them too
EFFECTS = set()
KEEP_ALL = {"victory", "hitHeavy", "down", "donStrumWave"}
# projectile rows: no figure, so the art is centred in the cell instead of standing on the feet line
CENTER = {"donStrumWave"}
# rows with no standing figure are sized by their tallest main figure (the cap and the rose are not counted): that frame draws at this height
TALLEST = {"jumpStart": 222, "jumpAir": 222, "dash": 222, "hitHeavy": 222}
MAIN_H = {}


# rows whose figures touch or overlap sideways (a kick reaching into the next frame): cut by figure, not by column
# spinKick: frames 5 and 6 overlap (frame 5's shoe sits on frame 6's guitar), so only frame 5 is kept, cut with a polygon along the shoe sole
BY_FIGURE = {"spinKick": {"seeds": 7, "poly": {4: [(1360, 250), (1717, 250), (1717, 576), (1790, 578), (1852, 592), (1838, 640), (1805, 712), (1790, 740), (1790, 1000), (1360, 1000)]}}}


def figure_owner(fg, n):
    """Label every foreground pixel with the figure (0..n-1, left to right) it belongs to.
    Seeds are the big blobs left after eroding the mask (this separates figures that only touch);
    every other pixel (thin effects, hair tips, a headstock) goes to its nearest seed."""
    for it in range(1, 31):
        er = ndi.binary_erosion(fg, iterations=it)
        lab, k = ndi.label(er)
        if k == 0:
            continue
        sizes = ndi.sum(er, lab, range(1, k + 1))
        seeds = [i + 1 for i in range(k) if sizes[i] > 3000]
        if len(seeds) == n:
            break
    else:
        raise SystemExit("figure_owner: could not find %d seeds" % n)
    cx = {sd: ndi.center_of_mass(lab == sd)[1] for sd in seeds}
    order = sorted(seeds, key=lambda sd: cx[sd])
    # grow each seed back out through the original mask (so a thin guitar neck stays with its own figure)
    own = np.zeros(fg.shape, dtype=np.int32)
    for idx, sd in enumerate(order):
        own[lab == sd] = idx + 1
    while True:
        grown = ndi.grey_dilation(own, size=(3, 3))
        new = np.where((own == 0) & fg, grown, own)
        if (new == own).all():
            break
        own = new
    # an effect that touches no figure goes to the nearest one
    left = fg & (own == 0)
    if left.any():
        _, (iy, ix) = ndi.distance_transform_edt(own == 0, return_indices=True)
        own = np.where(left, own[iy, ix], own)
    return np.where(fg, own - 1, -1)


def extract_by_figure(name, a, fg, n):
    cfg = BY_FIGURE[name]
    own = figure_owner(fg, cfg["seeds"])
    for idx, pts in cfg["poly"].items():
        poly = Image.new("L", (fg.shape[1], fg.shape[0]), 0)
        ImageDraw.Draw(poly).polygon(pts, fill=255)
        own[(own == idx) & (np.asarray(poly) == 0)] = -1
    n = cfg["seeds"]
    frames = []
    for i in range(n):
        keep = own == i
        ys, xs = np.where(keep)
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        MAIN_H.setdefault(name, []).append(int(y1 - y0 + 1))
        rgb = a[y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        frames.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha]), "RGBA"))
        print(name, "figure", i + 1, "x", xl, xr, "h", y1 - y0 + 1, "w", xr - xl + 1)
    return frames


def extract(name, path, n):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fg = fg_mask(a)
    if name in BY_FIGURE:
        return extract_by_figure(name, a, fg, n)
    cuts = splits(fg, n)
    bounds = [0] + cuts + [a.shape[1]]
    frames = []
    for i in range(n):
        x0, x1 = bounds[i], bounds[i + 1]
        m = fg[:, x0:x1]
        lab, nlab = ndi.label(m)
        sizes = ndi.sum(m, lab, range(1, nlab + 1))
        keep = lab == (1 + int(np.argmax(sizes)))
        MAIN_H.setdefault(name, []).append(int(np.ptp(np.where(keep.any(axis=1))[0]) + 1))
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
    if name in TALLEST:
        base = TALLEST[name] / float(max(MAIN_H[name]))
    else:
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
        top = (CELL_H - f.height) // 2 if name in CENTER else FEET_Y - f.height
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
