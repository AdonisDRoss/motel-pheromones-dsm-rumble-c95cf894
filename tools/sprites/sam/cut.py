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
    # batch 3: the jump rows sit on the same baseline as the rest, because the game lifts the fighter in the air
    "jumpStart": ("/mnt/user-data/uploads/05c5bb8d-image.png", 2),
    "jumpAir": ("/mnt/user-data/uploads/ccc4af78-image.png", 3),
    "jumpLand": ("/mnt/user-data/uploads/da76b9b9-image.png", 1),
    "dash": ("/mnt/user-data/uploads/0e9f7112-image.png", 6),
    "hitHeavy": ("/mnt/user-data/uploads/44d97933-image.png", 4),
    "knockdown": ("/mnt/user-data/uploads/d0fe337f-image.png", 2),
    "getUp": ("/mnt/user-data/uploads/276f89e3-image.png", 4),
    "turn": ("/mnt/user-data/uploads/97aba121-image.png", 4),
    # batch 4: the same per-row standing figure as batch 3
    "down": ("/mnt/user-data/uploads/eff7cb62-image.png", 1),
    "tagIn": ("/mnt/user-data/uploads/1513e2ef-image.png", 2),
    "tagOut": ("/mnt/user-data/uploads/14d91785-image.png", 2),
    "taunt": ("/mnt/user-data/uploads/5c6d9dcc-image.png", 4),
    "tauntB": ("/mnt/user-data/uploads/47fdae7f-image.png", 3),
    "victory": ("/mnt/user-data/uploads/3a34a1a3-image.png", 4),
    "jumpLight": ("/mnt/user-data/uploads/3da115aa-image.png", 3),
    "jumpAttack": ("/mnt/user-data/uploads/ae6586c4-image.png", 3),
    # batch 2 (crouch set, light 1 of crouch, shown in the uploads of the current batch)
    "crouchEnter": ("/mnt/user-data/uploads/27666b28-image.png", 2),
    "crouchIdle": ("/mnt/user-data/uploads/58f23b37-image.png", 2),
    "crouchExit": ("/mnt/user-data/uploads/5e3ff40e-image.png", 2),
    "crouchLight": ("/mnt/user-data/uploads/94385749-image.png", 3),
    "crouchHeavy": ("/mnt/user-data/uploads/af9c73b8-image.png", 3),
    "crouchKick": ("/mnt/user-data/uploads/ebd6c800-image.png", 3),
    "lightAttack2": ("/mnt/user-data/uploads/164d4b26-image.png", 3),
    "lightAttack3": ("/mnt/user-data/uploads/ad3cc3fa-image.png", 4),
    # specials and ultimate, with their effects painted into the rows (the flashes and shockwave rings are kept)
    "special1": ("/mnt/user-data/uploads/cd7c4ab0-image.png", 3),
    "special2": ("/mnt/user-data/uploads/9f418d5d-image.png", 3),
    "ultimate": ("/mnt/user-data/uploads/d04107d5-image.png", 4),
    # Drum Solo (PROMPTS.md, Ultimate): the drum fall in the air and the stick spin after the landing
    "ultFall": ("/mnt/user-data/uploads/8d529b0b-image.jpg", 4),
    "ultSpin": ("/mnt/user-data/uploads/5cb5c699-image.png", 6),
    # Sam's throw poses for Cymbal Toss and Stick Throw (PROMPTS.md, Throws)
    "samCymbalThrow": ("/mnt/user-data/uploads/dc4f52eb-image.png", 3),
    "samStickThrow": ("/mnt/user-data/uploads/d7802b86-image.png", 3),
    # Sam's rush and spin (PROMPTS.md, Rushes and spins): Drum Rush (→→ + A) and Cymbal Spin (→→ + X)
    "samDrumRush": ("/mnt/user-data/uploads/a125f208-image.png", 4),
    "samCymbalSpin": ("/mnt/user-data/uploads/6eef0958-image.png", 6),
    # batch 5: the rows still uploaded and unwired
    "jumpKick": ("/mnt/user-data/uploads/1a22f526-image.png", 3),
    "grab": ("/mnt/user-data/uploads/9168fbd3-image.png", 4),
    "carry": ("/mnt/user-data/uploads/4c42af0a-image.png", 4),
    "slamForward": ("/mnt/user-data/uploads/b59d6106-image.png", 3),
    "slamBack": ("/mnt/user-data/uploads/dde1ac3d-image.png", 4),
}
# the carry's frame 1 is missing an arm, so frame 1 is taken from frame 4 (the arm is down there)
FRAME1_FROM = {"carry": 3}
# crouch rows: the crouch figure is about 65 percent of the 222 px stand, so it is set to 144 px
CROUCH = {"crouchEnter", "crouchIdle", "crouchExit", "crouchLight", "crouchHeavy", "crouchKick"}
CROUCH_H = 144
OUT = "/home/claude/trent_work/sam_out"
os.makedirs(OUT, exist_ok=True)
# batch 1 rows keep the idle scale (as committed); their sources share the idle framing.
# batch 3 sources are drawn at a larger zoom, so each of their rows sets its own figure to STAND instead.
BATCH1 = {"idle", "walk", "run", "block", "lightAttack", "heavyAttack", "kick", "hitLight"}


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
    mains = []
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
    return frames, mains


def idle_base():
    # every row uses the idle figure's scale, so the block and the wind-ups are the same size as the stance
    _, mains = extract(SRC["idle"][0], SRC["idle"][1])
    base = STAND / float(np.median(mains))
    print("idle base scale", round(base, 4))
    return base


def build(name, n, idle_b):
    print(name)
    frames, mains = extract(SRC[name][0], n)
    if name in FRAME1_FROM:
        src = FRAME1_FROM[name]
        frames[0], mains[0] = frames[src], mains[src]
    if name in CROUCH:
        # the crouch figure is 65 percent of the standing figure, so the row's own crouch figure is set to CROUCH_H
        base = CROUCH_H / float(np.median(mains))
    else:
        base = idle_b if name in BATCH1 else STAND / float(np.median(mains))
    # feet sit on FEET_Y, so no figure may be taller than FEET_Y or its top is clipped (effects may clip at the top)
    s = min(base, FEET_Y / float(max(mains)))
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
