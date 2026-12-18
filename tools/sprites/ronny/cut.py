# Ronny's cut sheets: the green-screen uploads -> one 232 px row per animation.
# Same pipeline as don-yeti/cut.py: the standing figure is STAND px tall in a CELL_H row, feet on FEET_Y.
# Lying rows (knockdown, down) are sized so the lying body is LYING_LEN px long, as Don Yeti's lying rows are.
# Usage: python3 cut.py [name ...]   (no names = all). Output goes to OUT; copy the webps to rumble/src/assets/sprites/ronny/.
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

STAND = 184      # standing figure height (Donny's figure is 184 px in his 256 px cell, so Ronny draws at his size)
CELL_H = 256     # row height: Donny's cells are 256 px, so the animator draws both at the same size
FEET_Y = 247     # feet sit on this line (Donny's idle feet sit on row 247)
PAD = 12         # horizontal padding per cell
LYING_LEN = 170  # lying body length: the same ratio to the standing figure as Don Yeti's 205 to 222

SRC = {
    # idle: 4 frames, a loose sway with the keytar across the belly
    "idle": ("/mnt/user-data/uploads/3404c455-image.png", 4),
    # walk: 6 frames, a swagger, the belly bouncing
    "walk": ("/mnt/user-data/uploads/b1658f2a-image.png", 6),
    # jumpAir: 3 frames, rising from a crouch, the top of the jump, coming down
    "jumpAir": ("/mnt/user-data/uploads/a14f7c61-image.png", 3),
    # hitLight: 2 frames, the head snaps back and the cap goes askew, then the recovery
    "hitLight": ("/mnt/user-data/uploads/638fbb56-image.png", 2),
    # hitHeavy: 2 frames, leaning in from the hit, then a hand to the belly
    "hitHeavy": ("/mnt/user-data/uploads/7e24db10-image.png", 2),
    # knockdown: 2 frames, thrown back with the cap flying, then flat on his back
    "knockdown": ("/mnt/user-data/uploads/f8217de9-image.png", 2),
    # down: 1 frame, flat on his back, the cap and the keytar on the floor beside him
    "down": ("/mnt/user-data/uploads/d1383059-image.png", 1),
    # getUp: 3 frames, up on one elbow, on one knee, then standing
    "getUp": ("/mnt/user-data/uploads/39eacadf-image.png", 3),
    # block: 2 frames, arms up in front of the face, the keytar as a shield
    "block": ("/mnt/user-data/uploads/162ef536-image.png", 2),
    # victory: 2 frames, hand on hip with the keytar raised, then a fist up and a wink
    "victory": ("/mnt/user-data/uploads/339e51c1-image.png", 2),
    # lightAttack (compliance jabs 1): 3 frames, rear hand back, jab out, back in guard
    "lightAttack": ("/mnt/user-data/uploads/259a5530-image.png", 3),
    # lightAttack2 (compliance jabs 2): 3 frames, the second jab
    "lightAttack2": ("/mnt/user-data/uploads/fbfc900d-image.png", 3),
    # lightAttack3 (compliance jabs 3): 3 frames, the third jab with a bigger lean
    "lightAttack3": ("/mnt/user-data/uploads/6ed40ded-image.png", 3),
    # heavyAttack (budget cut): 3 frames, belly drawn in, the belly shove, recovering
    "heavyAttack": ("/mnt/user-data/uploads/994e0be7-image.png", 3),
    # kick (cease and desist): 3 frames, knee up, the side kick out, the foot pulled back
    "kick": ("/mnt/user-data/uploads/78d895ae-image.png", 3),
    # ronnyNoise (noise ordinance): 4 frames, the keytar drawn back, the staff thrust, extended, recovering
    "ronnyNoise": ("/mnt/user-data/uploads/aaeb86e1-image.png", 4),
    # ronnyZoning (zoning violation, the belly ram, the redo): 4 frames, the windup leaning back, the belly launch, the bounce forward with the fist out, back up with a hand on the belly
    "ronnyZoning": ("/mnt/user-data/uploads/f4955313-image.png", 4),
    # ronnyClosure (venue closure, the ultimate): 6 frames, the keytar raised overhead, the smash into the floor, then the notice held up
    "ronnyClosure": ("/mnt/user-data/uploads/165ac731-image.png", 6),
    # ronnyDividend (dividend drop): 4 frames, the windup, the reach, the high kick, standing ready
    "ronnyDividend": ("/mnt/user-data/uploads/27fe23e9-image.png", 4),
    # ronnyLevitate (executive levitation, loops, the redo): 4 frames, upright in the air, arms out, a slight rise and sink, a tilt
    "ronnyLevitate": ("/mnt/user-data/uploads/c28d64f7-image.png", 4),
    # ronnyTornado (tornado eviction): 8 frames, crouch, wind-up, jump off, the kick turning in the air, the kick extended, landing, recovering
    "ronnyTornado": ("/mnt/user-data/uploads/1f674459-image.png", 8),
    # grab (the throw, away): 4 frames, the arms out to take hold, the hold, the throw, the arms back out
    "grab": ("/mnt/user-data/uploads/94789104-image.png", 4),
    # taunt (the base intro taunt): 4 frames, standing, the keytar in hand, a smug sway
    "taunt": ("/mnt/user-data/uploads/c6f687e5-image.png", 4),
    # ronnyTaunt (the second-half intro pose): one standing figure, the keytar across the body
    "ronnyTaunt": ("/mnt/user-data/uploads/e2a628f0-image.png", 1),
    # ronnyCoinToss (coin toss, down-back + A): 4 frames, the hand into the pocket, the arm flicking out, the arm extended, back to the keytar
    "ronnyCoinToss": ("/mnt/user-data/uploads/4775eb87-image.png", 4),
    # crouchIdle: 2 frames, the crouch hold, the keytar low across the belly
    "crouchIdle": ("/mnt/user-data/uploads/0159abd9-image.png", 2),
    # crouchLight: 3 frames, low in guard, the crouched jab, back low
    "crouchLight": ("/mnt/user-data/uploads/9336f85e-image.png", 3),
    # crouchHeavy: 3 frames, the low belly shove (best guess from the upload: the lunge with the arm out)
    "crouchHeavy": ("/mnt/user-data/uploads/5bec55a1-image.png", 3),
    # sweep: 3 frames, coiled low, one leg swept out along the floor with the keytar out for balance, back low
    "sweep": ("/mnt/user-data/uploads/ae720b2e-image.png", 3),
    # jumpPunch: 3 frames, the fist cocked at the chest, the punch in the air, falling with the arms loose
    "jumpPunch": ("/mnt/user-data/uploads/335f0c49-image.png", 3),
    # jumpAttack (air heavy, the belly drop; best guess from the upload): 3 frames, arms up and tucking, the body driving down, landing
    "jumpAttack": ("/mnt/user-data/uploads/3ba159e7-image.png", 3),
    # tauntB (the groove taunt): 4 frames, keytar overhead, the yell, the point and the wink, back to the keytar
    "tauntB": ("/mnt/user-data/uploads/7a5024b0-image.png", 4),
    # carry (holding a foe after a grab): 2 frames, arms out at the waist with the hands open, bouncing a little
    "carry": ("/mnt/user-data/uploads/ff4d771b-image.png", 2),
    # tagOut: 3 frames, one arm raised to the partner, half turned away with the keytar to the chest, walking off
    "tagOut": ("/mnt/user-data/uploads/f46d3605-image.png", 3),
    # tagIn: 3 frames, running in low, sliding in on one knee with the arm out, standing ready with the keytar in front
    "tagIn": ("/mnt/user-data/uploads/a515a853-image.png", 3),
    # jumpKick (air kick): 3 frames, knee tucked, the leg kicked out in the air, the leg pulling back
    "jumpKick": ("/mnt/user-data/uploads/c2bc5270-image.png", 3),
    # slamBelly (belly body slam, B while carrying): 4 frames, he jumps up with the foe, lets go, drops belly-first on them, back on his knees
    "slamBelly": ("/mnt/user-data/uploads/cf645dd6-image.png", 4),
    # slamSuplex (back suplex, Y while carrying): 3 frames, he hooks the foe at the waist, lifts overhead, then arches back and drops the foe behind him
    "slamSuplex": ("/mnt/user-data/uploads/902957b0-image.png", 3),
}

# how each row sets its size:
#   median  = the median height of every frame
#   tallest = the tallest main figure (the cap and the keytar are not counted)
#   ref     = the median of the standing frames (1-based list; the others lie or fall)
#   lying   = the body length of the lying frames (1-based list) is LYING_LEN
#   target  = the tallest frame is the given height (a crouch is 156 px, as Donny's crouch is, not a stand's 184)
RULE = {
    "idle": ("median", None),
    "walk": ("median", None),
    "jumpAir": ("tallest", None),
    "hitLight": ("median", None),
    "hitHeavy": ("tallest", None),
    "knockdown": ("lying", [2]),
    "down": ("lying", [1]),
    "getUp": ("ref", [3]),
    "block": ("median", None),
    "victory": ("median", None),
    "lightAttack": ("median", None),
    "lightAttack2": ("median", None),
    "lightAttack3": ("median", None),
    "heavyAttack": ("median", None),
    "kick": ("median", None),
    "ronnyNoise": ("median", None),
    "ronnyZoning": ("median", None),
    "ronnyClosure": ("median", None),
    "ronnyDividend": ("median", None),
    "ronnyLevitate": ("tallest", None),
    "ronnyTornado": ("median", None),
    "grab": ("median", None),
    "taunt": ("median", None),
    "ronnyTaunt": ("median", None),
    "ronnyCoinToss": ("median", None),
    "crouchIdle": ("target", 156),
    "crouchLight": ("target", 156),
    "crouchHeavy": ("target", 156),
    "sweep": ("target", 156),
    "jumpPunch": ("tallest", None),
    "jumpAttack": ("tallest", None),
    "tauntB": ("median", None),
    "carry": ("median", None),
    "tagOut": ("median", None),
    "tagIn": ("median", None),
    "jumpKick": ("tallest", None),
    # the body slam's frame 2 is the airborne lunge at standing height, so that frame sets the size (frame 1's arms reach above the head)
    "slamBelly": ("ref", [2]),
    "slamSuplex": ("median", None),
}
# rows where a loose piece of the same frame (the flying cap, the keytar on the floor) stays with the figure
KEEP_ALL = {"jumpAir", "hitLight", "hitHeavy", "knockdown", "down", "getUp",
            "lightAttack", "lightAttack2", "lightAttack3", "heavyAttack", "kick", "ronnyNoise",
            "ronnyZoning", "ronnyClosure", "ronnyDividend", "grab"}
OUT = "/home/claude/ronny_work/out"
MAIN_H = {}
MAIN_W = {}


def fg_mask(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # only the bright #00FF00 screen is background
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
        # the centre of the widest empty gap in the window, else the lowest point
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
        ys_main = np.where(keep.any(axis=1))[0]
        xs_main = np.where(keep.any(axis=0))[0]
        MAIN_H.setdefault(name, []).append(int(ys_main[-1] - ys_main[0] + 1))
        MAIN_W.setdefault(name, []).append(int(xs_main[-1] - xs_main[0] + 1))
        if name in KEEP_ALL:
            for k in range(1, nlab + 1):
                if sizes[k - 1] >= 120:
                    keep |= lab == k
        ys, xs = np.where(keep)
        y0, y1, xl, xr = ys.min(), ys.max(), xs.min(), xs.max()
        rgb = a[:, x0:x1][y0:y1 + 1, xl:xr + 1].copy()
        alpha = keep[y0:y1 + 1, xl:xr + 1].astype(np.uint8) * 255
        # despill green on the edge pixels
        r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
        spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
        rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
        frames.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha]), "RGBA"))
        print(name, "frame", i + 1, "x", x0 + xl, x0 + xr, "h", y1 - y0 + 1, "w", xr - xl + 1,
              "main h", MAIN_H[name][-1], "main w", MAIN_W[name][-1])
    return frames


def build(name, n):
    frames = extract(name, SRC[name][0], n)
    heights = [f.height for f in frames]
    rule, ref = RULE[name]
    if rule == "median":
        base = STAND / float(np.median(heights))
    elif rule == "tallest":
        base = STAND / float(max(MAIN_H[name]))
    elif rule == "target":
        base = float(ref) / float(max(heights))
    elif rule == "ref":
        base = STAND / float(np.median([heights[i - 1] for i in ref]))
    else:  # lying
        base = LYING_LEN / float(np.median([MAIN_W[name][i - 1] for i in ref]))
    # the feet sit on FEET_Y, so no frame may be taller than that or its top is clipped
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
    os.makedirs(OUT, exist_ok=True)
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
    print(name, "scale", round(s, 4), "frames", n, "cell", cw, "x", CELL_H,
          "figure heights", [f.height for f in scaled])
    return out, cw, s


# Ronny's projectiles: one object each (no animation). The upload is cropped to its own pixels, the green
# screen keys out as it does for the strips, and the result is saved PROJ_PX px on its long side.
PROJ_PX = 160
PROJ_SRC = {
    # ronnyInvoice (Invoice Rain): one paper invoice with the red PAST DUE stamp
    "ronnyInvoice": "/mnt/user-data/uploads/63d3a331-image.png",
    # ronnyCoin (Coin Toss): one pay-token, charcoal with a silver rim and a white $
    "ronnyCoin": "/mnt/user-data/uploads/1c6e8967-image.png",
}


def build_proj(name):
    a = np.asarray(Image.open(PROJ_SRC[name]).convert("RGB")).astype(np.float32)
    fg = fg_mask(a)
    lab, nlab = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, nlab + 1))
    keep = lab == (1 + int(np.argmax(sizes)))
    for k in range(1, nlab + 1):
        if sizes[k - 1] >= 200:  # the sparkle on the coin is a loose piece of the same object
            keep |= lab == k
    ys, xs = np.where(keep)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    rgb = a[y0:y1 + 1, x0:x1 + 1].copy()
    alpha = keep[y0:y1 + 1, x0:x1 + 1].astype(np.uint8) * 255
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = (alpha > 0) & (g > r + 12) & (g > b + 12)
    rgb[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha]), "RGBA")
    s = PROJ_PX / float(max(im.size))
    im = im.convert("RGBa").resize((max(1, round(im.width * s)), max(1, round(im.height * s))),
                                   Image.LANCZOS).convert("RGBA")
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, name + ".webp")
    im.save(out, "WEBP", quality=92, method=6)
    print(name, "size", im.size)
    return out


if __name__ == "__main__":
    for nm in sys.argv[1:] or list(SRC) + list(PROJ_SRC):
        if nm in PROJ_SRC:
            build_proj(nm)
        else:
            build(nm, SRC[nm][1])
