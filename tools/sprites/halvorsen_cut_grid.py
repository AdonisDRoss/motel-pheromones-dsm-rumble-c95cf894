# Halvorsen frames taken from grid images: several poses per green-screen image, so each frame is given
# as a box (x0, x1, y0, y1) in the source. Same cell rules as halvorsen_cut.py (128 tall, feet on one line,
# median standing height 107px). Each sheet is scaled so its median figure height is 107px, since the grids
# were drawn at different figure sizes.
# Usage: python3 halvorsen_cut_grid.py OUT_DIR
import sys
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC_DIR = "/mnt/user-data/attachments/f001b8dd-ae3b-5f80-9cef-aef9218260a1/"
OUT_DIR = sys.argv[1]
CELL_H = 128
FOOT_Y = 122      # ground line inside the cell (same as halvorsen_cut.py)
STAND_H = 107     # standing figure height in the cell (same as halvorsen_cut.py)

# game name, source upload id, frame boxes (x0, x1, y0, y1), left to right
SHEETS = [
    ("block", "7699d12d", [(42, 230, 283, 514), (296, 484, 283, 514), (568, 763, 287, 514)]),
    ("hurt", "7699d12d", [(931, 1098, 281, 515), (1148, 1324, 266, 515)]),
    ("hitLight", "3790d034", [(473, 700, 419, 753), (722, 949, 410, 751)]),
    # 6ea2b2ba: 3x5 pose grid. Row 1 frames 3, 5, 2 are the jab (windup, full extension, retract);
    # row 3 frames 2 to 5 are the tablet swing (windup, arc, follow-through, recover).
    ("lightAttack", "6ea2b2ba", [(486, 681, 22, 262), (952, 1186, 22, 262), (242, 473, 22, 262)]),
    ("heavyAttack", "6ea2b2ba", [(217, 408, 514, 768), (434, 752, 514, 768), (764, 1126, 514, 768), (1137, 1348, 514, 768)]),
    # 74583242: one row of four walking frames, tablet hand and free hand both drawn in every frame
    ("tagOut", "74583242", [(44, 373, 66, 716), (375, 695, 66, 716), (709, 1037, 66, 716), (1044, 1364, 66, 716)]),
    # 2d02bea1: bottom row, frames 1, 3 and 4 (coat spread, tablet out). The grey figure in frame 2 is off-palette, so it is skipped.
    ("victory", "2d02bea1", [(31, 210, 530, 768), (873, 1090, 530, 768), (1124, 1323, 530, 768)]),
]


def load(uid):
    im = Image.open(SRC_DIR + uid + "-image.png").convert("RGB")
    a = np.array(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((g > r + 50) & (g > b + 50))          # chroma key: green dominates
    spill = fg & (g > r + 12) & (g > b + 12)     # despill green-tinted edge pixels
    a[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    return a, fg


def frame_mask(fg, box):
    # the figure pieces inside the box (specks dropped)
    x0, x1, y0, y1 = box
    part = fg[y0:y1, x0:x1]
    lab, k = ndi.label(part)
    sizes = ndi.sum(part, lab, range(1, k + 1))
    keep = [i for i in range(k) if sizes[i] >= 0.01 * sizes.max()]
    m = np.zeros_like(fg)
    for i in keep:
        m[y0:y1, x0:x1] |= lab == i + 1
    return m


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


os.makedirs(OUT_DIR, exist_ok=True)
for name, uid, boxes in SHEETS:
    a, fg = load(uid)
    n = len(boxes)
    masks = [frame_mask(fg, bx) for bx in boxes]
    bxs = [bbox(m) for m in masks]
    ref = float(np.median([b[3] - b[1] for b in bxs]))
    s = STAND_H / ref
    ground = max(b[3] for b in bxs)              # the lowest feet in the sheet stand on the ground line
    lifts = [round((ground - b[3]) * s, 1) for b in bxs]
    heights = [round((b[3] - b[1]) * s) for b in bxs]
    print(f"{name}: frame heights (cell px) {heights}, lift above ground {lifts}, scale {s:.4f}")
    cw = max(int(np.ceil((b[2] - b[0]) * s)) for b in bxs) + 8
    sheet = np.zeros((CELL_H, cw * n, 4), np.uint8)
    for i, (m, (x0, y0, x1, y1)) in enumerate(zip(masks, bxs)):
        rgba = np.dstack([np.clip(a[y0:y1, x0:x1], 0, 255), m[y0:y1, x0:x1] * 255]).astype(np.uint8)
        w = max(1, round((x1 - x0) * s))
        h = max(1, round((y1 - y0) * s))
        fr = resize_premult(rgba, w, h)
        bottom = FOOT_Y - round((ground - y1) * s)
        if bottom > CELL_H:
            raise SystemExit(f"{name} frame {i} sits below the cell floor (bottom {bottom})")
        top = bottom - h
        ox = i * cw + (cw - w) // 2
        if top < 0 or ox < i * cw or ox + w > (i + 1) * cw:
            raise SystemExit(f"{name} frame {i} does not fit: top {top} x {ox}-{ox + w} cell {cw}")
        sheet[top:bottom, ox:ox + w] = fr
    out = os.path.join(OUT_DIR, name + ".webp")
    Image.fromarray(sheet, "RGBA").save(out, lossless=True, method=6)
    print(f"{name}: {n} frames, cell {cw}x{CELL_H}, file {os.path.getsize(out)} bytes")
