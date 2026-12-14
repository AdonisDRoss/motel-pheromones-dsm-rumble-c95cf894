# Riverboat stage art: the four reference images -> the stage files in rumble/src/assets/stages.
# Usage: python3 cut.py [bg deck splash wheel]   (default: all four)
# bg:     the Des Moines skyline and river, scaled to the stage height (576) and kept whole (the stage draws the middle).
# deck:   the steamboat deck and cabin on green, keyed to transparent, scaled to the 1024 stage width (0.381), then moved
#         so the top of the planks sits on the floor line (y 496), the same floor as the other stages.
# splash: twelve frames from the splash sheet (refs/riverboat-splash-sheet.jpg): frames 1 to 8 are the drop and the spray,
#         frames 9 to 12 the puddle it leaves. Keyed, cut so the widest is 260 px on the stage, bottoms on one baseline.
# wheel:  six paddle-wheel frames (the angled front view), keyed and cut around the wheel's centre, scaled so the wheel
#         is 340 px across (paddle tips included) in a 364 px cell. The hub is the cell's centre.
# door:   six frames of the kitchen door swinging open, on green. Frame 1 is shut and is the doorway's width (63 px); the cells
#         are bottom-left anchored, so the hinge stays on the left and the bottom on the floor. The game uses frames 1 to 5.
# spill:  the spilled tray, one frame, 115 px wide. Its wooden board is moved to the colour of the deck's planks; the food,
#         the plate and the cream are left as they are. Its bottom sits on the fighter lane.
# walk:   the waiter's six-frame walk, on green. The standing figure is 118 px tall (about the fighters' size), the feet on the
#         bottom row of each cell.
# fall:   the waiter's six-frame fall and roll, scaled with the walk so the standing figure is the same 118 px.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = __file__.rsplit('/', 1)[0]
REFS = HERE + '/refs/'
OUT_DIR = HERE + '/../../../rumble/src/assets/stages/'
W, H = 1024, 576            # the stage
DECK_SCALE = 1024 / 2688    # the deck image is 2688 px wide: the stage's pixel scale (0.381)
DECK_TOP = 496              # the floor line: the top edge of the planks
SPLASH_WIDTH = 260          # the widest splash frame on the stage: 260 px (bigger than the 200 before)
WHEEL_ACROSS = 340          # the wheel with its paddle tips, 340 px across (bigger than the 280 before)
WHEEL_CELL = 364            # 12 px of margin each side of the wheel, so the paddle tips are never cut off
WHEEL_SRC = 'riverboat-wheel-angled-green.png'
SHEET_SRC = 'riverboat-splash-sheet.jpg'   # 740 by 370, four columns and three rows of frames
SHEET_BG = 31               # the ground's brightest channel (1, 19, 31): the key treats it as clear, with a soft edge above it
SHEET_COL_EDGES = [0, 201, 378, 551, 740]  # cell edges, midway between the frames' centres
SHEET_ROW_EDGES = [0, 130, 258, 370]
MIN_AREA = 12               # keyed specks smaller than this are dropped


def key(rgb):
    a = rgb.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((g > r + 50) & (g > b + 50))
    # despill: green-tinted edge pixels take the average of red and blue
    spill = fg & (g > r + 12) & (g > b + 12)
    out = rgb.copy().astype(np.float32)
    out[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    return np.clip(out, 0, 255).astype(np.uint8), fg


def drop_specks(fg):
    lab, n = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes >= MIN_AREA
    return keep[lab]


def rgba(rgb, mask):
    return Image.fromarray(np.dstack([rgb, (mask * 255).astype(np.uint8)]), 'RGBA')


def load_keyed(name):
    keyed, fg = key(np.array(Image.open(REFS + name).convert('RGB')))
    return keyed, drop_specks(fg)


def background():
    im = Image.open(REFS + 'riverboat-bg-src.png').convert('RGB')
    w = round(im.width * H / im.height)
    im = im.resize((w, H), Image.LANCZOS)
    im.save(OUT_DIR + 'riverboat-bg.webp', 'WEBP', quality=90)
    print('bg', im.size)


def deck():
    keyed, fg = load_keyed('riverboat-deck-green.png')
    art = rgba(keyed, fg)
    art = art.resize((W, round(art.height * DECK_SCALE)), Image.LANCZOS)
    cov = (np.array(art)[..., 3] > 127).mean(axis=1)
    # the planks: the lowest run of rows where the art covers almost the whole width, from the bottom up
    top = art.height - 1
    while top > 0 and cov[top - 1] > 0.9:
        top -= 1
    dy = DECK_TOP - top
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(art, (0, dy))
    canvas.save(OUT_DIR + 'riverboat-deck.webp', 'WEBP', lossless=True)
    print('deck: planks start at row', top, 'moved down', dy, 'art', art.size)


def splash():
    # the sheet's ground is a flat night blue: its alpha ramps up from the ground's brightest channel, so the soft edges of the
    # water keep their shading instead of a hard key
    im = np.array(Image.open(REFS + SHEET_SRC).convert('RGB')).astype(float)
    alpha = np.clip((im.max(axis=2) - SHEET_BG) / 40, 0, 1)
    rgb8 = im.astype(np.uint8)
    n = 12
    crops = []
    for r in range(3):
        for c in range(4):
            x0, x1 = SHEET_COL_EDGES[c], SHEET_COL_EDGES[c + 1]
            y0, y1 = SHEET_ROW_EDGES[r], SHEET_ROW_EDGES[r + 1]
            a = alpha[y0:y1, x0:x1]
            ys, xs = np.where(a > 0.5)
            f = Image.fromarray(np.dstack([rgb8[y0:y1, x0:x1], (a * 255).astype(np.uint8)]), 'RGBA')
            crops.append(f.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)))
    # the widest frame is SPLASH_WIDTH px on the stage (260 px); every frame uses that scale
    scale = SPLASH_WIDTH / max(c.width for c in crops)
    frames = []
    for i, c in enumerate(crops):
        fs = c.resize((max(1, round(c.width * scale)), max(1, round(c.height * scale))), Image.LANCZOS)
        frames.append(fs)
        print('splash frame', i + 1, 'source size', c.size, 'stage size', fs.size)
    pad = 2
    cell_w = max(f.width for f in frames) + 2 * pad
    cell_h = max(f.height for f in frames) + 2 * pad
    sheet = Image.new('RGBA', (cell_w * n, cell_h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        # every frame stands on the same baseline (pad rows above the cell's bottom), centred in its cell
        sheet.paste(f, (i * cell_w + (cell_w - f.width) // 2, cell_h - pad - f.height))
    sheet.save(OUT_DIR + 'riverboat-splash.webp', 'WEBP', lossless=True)
    print('splash cells', n, 'cell', cell_w, 'x', cell_h)


def wheel():
    keyed, fg = load_keyed(WHEEL_SRC)
    n = 6
    cw = keyed.shape[1] // n
    cells = [(keyed[:, i * cw:(i + 1) * cw], fg[:, i * cw:(i + 1) * cw]) for i in range(n)]
    # the wheel's centre: the middle of frame 1's extent (the paddles are symmetric about it)
    ys, xs = np.where(cells[0][1])
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    radius = 0.0
    for _, m in cells:
        ys, xs = np.where(m)
        radius = max(radius, float(np.hypot(xs - cx, ys - cy).max()))
    scale = (WHEEL_ACROSS / 2) / radius
    half = (WHEEL_CELL / 2) / scale
    print('wheel centre', round(cx), round(cy), 'radius', round(radius), 'scale', round(scale, 4), 'window', round(2 * half))
    sheet = Image.new('RGBA', (WHEEL_CELL * n, WHEEL_CELL), (0, 0, 0, 0))
    for i, (rgb, m) in enumerate(cells):
        src = rgba(rgb, m)
        box = (round(cx - half), round(cy - half), round(cx + half), round(cy + half))
        win = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0))
        sx0, sy0 = max(box[0], 0), max(box[1], 0)
        sx1, sy1 = min(box[2], src.width), min(box[3], src.height)
        win.paste(src.crop((sx0, sy0, sx1, sy1)), (sx0 - box[0], sy0 - box[1]))
        sheet.paste(win.resize((WHEEL_CELL, WHEEL_CELL), Image.LANCZOS), (i * WHEEL_CELL, 0))
    sheet.save(OUT_DIR + 'riverboat-paddle-wheel.webp', 'WEBP', lossless=True)
    print('wheel cells', n, 'cell', WHEEL_CELL)


DOOR_SRC = 'riverboat-door-green.jpg'        # 2576 by 644 (shrunk by the sender's app): six door frames
DOOR_SHUT_W = 63                             # the doorway's width on the stage; frame 1 (shut) is scaled to it
TRAY_SRC = 'riverboat-spill-green.jpg'       # one frame: the spilled tray and its food
TRAY_W = 115                                 # the spill on the planks, 115 px wide (half the 230 before)
TRAY_LOAF = (1170, 100)                      # a point on the loaf in the source frame: the loaf is not wood, so it keeps its colour
TRAY_MIN_BOARD = 20                          # wood pieces smaller than this (source px) are dropped
DECK_PLANKS = (450, 510, 700, 576)           # the stage's planks under the lane: the tray's board is matched to their colour
WALK_SRC = 'riverboat-waiter-walk-green.png' # 4992 by 832: six walk frames
FALL_SRC = 'riverboat-waiter-fall-green.jpg' # 2576 by 429 (shrunk by the sender's app): six fall frames
WAITER_H = 118                               # the standing waiter, feet to the top of his head, on the stage


def frames_of(name):
    # each frame is a run of columns with art in it, separated by at least 12 clear columns, cut to its own box
    keyed, fg = load_keyed(name)
    xs = np.flatnonzero(fg.any(axis=0))
    runs = []
    start = prev = xs[0]
    for x in xs[1:]:
        if x - prev > 12:
            runs.append((start, prev))
            start = x
        prev = x
    runs.append((start, prev))
    out = []
    for x0, x1 in runs:
        sub = fg[:, x0:x1 + 1]
        ys = np.flatnonzero(sub.any(axis=1))
        y0, y1 = ys[0], ys[-1]
        out.append(rgba(keyed[y0:y1 + 1, x0:x1 + 1], sub[y0:y1 + 1]))
    return out


def scale_frames(frames, s):
    return [f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS) for f in frames]


def door():
    frames = frames_of(DOOR_SRC)
    assert len(frames) == 6, len(frames)
    s = DOOR_SHUT_W / frames[0].width
    frames = scale_frames(frames, s)
    cw = max(f.width for f in frames)
    ch = max(f.height for f in frames)
    sheet = Image.new('RGBA', (cw * 6, ch), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        # bottom-left anchored: the hinge side at the cell's left edge, the bottom on the cell's bottom row
        sheet.paste(f, (i * cw, ch - f.height))
    sheet.save(OUT_DIR + 'riverboat-door.webp', 'WEBP', lossless=True)
    print('door cells 6 cell', cw, 'x', ch, 'scale', round(s, 4), 'shut', frames[0].size)


def tray_board(f):
    # the wood on the tray: warm tan pixels, not the plate, the cream, the sauce or the food. The loaf is the same tan but
    # is its own piece, so the piece it sits in is taken out.
    hsv = np.asarray(f.convert('RGB').convert('HSV')).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
    opaque = np.asarray(f)[..., 3] > 127
    cand = opaque & (h >= 15) & (h <= 45) & (s >= 0.30) & (s <= 0.75) & (v >= 0.45)
    # the loaf touches the board in the mask: pull them apart by eroding, take the loaf's piece, grow it back inside the mask
    core, n = ndi.label(ndi.binary_erosion(cand, iterations=3), structure=np.ones((3, 3)))
    loaf_id = core[TRAY_LOAF[1], TRAY_LOAF[0]]
    assert loaf_id, 'the loaf point is not on the tray mask'
    loaf = ndi.binary_dilation(core == loaf_id, iterations=3) & cand
    board = cand & ~loaf
    lab, n = ndi.label(board, structure=np.ones((3, 3)))
    sizes = ndi.sum(board, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes >= TRAY_MIN_BOARD
    return keep[lab]


def match_planks(f):
    # the board takes the planks' mean colour and their spread (the grain contrast); the food and the plate are not touched
    planks = np.asarray(Image.open(OUT_DIR + 'riverboat-deck.webp').convert('RGB').crop(DECK_PLANKS)).reshape(-1, 3).astype(float)
    a = np.asarray(f.convert('RGB')).astype(float)
    board = tray_board(f)
    wood = a[board]
    out = a.copy()
    out[board] = (wood - wood.mean(0)) * (planks.std(0) / wood.std(0)) + planks.mean(0)
    return Image.fromarray(np.dstack([np.clip(out, 0, 255).astype(np.uint8), np.asarray(f)[..., 3]]), 'RGBA')


def tray():
    frames = frames_of(TRAY_SRC)
    assert len(frames) == 1, len(frames)
    f = match_planks(frames[0])
    s = TRAY_W / f.width
    f = scale_frames([f], s)[0]
    f.save(OUT_DIR + 'riverboat-spill.webp', 'WEBP', lossless=True)
    print('spill', f.size, 'scale', round(s, 4))


def waiter_sheet(src, out, standing):
    frames = frames_of(src)
    assert len(frames) == 6, (src, len(frames))
    s = WAITER_H / standing(frames)
    frames = scale_frames(frames, s)
    cw = max(f.width for f in frames) + 2
    ch = max(f.height for f in frames) + 2
    sheet = Image.new('RGBA', (cw * 6, ch), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        # centred in its cell, the feet on the cell's bottom row
        sheet.paste(f, (i * cw + (cw - f.width) // 2, ch - 1 - f.height))
    sheet.save(OUT_DIR + out, 'WEBP', lossless=True)
    print(out, 'cells 6 cell', cw, 'x', ch, 'scale', round(s, 4))


def walk():
    # the walk's standing figure is the median frame height (the arm and tray change a few frames' box)
    waiter_sheet(WALK_SRC, 'riverboat-waiter-walk.webp', lambda fr: float(np.median([f.height for f in fr])))


def fall():
    # frame 1 is standing, the same height as the walk, so the fall is scaled by the same figure height
    waiter_sheet(FALL_SRC, 'riverboat-waiter-fall.webp', lambda fr: fr[0].height)


if __name__ == '__main__':
    steps = {'bg': background, 'deck': deck, 'splash': splash, 'wheel': wheel, 'door': door, 'spill': tray, 'walk': walk, 'fall': fall}
    for name in sys.argv[1:] or steps:
        steps[name]()
