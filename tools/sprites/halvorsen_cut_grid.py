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
    # 697661ff: a pose sheet with lying and standing frames. Every sheet from it is scaled from the standing
    # figure height measured in its bottom row (213px), not its own median, so the lying frames keep the same size.
    # top row: hitHeavy 1-2, knockdown 4-6, down 7-8 (lying, tablet beside him)
    ("hitHeavy", "697661ff", [(12, 185, 22, 257), (184, 325, 22, 257)], 213.0),
    # the lying man's outstretched arm reaches into the falling frame's box, and the falling figure's head reaches
    # into the lying frame's box; each frame gets the other's piece cleared (erase: frame index, (x0, x1, y0, y1))
    ("knockdown", "697661ff", [(498, 650, 22, 257), (650, 829, 22, 257), (800, 1030, 22, 257)], 213.0,
     [(1, (800, 829, 200, 257)), (2, (800, 829, 22, 200))]),
    ("down", "697661ff", [(1028, 1206, 22, 257), (1206, 1398, 22, 257)], 213.0),
    # middle row: getUp 1-5 (one knee, then stands), taunt 6-7 (watch check, sneer)
    ("getUp", "697661ff", [(19, 174, 274, 509), (179, 325, 274, 509), (328, 466, 274, 509), (466, 580, 274, 509), (584, 694, 274, 509)], 213.0),
    ("taunt", "697661ff", [(714, 832, 274, 509), (842, 954, 274, 509)], 213.0),
    # bottom row: victory 1-3 (contract signing), hatOff 5-7 (hat on, tipping, hat in hand), tagIn 8-10 (walking in)
    ("victory", "697661ff", [(11, 190, 522, 752), (187, 331, 522, 752), (332, 451, 522, 752)], 213.0),
    # hatOff: hat on, tipping, then middle-row frame 9 (bareheaded, hand in hair) with Donny's hat flying off
    # (fx_hatoff). Frame 9 sits on the middle row, so it is set to its own ground line (own-ground index 2).
    ("hatOff", "697661ff", [(590, 707, 522, 752), (710, 827, 522, 752), (1090, 1222, 258, 509)], 213.0, [], [2]),
    ("tagIn", "697661ff", [(946, 1102, 522, 752), (1102, 1243, 522, 752), (1243, 1394, 522, 752)], 213.0),
    # 894fc6dc: middle row, first three frames, used as a stand-in carry until the real carry sheet arrives.
    # These frames show him with the tablet raised, not holding an opponent.
    ("carry", "894fc6dc", [(38, 234, 270, 518), (292, 488, 270, 518), (564, 767, 270, 518)]),
    # 8587ea41: two airborne frames (fist cocked back, then arm straight forward)
    ("jumpPunch", "8587ea41", [(90, 586, 50, 712), (648, 1272, 50, 712)]),
    # 74ba5155: three airborne frames (tablet overhead, tablet swinging, tablet down); the jumping slam
    # pinned to 557px so the tallest (tablet overhead) frame fits the 128px cell
    ("slam", "74ba5155", [(66, 434, 22, 616), (483, 946, 22, 616), (970, 1430, 22, 616)], 557.0),
    # ea6e5003 frame 2, used as the light attack 3 stand-in. Gold FX burst off the tablet (see fx_light3).
    ("lightAttack3", "ea6e5003", [(798, 1292, 46, 612)]),
    # 06c3abac: two airborne frames, knees tucked and coat billowing (rising jump, loops)
    ("jump", "06c3abac", [(167, 556, 44, 718), (727, 1188, 44, 718)]),
]


def load(uid):
    path = SRC_DIR + uid + "-image.png"
    if not os.path.exists(path):
        path = SRC_DIR + uid + "-image.jpg"      # some uploads arrive as jpg
    im = Image.open(path).convert("RGB")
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


def fx_light3(a, fg):
    # a gold burst off the tablet's right edge: a core with a light centre and five tapered rays, all kept
    # clear of his body (the core starts about 28px past the tablet and his hand)
    import math
    from PIL import ImageDraw
    h, w = a.shape[0], a.shape[1]
    layer = Image.new("L", (w, h), 0)
    inner = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(layer)
    cx, cy = 1112, 258
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=255)
    for ang in (-80, -45, -5, 30, 70):
        t = math.radians(ang)
        ux, uy = math.cos(t), math.sin(t)
        px, py = -uy, ux
        bx, by = cx + ux * 30, cy + uy * 30
        tx, ty = cx + ux * 170, cy + uy * 170
        d.polygon([(bx + px * 9, by + py * 9), (bx - px * 9, by - py * 9), (tx, ty)], fill=255)
    ImageDraw.Draw(inner).ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=255)
    L = np.array(layer) > 0
    I = np.array(inner) > 0
    a = a.copy()
    a[L] = (255, 210, 74)     # gold
    a[I] = (255, 246, 208)    # light centre
    return a, fg | L


HAT_SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "rumble", "src", "assets", "sprites", "donny", "hat.webp")


def fx_hatoff(a, fg):
    # Donny's hat (hat.webp, second of his six spin views, the one with the clearest band) shrunk to Halvorsen's
    # hat size (46 source px wide, about 23 cell px for the brim), with Donny's crown and bolts taken off, its grey
    # band recoloured to Halvorsen's maroon (sampled from his own hat), and placed in the clear air above-left of
    # his head in the bareheaded frame.
    hat = np.array(Image.open(HAT_SRC).convert("RGBA")).astype(np.float32)
    x0h, x1h, y0h, y1h = 104, 196, 17, 82
    v = hat[y0h:y1h, x0h:x1h]
    rgb = v[..., :3].copy()
    al = v[..., 3]
    yy, xx = np.mgrid[y0h:y1h, x0h:x1h]
    # Donny's emblem (the gold crown and pink bolts) is the saturated part; it is filled with the hat's own dark
    # body colour, so the hat reads as the boss's black hat
    emblem = (al > 128) & (rgb.max(-1) - rgb.min(-1) > 35)
    plain = (al > 128) & ~emblem
    body = plain & (rgb.mean(-1) < 50)
    rgb[emblem] = np.median(rgb[body], axis=0)
    mx = rgb.max(-1)
    lum = rgb.mean(-1)
    sat = mx - rgb.min(-1)
    band = (al > 128) & (yy >= 56) & (yy <= 68) & (xx >= 116) & (xx <= 160) & (mx >= 45) & (mx < 110) & (sat < 30)
    ref = np.median(lum[band])
    maroon = np.array([115.0, 39.0, 54.0])                # Halvorsen's band colour (median of his hat's band)
    rgb[band] = np.clip(maroon * (lum[band] / ref)[:, None], 0, 255)   # keeps the band's own shading
    nw, nh = 46, 33
    hr = resize_premult(np.dstack([rgb, al]).astype(np.uint8), nw, nh)
    ox, oy = 1096, 266                                    # clear of his head (hair starts about x 1147) and row 1
    m = hr[..., 3] >= 128
    a = a.copy()
    region = a[oy:oy + nh, ox:ox + nw]
    region[m] = hr[..., :3][m]
    fg = fg.copy()
    fg[oy:oy + nh, ox:ox + nw] |= m
    return a, fg


FX = {"lightAttack3": fx_light3, "hatOff": fx_hatoff}


os.makedirs(OUT_DIR, exist_ok=True)
for entry in SHEETS:
    name, uid, boxes = entry[:3]
    a, fg = load(uid)
    if name in FX:
        a, fg = FX[name](a, fg)
    n = len(boxes)
    masks = [frame_mask(fg, bx) for bx in boxes]
    # optional erase rectangles per frame: drop a neighbour's piece that crosses into this frame's box
    erase = entry[4] if len(entry) > 4 else []
    for fi, (ex0, ex1, ey0, ey1) in erase:
        masks[fi][ey0:ey1, ex0:ex1] = False
    bxs = [bbox(m) for m in masks]
    # a sheet may pin its reference figure height (4th item); otherwise its own median is used
    ref = entry[3] if len(entry) > 3 else float(np.median([b[3] - b[1] for b in bxs]))
    s = STAND_H / ref
    # frames listed as own-ground come from another row of the grid, so their feet stand on the ground line
    # by themselves (no lift); every other frame stands on the sheet's lowest feet
    own = entry[5] if len(entry) > 5 else []
    ground = max(b[3] for i, b in enumerate(bxs) if i not in own)  # the lowest feet in the sheet stand on the ground line
    grounds = [b[3] if i in own else ground for i, b in enumerate(bxs)]
    lifts = [round((g - b[3]) * s, 1) for g, b in zip(grounds, bxs)]
    heights = [round((b[3] - b[1]) * s) for b in bxs]
    print(f"{name}: frame heights (cell px) {heights}, lift above ground {lifts}, scale {s:.4f}")
    cw = max(int(np.ceil((b[2] - b[0]) * s)) for b in bxs) + 8
    sheet = np.zeros((CELL_H, cw * n, 4), np.uint8)
    for i, (m, (x0, y0, x1, y1)) in enumerate(zip(masks, bxs)):
        rgba = np.dstack([np.clip(a[y0:y1, x0:x1], 0, 255), m[y0:y1, x0:x1] * 255]).astype(np.uint8)
        w = max(1, round((x1 - x0) * s))
        h = max(1, round((y1 - y0) * s))
        fr = resize_premult(rgba, w, h)
        bottom = FOOT_Y - round((grounds[i] - y1) * s)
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
