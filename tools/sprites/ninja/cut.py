"""Cut the ninja rows from their green-screen uploads into game strips.

Run from tools/sprites/ninja: python3 cut.py [row ...]
Output: /home/claude/ninja_out/<row>.webp and <row>_preview.png (on a checker background).

Each row's standing figure is scaled to STAND (222 px) by its own median figure height, because
the four rows come from four separate images. The feet sit on FEET_Y inside a CELL_H (232) cell,
the same layout as the other fighters' strips.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

STAND = 222      # standing figure height in the strip
CELL_H = 232     # row height used by the other fighters' strips
FEET_Y = 227     # feet sit on this line inside the cell
PAD = 12         # horizontal padding per cell
MIN_PART = 120   # keep every separate piece this big (drops green-screen fringe specks)

# the four rows of the first ninja batch: (green-screen upload, frames)
SRC = {
    "idle": ("/mnt/user-data/uploads/9de23c55-image.jpg", 4),
    "walk": ("/mnt/user-data/uploads/46e355c0-image.png", 6),
    "run": ("/mnt/user-data/uploads/e3adfb25-image.png", 4),
    "block": ("/mnt/user-data/uploads/2af1e9c6-image.png", 2),
    # batch 2: the movement and hit rows, in the order of the Standing and movement list
    "jumpStart": ("/mnt/user-data/uploads/6c032932-image.png", 2),
    "jumpAir": ("/mnt/user-data/uploads/eab0afab-image.png", 3),
    "jumpLand": ("/mnt/user-data/uploads/42a035b0-image.png", 1),
    "dash": ("/mnt/user-data/uploads/875b74d5-image.png", 6),
    "hitLight": ("/mnt/user-data/uploads/c5aff369-image.png", 2),
    "hitHeavy": ("/mnt/user-data/uploads/8efdf442-image.png", 4),
    "knockdown": ("/mnt/user-data/uploads/e4053de8-image.png", 2),
    "down": ("/mnt/user-data/uploads/4e9de2de-image.png", 1),
    # batch 3: the get-up, turn, tag and taunt rows, in the order of the Standing and movement list
    "getUp": ("/mnt/user-data/uploads/f003bbf9-image.png", 4),
    "turn": ("/mnt/user-data/uploads/4d986bb4-image.png", 4),
    "tagIn": ("/mnt/user-data/uploads/3a9dfea2-image.png", 2),
    "tagOut": ("/mnt/user-data/uploads/953b298e-image.png", 2),
    "taunt": ("/mnt/user-data/uploads/fd2e321d-image.png", 4),
    "tauntB": ("/mnt/user-data/uploads/82a3564e-image.png", 3),
    "victory": ("/mnt/user-data/uploads/38a56b2d-image.png", 4),
    # batch 4: the crouch and standing attack rows, in the order of the Crouch and Standing attacks list
    "crouchEnter": ("/mnt/user-data/uploads/41ed9a0f-image.png", 2),
    "crouchIdle": ("/mnt/user-data/uploads/0df561d4-image.png", 2),
    "lightAttack": ("/mnt/user-data/uploads/81e43cc4-image.png", 3),
    "lightAttack2": ("/mnt/user-data/uploads/789283b8-image.png", 3),
    "crouchKick": ("/mnt/user-data/uploads/ab6d476d-image.png", 3),
    # batch 5: the heavy, third light, kick and air rows, in the order of the Standing attacks and Air attacks lists
    "heavyAttack": ("/mnt/user-data/uploads/b29be3d3-image.png", 3),
    "lightAttack3": ("/mnt/user-data/uploads/ffe1c913-image.png", 4),
    "kick": ("/mnt/user-data/uploads/e7119fb5-image.png", 4),
    "jumpLight": ("/mnt/user-data/uploads/36da2d8d-image.png", 3),
    "jumpAttack": ("/mnt/user-data/uploads/ec992618-image.png", 3),
    "jumpKick": ("/mnt/user-data/uploads/ddcfa029-image.png", 3),
    # batch 6: the grab, carry and shuriken rows, in the order of the Grab and Specials lists
    "grab": ("/mnt/user-data/uploads/ee3cec3f-image.png", 4),
    "carry": ("/mnt/user-data/uploads/9b3a8029-image.png", 4),  # batch 9 redraw; the batch-6 upload (6667d42c) stays in git history
    # batch 7: the back throw, shuriken (redrawn with a visible star), smoke, blink cut, spin cut and blade storm rows
    "slamBack": ("/mnt/user-data/uploads/62bf9c42-image.png", 4),
    "ninjaShuriken": ("/mnt/user-data/uploads/ed79464b-image.png", 3),
    "ninjaSmoke": ("/mnt/user-data/uploads/eb3c4f84-image.png", 4),
    "ninjaBlinkCut": ("/mnt/user-data/uploads/4a9117dd-image.png", 4),
    "ninjaSpinCut": ("/mnt/user-data/uploads/479beb94-image.png", 6),
    "ninjaBladeStorm": ("/mnt/user-data/uploads/2751a3f7-image.png", 6),
}
# batch 8 redrew ninjaBlinkCut, ninjaSpinCut and ninjaBladeStorm; the earlier uploads stay in git history
# batch 10: the unused thrust (207053aa, the duplicate of 05fccca8) is the best guess for crouchLight, the low blade jab
SRC["crouchLight"] = ("/mnt/user-data/uploads/207053aa-image.png", 3)
# batch 11: the crouch exit (rising from the crouch), the crouch heavy (two-handed low cut) and the forward throw shove
SRC["crouchExit"] = ("/mnt/user-data/uploads/5a32c1b0-image.png", 2)
SRC["crouchHeavy"] = ("/mnt/user-data/uploads/36ffa8df-image.png", 3)
SRC["slamForward"] = ("/mnt/user-data/uploads/a0fd5761-image.png", 3)
# rows drawn low (lying down, crouching, or the dash lunge) keep the idle scale: a low pose's height says nothing about the character's size
LOW = {"knockdown", "down", "dash", "getUp", "crouchEnter", "crouchIdle", "crouchExit", "crouchKick", "crouchHeavy"}
# rows where something reaches above or around the figure (a katana or dagger overhead, a blade arc, a smoke cloud):
# the scale is measured on the dark body, not on the whole piece
BODY_MEASURE = {"jumpAir", "tagIn", "taunt", "tauntB", "heavyAttack", "lightAttack3", "jumpAttack", "slamBack", "ninjaSmoke", "ninjaBlinkCut", "ninjaSpinCut", "ninjaBladeStorm"}
# rows whose figures are separate pieces that overlap in x (a blade reaching into the next cell): cut by piece, not by x
PART_SPLIT = {"lightAttack3"}
# rows whose figure is one piece each, with a blade arc or a loose star that can cross the even split: cut by figure (see extract_figures)
FIGURE_SPLIT = {"ninjaShuriken", "ninjaBlinkCut"}
# batch 12: the shuriken star is drawn in code (rumble/src/game/shuriken.js), so the sheet keeps only the figure
FIGURE_ONLY = {"ninjaShuriken"}
# frame 1 of ninjaShuriken: the held star (its box in sheet pixels, and the shirt grey that replaces the star body)
HELD_STAR = {"ninjaShuriken": {"box": (100, 160, 30, 95), "fill": 43}}
OUT = "/home/claude/ninja_out"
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


def gap_splits(fg, n):
    # fallback: cut at the widest empty gaps between the figures, for when an even split lands in an empty margin
    occ = fg.sum(axis=0) > 0
    w = len(occ)
    gaps = []
    x = 0
    while x < w:
        if occ[x]:
            x += 1
            continue
        s = x
        while x < w and not occ[x]:
            x += 1
        if s > 0 and x < w:
            gaps.append((x - s, (s + x) // 2))
    gaps.sort(reverse=True)
    if len(gaps) < n - 1:
        raise SystemExit("need %d gaps between figures, found %d" % (n - 1, len(gaps)))
    return sorted(c for _, c in gaps[: n - 1])


def extract(path, n):
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fg = fg_mask(a)
    cuts = splits(fg, n)
    edges = [0] + cuts + [a.shape[1]]
    if any(not fg[:, edges[i]:edges[i + 1]].any() for i in range(n)):
        print("  even split hit an empty margin; cutting at the gaps between figures")
        cuts = gap_splits(fg, n)
    bounds = [0] + cuts + [a.shape[1]]
    frames = []
    mains = []
    bodies = []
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
        big = lab == (1 + int(np.argmax(sizes)))
        by = np.where(big.any(1))[0]
        mains.append(int(by.max() - by.min() + 1))
        ys, xs = np.where(keep)
        # the body is the thick dark part: an opening drops the black outline of the blade, which is only a few pixels wide
        dk = ndi.binary_opening((a[:, x0:x1].max(axis=2) < 110) & keep, structure=np.ones((7, 7)))
        dy = np.where(dk.any(1))[0]
        bodies.append(int(dy.max() - dy.min() + 1))
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        rgb = a[:, x0:x1][y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        # despill green on the edge pixels
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
        frames.append(Image.fromarray(rgba, "RGBA"))
        print("  frame", i + 1, "h", y1 - y0 + 1, "figure", mains[-1], "w", xr - xl + 1)
    return frames, mains, bodies


def extract_parts(path, n):
    # for an upload whose figures are separate pieces (a raised blade can reach into the next cell): one frame per piece, left to right
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fg = fg_mask(a)
    lab, nlab = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, nlab + 1))
    parts = [k + 1 for k in range(nlab) if sizes[k] >= MIN_PART]
    if len(parts) != n:
        raise SystemExit("need %d pieces, found %d" % (n, len(parts)))
    parts.sort(key=lambda k: ndi.center_of_mass(fg, lab, k)[1])
    frames, mains, bodies = [], [], []
    for k in parts:
        keep = lab == k
        ys, xs = np.where(keep)
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        mains.append(int(y1 - y0 + 1))
        dk = ndi.binary_opening((a.max(axis=2) < 110) & keep, structure=np.ones((7, 7)))
        dy = np.where(dk.any(1))[0]
        bodies.append(int(dy.max() - dy.min() + 1))
        rgb = a[y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        frames.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha]), "RGBA"))
        print("  piece h", y1 - y0 + 1, "figure", mains[-1], "w", xr - xl + 1)
    return frames, mains, bodies


def extract_figures(path, n, figure_only=False):
    # for an upload whose figure is one connected piece each, where a blade arc or a loose star can reach across the even split:
    # each figure keeps its own piece (with the blade attached to it), and every other piece goes to the third of the sheet that holds its centre
    im = Image.open(path).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fg = fg_mask(a)
    lab, nlab = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, nlab + 1))
    figs = sorted((int(k) + 1 for k in np.argsort(-sizes)[:n]), key=lambda k: ndi.center_of_mass(fg, lab, k)[1])
    fig_frame = {k: i for i, k in enumerate(figs)}
    w = a.shape[1]
    pieces = {i: [] for i in range(n)}
    for k in range(nlab):
        if sizes[k] < MIN_PART:
            continue
        lbl = k + 1
        if lbl in fig_frame:
            pieces[fig_frame[lbl]].append(lbl)
        else:
            cx = ndi.center_of_mass(fg, lab, lbl)[1]
            pieces[min(n - 1, int(cx * n / w))].append(lbl)
    frames, mains, bodies = [], [], []
    for i, k in enumerate(figs):
        keep = (lab == k) if figure_only else np.isin(lab, pieces[i])
        fig = lab == k
        fy = np.where(fig.any(1))[0]
        mains.append(int(fy.max() - fy.min() + 1))
        dk = ndi.binary_opening((a.max(axis=2) < 110) & fig, structure=np.ones((7, 7)))
        dy = np.where(dk.any(1))[0]
        bodies.append(int(dy.max() - dy.min() + 1))
        ys, xs = np.where(keep)
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        rgb = a[y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        frames.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha]), "RGBA"))
        print("  figure", i + 1, "h", y1 - y0 + 1, "figure", mains[-1], "w", xr - xl + 1, "pieces", len(pieces[i]))
    return frames, mains, bodies


def idle_scale():
    # the idle figure's scale, which the low rows keep
    _, mains, _ = extract(SRC["idle"][0], SRC["idle"][1])
    return STAND / float(np.median(mains))


def build(name, n):
    print(name)
    if name in FIGURE_ONLY:
        frames, mains, bodies = extract_figures(SRC[name][0], n, figure_only=True)
    else:
        extractor = extract_parts if name in PART_SPLIT else extract_figures if name in FIGURE_SPLIT else extract
        frames, mains, bodies = extractor(SRC[name][0], n)
    if name in LOW:
        base = idle_scale()
    elif name in BODY_MEASURE:
        base = STAND / float(np.median(bodies))
    else:
        base = STAND / float(np.median(mains))
    # feet sit on FEET_Y, so no figure may be taller than FEET_Y or its top is clipped. A row that holds the katana overhead
    # keeps the body scale and gets a taller cell instead: the game draws a sheet at its own height, with the feet on the bottom edge
    s = base if name in BODY_MEASURE else min(base, FEET_Y / float(max(mains)))
    scaled = []
    for f in frames:
        nw, nh = max(1, round(f.width * s)), max(1, round(f.height * s))
        scaled.append(f.convert("RGBa").resize((nw, nh), Image.LANCZOS).convert("RGBA"))
    cw = max(f.width for f in scaled) + 2 * PAD
    bottom = CELL_H - FEET_Y                      # the margin under the feet
    cell_h = max(CELL_H, max(f.height for f in scaled) + bottom)
    feet = cell_h - bottom
    sheet = Image.new("RGBA", (cw * n, cell_h), (0, 0, 0, 0))
    for i, f in enumerate(scaled):
        left = i * cw + (cw - f.width) // 2
        top = feet - f.height
        sheet.alpha_composite(f, (left, top))
    print(name, "scale", round(s, 4), "cell", cw, "x", cell_h, "frames", n, "median figure", int(np.median(mains)))
    if name in HELD_STAR:
        hs = HELD_STAR[name]
        # the held star in frame 1 is drawn in code now (shuriken.js), so its grey body is filled with the shirt colour
        arr = np.array(sheet).astype(np.int32)
        x0, x1, y0, y1 = hs["box"]
        sub = arr[y0:y1, x0:x1]
        r, g, b, al = sub[..., 0], sub[..., 1], sub[..., 2], sub[..., 3]
        mx = np.maximum(np.maximum(r, g), b)
        mn = np.minimum(np.minimum(r, g), b)
        star = (al > 0) & (mn > 75) & ((mx - mn) < 32)
        for c in range(3):
            sub[..., c] = np.where(star, hs["fill"], sub[..., c])
        arr[y0:y1, x0:x1] = sub
        sheet = Image.fromarray(arr.astype(np.uint8), "RGBA")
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
    for nm in names:
        build(nm, SRC[nm][1])
