# Halvorsen green-screen sheets -> game strips (Dummy-style cells: 128 tall, feet on one line).
# Usage: python3 halvorsen_cut.py OUT_DIR
# Every sheet is scaled by one rule: a standing figure of the idle sheet becomes STAND_H tall, and every other
# sheet uses the same scale (normalized by source height), so his size matches across the set. Within a sheet,
# all frames share one scale and one ground line, so airborne frames keep their height and crouches stay low.
import sys
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC_DIR = "/mnt/user-data/attachments/f001b8dd-ae3b-5f80-9cef-aef9218260a1/"
OUT_DIR = sys.argv[1]
CELL_H = 128
FOOT_Y = 122      # ground line inside the cell (same as the Dummy sheets)
STAND_H = 107     # standing figure height in the cell (same as the Dummy sheets)
NORM_H = 1512     # heights are normalized to this source height

# game name, source upload id, frame count (frames left to right)
SHEETS = [
    ("idle", "615a79d5", 4),
    ("walk", "d189b4fa", 6),
    ("run", "d1a1d2b5", 4),
    ("dash", "6dad0201", 3),
    ("jumpStart", "2359afd0", 2),
    ("tauntB", "a4ff83f1", 2),
    ("jumpAir", "c63c1045", 2),
    ("jumpLand", "f55b3a74", 2),
    ("jumpKick", "f33b6a3b", 2),
    ("jumpAttack", "f40e048d", 3),
    ("lightAttack2", "acb5acef", 2),
    ("crouchEnter", "b74a3516", 2),
    ("crouch", "f9947426", 2),
    ("crouchIdle", "6a063c37", 2),
    ("crouchExit", "277d8644", 2),
    ("crouchHeavy", "83ae1985", 3),
    ("crouchLight", "535d8541", 3),
]


def load(uid):
    im = Image.open(SRC_DIR + uid + "-image.png").convert("RGB")
    a = np.array(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((g > r + 50) & (g > b + 50))          # chroma key: green dominates
    spill = fg & (g > r + 12) & (g > b + 12)     # despill green-tinted edge pixels
    a[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    rgba = np.dstack([np.clip(a, 0, 255), fg * 255]).astype(np.uint8)
    return rgba, fg, im.height


def frames_of(fg, n):
    # keep real pieces (drop specks), assign each piece to the equal-width cell its centre falls in
    lab, k = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, k + 1))
    keep = [i for i in range(k) if sizes[i] >= 0.01 * sizes.max()]
    cents = ndi.center_of_mass(fg, lab, [i + 1 for i in keep])
    W = fg.shape[1]
    cells = [np.zeros_like(fg) for _ in range(n)]
    for i, (cy, cx) in zip(keep, cents):
        cells[min(n - 1, int(cx * n / W))] |= lab == i + 1
    empty = [j for j, c in enumerate(cells) if not c.any()]
    if empty:
        raise SystemExit(f"cells without a figure: {empty} (expected {n} frames)")
    return cells


def bbox(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def resize_premult(sub, nw, nh):
    a = sub.astype(np.float32)
    al = a[..., 3:4] / 255.0
    pm = np.concatenate([a[..., :3] * al, a[..., 3:4]], axis=-1)
    chans = [
        np.asarray(Image.fromarray(pm[..., c].astype(np.float32), mode="F").resize((nw, nh), Image.LANCZOS))
        for c in range(4)
    ]
    out = np.stack(chans, axis=-1)
    alpha_o = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(alpha_o > 0.5, out[..., :3] / np.maximum(alpha_o / 255.0, 1e-6), 0)
    return np.clip(np.concatenate([rgb, alpha_o], axis=-1), 0, 255).astype(np.uint8)


def scale_for(H, idle_norm):
    # px per source px: the idle standing figure ends up STAND_H tall
    return STAND_H / idle_norm * (NORM_H / H)


# the idle sheet sets the reference standing height
_, idle_fg, idle_H = load(SHEETS[0][1])
idle_heights = [b[3] - b[1] for b in (bbox(c) for c in frames_of(idle_fg, SHEETS[0][2]))]
IDLE_NORM = float(np.median(idle_heights)) * NORM_H / idle_H
print(f"idle reference: median figure height {np.median(idle_heights):.0f}px at source height {idle_H} -> {IDLE_NORM:.1f} normalized")

# one ground line for the whole set: the median feet line of the grounded sheets (normalized height).
# Airborne-only sheets (jump, kick) have no grounded frame of their own, so they use this line too.
# per-sheet size trim: this crouch is drawn taller than the other crouch sheets, so it is brought down to match them
SCALE_K = {"crouchIdle": 0.89}
GROUNDED = {"idle", "walk", "run", "dash", "jumpStart", "tauntB", "jumpLand", "lightAttack2",
            "crouchEnter", "crouch", "crouchIdle", "crouchExit", "crouchLight", "crouchHeavy"}
feet = []
for name, uid, n in SHEETS:
    if name in GROUNDED:
        _, fg, H = load(uid)
        feet.append(max(bbox(c)[3] for c in frames_of(fg, n)) * NORM_H / H)
GROUND_NORM = float(np.median(feet))
print(f"ground line {GROUND_NORM:.1f} normalized")

os.makedirs(OUT_DIR, exist_ok=True)
for name, uid, n in SHEETS:
    rgba, fg, H = load(uid)
    cells = frames_of(fg, n)
    s = scale_for(H, IDLE_NORM) * SCALE_K.get(name, 1.0)
    boxes = [bbox(c) for c in cells]
    ground = GROUND_NORM * H / NORM_H  # source pixels for this sheet
    # a sheet whose frames stand on their own floor (its feet are drawn lower or higher than the set's line)
    # uses that floor, so its feet still meet the cell's ground line
    own = [b[3] for b in boxes if abs(b[3] - ground) * s < 1.5]
    ground = max(own) if own else max(b[3] for b in boxes)
    lifts = [round((ground - b[3]) * s, 1) for b in boxes]  # how far each frame sits above the ground line, in cell px
    print(f"  {name} lift above ground per frame (cell px): {lifts}")
    cw = max(int(np.ceil((b[2] - b[0]) * s)) for b in boxes) + 8
    sheet = np.zeros((CELL_H, cw * n, 4), np.uint8)
    for i, (c, (x0, y0, x1, y1)) in enumerate(zip(cells, boxes)):
        sub = rgba[y0:y1, x0:x1].copy()
        sub[..., 3] = np.where(c[y0:y1, x0:x1], sub[..., 3], 0)  # only this figure's pixels
        w = max(1, round((x1 - x0) * s))
        h = max(1, round((y1 - y0) * s))
        fr = resize_premult(sub, w, h)
        bottom = FOOT_Y - round((ground - y1) * s)
        top = bottom - h
        ox = i * cw + (cw - w) // 2
        if top < 0 or bottom > CELL_H or ox < i * cw or ox + w > (i + 1) * cw:
            raise SystemExit(f"{name} frame {i} does not fit: top {top} bottom {bottom} x {ox}-{ox + w} cell {cw}")
        sheet[top:bottom, ox:ox + w] = fr
    out = os.path.join(OUT_DIR, name + ".webp")
    Image.fromarray(sheet, "RGBA").save(out, lossless=True, method=6)
    print(f"{name}: {n} frames, cell {cw}x{CELL_H}, scale {s:.4f}, ground {ground}, file {os.path.getsize(out)} bytes")
