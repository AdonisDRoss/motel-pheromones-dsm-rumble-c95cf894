"""Boggs the Tavern: the stage background (the band baked in), the mosh-pit fan strips and the stage thumbnail.

Run: PYTHONDONTWRITEBYTECODE=1 python3 -I -B tools/sprites/boggs/cut.py [OUT_DIR]
OUT_DIR defaults to /home/claude/trent_work/boggs_out. The files are then copied into rumble/src/assets/stages/.

Outputs:
  boggs-bg.webp            1024 x 576 background, the stage with the five band members on it
  boggs-fan-<face>.webp    four fan frames in one strip, each cell CELL_W x CELL_H, figures bottom-centred on the feet line
  boggs-thumb.jpg          480 x 270 stage-select thumbnail
Each fan row is normalised to FAN_H px tall (the median of its four frames), so the fans read as one crowd.
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

U = "/mnt/user-data/uploads/"
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/trent_work/boggs_out"
os.makedirs(OUT, exist_ok=True)

FAN_H = 185
CELL_W_PAD = 4  # px of clear space on each side of a fan's cell


def fg(img):
    a = np.asarray(img).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return ~((g > 140) & (r < 120) & (b < 120) & (g - np.maximum(r, b) > 70))


def split_frames(img, n=4):
    """Split a green-screen row of n figures into RGBA frames, each cropped to its own figure."""
    m = fg(img)
    col = m.any(0)
    runs, start = [], None
    for x, v in enumerate(col):
        if v and start is None:
            start = x
        if not v and start is not None:
            runs.append([start, x])
            start = None
    if start is not None:
        runs.append([start, len(col)])
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < 8:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    merged = [r for r in merged if r[1] - r[0] > 40]
    if len(merged) != n:
        w = img.width // n
        merged = [[i * w, (i + 1) * w] for i in range(n)]
    arr = np.asarray(img)
    out = []
    for x0, x1 in merged[:n]:
        m2 = m[:, x0:x1]
        ys = np.where(m2.any(1))[0]
        xs = np.where(m2.any(0))[0]
        y0, y1, xx0, xx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgb = arr[:, x0:x1][y0:y1, xx0:xx1]
        al = (m2[y0:y1, xx0:xx1] * 255).astype(np.uint8)
        out.append(Image.fromarray(np.dstack([rgb, al]), "RGBA"))
    return out


def norm_row(frames, h):
    med = np.median([f.height for f in frames])
    s = h / med
    return [f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS) for f in frames]


def cut(img, mask, target_h, left_half=False):
    cols = slice(0, img.width // 2) if left_half else slice(0, img.width)
    m = mask[:, cols]
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgb = np.asarray(img)[:, cols][y0:y1, x0:x1]
    im = Image.fromarray(np.dstack([rgb, (m[y0:y1, x0:x1] * 255).astype(np.uint8)]), "RGBA")
    s = target_h / im.height
    return im.resize((max(1, round(im.width * s)), target_h), Image.LANCZOS)


FAN_SRC = {
    "left": "0cd37f29-image.jpg",
    "front": "7368713a-image.jpg",
    "right": "67fb15ab-image.jpg",
    "back": "2d0ecf73-image.jpg",
}
BAND = {"guitar": "6fdd91d1-image.jpg", "singer": "62956f84-image.jpg",
        "drummer": "b7c1683c-image.jpg", "bass": "cd26ccf1-image.jpg"}

# the band's feet line and the layout (the same positions the pit preview used)
# Pasted in this order, so later entries are in front: the kit sits in front of the drummer and behind the singer.
BAND_LAYOUT = [("drummer", 512, 392), ("kit", 512, 388), ("guitar", 370, 418),
               ("bass", 655, 418), ("singer", 512, 425)]


# The room is drawn at the fighters' size. A standing fighter is about 122 px tall and the band's figures are 185 px, so the room
# (the band, the booths, the table and the pool table, all in one painting) shrinks by K = 122 / 185. It is scaled about the floor
# line under the fighters' feet (FLOOR_Y), so the floor they stand on does not move. The painting is 2048 px wide at 576 px tall, so
# at K it still covers the 1024 px screen side to side: the sides are a crop, not a fill. Only the strip above the room (under the
# HUD) and the strip below it are filled, by repeating the nearest row, with no blur.
K = 122 / 185
FLOOR_Y = 496
# The band is cut to match the fighters: a fighter's visible figure is about 115 px (its 232 px sheet's 222 px figure at BODY 0.55,
# or the 128 px sheets at BODY 1). The band cut at 174 px, times K, gives about 115 px on screen. The kit is cut at 150 px to match.
BAND_H = 209  # cut so the band's figures are 138 px on screen (209 * K), the height of a standing fighter on this stage
KIT_H = 180  # 150 * 1.2, in proportion


def zoom_room(room, x0):
    # room: the painting at 576 px tall with the band on it; x0: the screen's left edge in the painting, before the zoom
    w, h = room.size
    nw, nh = round(w * K), round(h * K)
    small = np.asarray(room.resize((nw, nh), Image.LANCZOS))
    left = round(512 - (x0 + 512) * K)  # where the painting's left edge lands on the screen (<= 0)
    top = round(FLOOR_Y * (1 - K))
    start = -left
    assert left <= 0 and nw - start >= 1024, (left, nw)
    window = small[:, start:start + 1024]
    # The strip below the painting is the floor carried on: the last rows are mirrored, so the checker keeps going instead of
    # stretching into streaks (the repeated-row fill that squared the floor off at the bottom). The strip above, under the HUD, is
    # the top row repeated.
    below = np.pad(window, ((0, 576 - top - nh), (0, 0), (0, 0)), mode="reflect")[:576 - top]
    out = np.pad(below, ((top, 0), (0, 0), (0, 0)), mode="edge")
    return Image.fromarray(out.astype(np.uint8), "RGB")


# The singer's mic cord: the painted cord hangs from the mic to about the singer's feet. This carries it on along the stage front and
# off the right edge. Points are in the final background's coordinates (1024 px wide), and cords are drawn in the painting's coordinates
# before the band is pasted, so the band covers the cord where they cross.
CORD_RGB = (58, 76, 38)
# from the singer's mic hand, down past the drum kit, over the stage front, then on the floor
CORD_START = [(530, 358), (536, 380), (539, 400), (536, 420), (531, 437), (529, 470), (536, 492)]


def cord_points():
    # from the singer's feet it hangs over the stage front and then lies on the floor in front of the pool table, off the right edge
    pts = list(CORD_START)
    x0, x1 = 536, 1024
    for x in range(560, x1 + 1, 16):
        t = (x - x0) / (x1 - x0)
        pts.append((x, 492 + 14 * t + 3 * math.sin(math.pi * t)))
    return pts


def draw_singer_cord(room, x0):
    # the same mapping zoom_room applies: final = room * K + (left, top)
    left = round(512 - (x0 + 512) * K)
    top = round(FLOOR_Y * (1 - K))
    pts = [((x - left) / K, (y - top) / K) for x, y in cord_points()]
    ImageDraw.Draw(room).line(pts, fill=CORD_RGB + (255,), width=4, joint="curve")


def erase_painted_cord(room, x0):
    # the painting's own green cord (above the mic, down through the drum) forks off the new cord, so it is painted out: each green
    # pixel in the box takes the pixel 12 px to its left. The new cord then runs from the mic alone.
    left = round(512 - (x0 + 512) * K)
    top = round(FLOOR_Y * (1 - K))
    rx0, rx1 = int((516 - left) / K), int((566 - left) / K) + 1
    ry0, ry1 = int((308 - top) / K), int((420 - top) / K) + 1
    a = np.asarray(room).copy()
    sub = a[ry0:ry1, rx0:rx1, :3]
    r, g, b = (sub[..., i].astype(int) for i in range(3))
    mask = (g > r + 12) & (g > b + 12)
    src = a[ry0:ry1, rx0 - 12:rx1 - 12, :3]
    sub[mask] = src[mask]
    return Image.fromarray(a, "RGBA")


def build_bg():
    sp = {}
    for k, f in BAND.items():
        im = Image.open(U + f).convert("RGB")
        sp[k] = cut(im, fg(im), BAND_H, left_half=True)
    kit = Image.open(U + "df1cbda0-image.jpg").convert("RGB")
    sp["kit"] = cut(kit, fg(kit), KIT_H)

    bg = Image.open(U + "90485ecd-image.jpg").convert("RGB")
    scale = 576 / bg.height
    bg = bg.resize((round(bg.width * scale), 576), Image.LANCZOS)
    x0 = round(910 * scale) - 512
    room = erase_painted_cord(bg.convert("RGBA"), x0)
    for name, cx, feet in BAND_LAYOUT:
        if name == "guitar":
            # the singer's mic cord goes after the drummer and the kit (in front of them) and before the singer (behind him)
            draw_singer_cord(room, x0)
        s = sp[name]
        room.paste(s, (cx + x0 - s.width // 2, feet - s.height), s)
    return zoom_room(room.convert("RGB"), x0)


def build_fans():
    rows = {}
    for face, f in FAN_SRC.items():
        rows[face] = norm_row(split_frames(Image.open(U + f).convert("RGB")), FAN_H)
    cell_w = max(fr.width for fr in sum(rows.values(), [])) + 2 * CELL_W_PAD
    cell_h = max(fr.height for fr in sum(rows.values(), []))
    for face, frames in rows.items():
        strip = Image.new("RGBA", (cell_w * 4, cell_h), (0, 0, 0, 0))
        for i, fr in enumerate(frames):
            x = i * cell_w + (cell_w - fr.width) // 2
            strip.paste(fr, (x, cell_h - fr.height), fr)
        strip.save(os.path.join(OUT, f"boggs-fan-{face}.webp"), "WEBP", lossless=True)
    return cell_w, cell_h


if __name__ == "__main__":
    bg = build_bg()
    bg.save(os.path.join(OUT, "boggs-bg.webp"), "WEBP", quality=92)
    bg.resize((480, 270), Image.LANCZOS).save(os.path.join(OUT, "boggs-thumb.jpg"), "JPEG", quality=88)
    cw, ch = build_fans()
    print("saved to", OUT)
    print("fan cell", cw, "x", ch)
