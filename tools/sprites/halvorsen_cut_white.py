# Halvorsen sheets drawn on a white background -> game strips, same cell rules as halvorsen_cut.py
# (128 tall, feet on one line, standing figure 107 tall). The white background is the part of the
# image that touches the edge; figure pixels stay even where they are white.
# Usage: python3 halvorsen_cut_white.py OUT_DIR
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
NORM_H = 1512     # heights are normalized to this source height
IDLE_NORM = 1297.0  # idle figure height, normalized; measured by halvorsen_cut.py from the idle sheet

# game name, source upload id, frame count (frames left to right)
SHEETS = [
    ("kick", "fbc5d843", 2),
    ("sweep", "f5190872", 4),
    ("uppercut", "d9fc571b", 3),
    ("special1", "35019129", 4),
]
# per-sheet size trim, filled in after checking the output heights
SCALE_K = {"sweep": 1.6}  # sweep is drawn with a smaller figure: its standing frame is brought to 107px


def load(uid):
    im = Image.open(SRC_DIR + uid + "-image.jpg").convert("RGB")
    a = np.array(im).astype(np.float32)
    near = a.min(axis=2) > 235                      # near-white pixels
    lab, _ = ndi.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])               # white that is joined to the edge of the image
    fg = ~bg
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


os.makedirs(OUT_DIR, exist_ok=True)
for name, uid, n in SHEETS:
    rgba, fg, H = load(uid)
    cells = frames_of(fg, n)
    s = STAND_H / IDLE_NORM * (NORM_H / H) * SCALE_K.get(name, 1.0)
    boxes = [bbox(c) for c in cells]
    ground = max(b[3] for b in boxes)               # the lowest feet in the sheet stand on the ground line
    lifts = [round((ground - b[3]) * s, 1) for b in boxes]
    heights = [round((b[3] - b[1]) * s) for b in boxes]
    print(f"{name}: frame heights (cell px) {heights}, lift above ground {lifts}, scale {s:.4f}")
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
    print(f"{name}: {n} frames, cell {cw}x{CELL_H}, file {os.path.getsize(out)} bytes")
