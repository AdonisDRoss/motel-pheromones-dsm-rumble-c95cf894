# J.E.D. strips: green-screen sheet -> game strip. Usage: python3 cut.py <name>   (names in SOURCES below)
# Each source row is cut into frames (connected figures, with small effects such as sparks joined to the nearest figure).
# Every strip uses one scale: frame 1 (a standing figure) is scaled to STAND px tall, feet on the baseline at BASE.
# Output: rumble/src/assets/sprites/jed/<out>.webp, one cell per frame, CELL_H tall, the cell width printed for sheets.js.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = __file__.rsplit('/', 1)[0]
OUT_DIR = HERE + '/../../../rumble/src/assets/sprites/jed'
STAND = 223      # standing figure height in the strip (matches the other 223 px fighters)
CROUCH_H = 140   # crouch height in the strip: 63% of STAND (the crouch prompt asks for 60 to 65%)
CELL_H = 232
BASE = 227       # feet line in the cell (Phil's idle sits its feet at 227)
PAD = 6          # horizontal padding either side of each figure
MIN_AREA = 30    # smallest component kept (after keying); small ones join a figure only if near it
NEAR = 40        # a spark or small part joins the figure it is within this many px of

SOURCES = {
    'idle': {'src': HERE + '/refs/jed-idle-green.jpg', 'frames': 4, 'out': 'idle'},
    'lightAttack': {'src': HERE + '/refs/jed-punch-green.jpg', 'frames': 6, 'out': 'lightAttack'},
    'walk': {'src': HERE + '/refs/jed-walk-green.jpg', 'frames': 6, 'out': 'walk'},
    'jumpAir': {'src': HERE + '/refs/jed-jump-green.jpg', 'frames': 3, 'out': 'jumpAir'},
    'hitLight': {'src': HERE + '/refs/jed-hurt-green.jpg', 'frames': 2, 'out': 'hitLight'},
    'crouchEnter': {'src': HERE + '/refs/jed-crouch-enter-green.jpg', 'frames': 2, 'out': 'crouchEnter'},
    # the crouch idle and crouch attack images have no standing figure, so their reference frame is set to a crouch
    # height of CROUCH_H (63% of the standing figure, inside the prompt's 60 to 65%)
    'crouchIdle': {'src': HERE + '/refs/jed-crouch-idle-green.png', 'frames': 2, 'out': 'crouchIdle', 'stand': CROUCH_H},
    'crouchExit': {'src': HERE + '/refs/jed-crouch-exit-green.png', 'frames': 2, 'out': 'crouchExit', 'ref': 1},
    'crouchLight': {'src': HERE + '/refs/jed-crouch-attack-green.png', 'frames': 3, 'out': 'crouchLight', 'stand': CROUCH_H},
    'dash': {'src': HERE + '/refs/jed-dash-green.png', 'frames': 6, 'out': 'dash'},
    # the medium attack, heavy attack, guitar smash and air attack: each sheet is scaled so its reference frame's body is STAND
    # px tall. The heavy and air sheets start with the guitar over the head, so their reference is a frame without it
    # (heavy frame 2, the guitar coming down; air frame 2, the swing mid-air). The smash's reference is frame 4, the recovery.
    'lightAttack2': {'src': HERE + '/refs/jed-medium-green.png', 'frames': 3, 'out': 'lightAttack2'},
    'heavyAttack': {'src': HERE + '/refs/jed-heavy-green.png', 'frames': 3, 'out': 'heavyAttack', 'ref': 1},
    'guitarSmash': {'src': HERE + '/refs/jed-smash-green.png', 'frames': 4, 'out': 'guitarSmash', 'ref': 3},
    'jumpAttack': {'src': HERE + '/refs/jed-jump-attack-green.png', 'frames': 3, 'out': 'jumpAttack', 'ref': 1},
    # the grasshopper swarm is a projectile, not a figure: it is cut at SWARM_W px wide and keeps its hop (see cut_projectile)
    'grasshopper': {'src': HERE + '/refs/jed-grasshopper-green.png', 'frames': 4, 'out': 'grasshopper', 'projectile': True},
    # Muddy Rails' beer puddle (the hazard): the top row of the Dec 16 upload (frames 1 to 4 of its two rows: splash, full, glossy rim, drying).
    # A flat puddle, cut 140 px wide, the width of its hazard zone. Frames share a baseline, so the splash and the drying puddle sit on the floor.
    'beerPuddle': {'src': HERE + '/refs/jed-beerpuddle-green.png', 'frames': 4, 'out': 'beerPuddle', 'projectile': True, 'proj_w': 140},
    # the Profane Humor, Southern Draw and spinning backhand sheets (Dec 14 uploads). Each sheet is scaled so its reference frame's
    # body is STAND px tall: Profane frame 1 (standing, the default), Southern frame 5 and spinning frame 5 (standing, guitar at the waist,
    # with no guitar or arm raised above the head). Sparks, rings and stars near a figure join it (NEAR); a star farther off is dropped
    'profaneHumor': {'src': HERE + '/refs/jed-profane-green.png', 'frames': 6, 'out': 'profaneHumor'},
    # the raised guitar (Southern frames 6 to 8, spinning frame 1) is taller than 232 px at this scale, so these two cells are 280 px tall
    'southernDraw': {'src': HERE + '/refs/jed-southern-green.png', 'frames': 10, 'out': 'southernDraw', 'ref': 4, 'cell_h': 280},
    'spinningBackhand': {'src': HERE + '/refs/jed-spinning-green.png', 'frames': 6, 'out': 'spinningBackhand', 'ref': 4, 'cell_h': 280},
    # the Muddy Rails beer (Dec 14 upload, the 2576 px copy; the 1493 px copy merges into one blob when keyed). Frame 1 is the standing
    # reference. The tan puddle on frames 7 and 8 hangs below the feet, so every frame is aligned on frame 1's feet row (feet)
    'muddyRails': {'src': HERE + '/refs/jed-muddy-green.jpg', 'frames': 8, 'out': 'muddyRails', 'feet': True},
    # the taunts (Dec 14 uploads): taunt is the laugh, tauntB the point. Both stand at frame 1 (the default reference)
    'taunt': {'src': HERE + '/refs/jed-laugh-green.png', 'frames': 4, 'out': 'taunt'},
    'tauntB': {'src': HERE + '/refs/jed-point-green.png', 'frames': 4, 'out': 'tauntB'},
    # the Dec 14 batch: knockback, get up, victory, down and turn around. Knockback has no upright frame (frame 1 is arched), so its 860 px
    # frame 1 is scaled to the standing size of the laugh sheet (949 px at this image size = 223 px): stand 202 on frame 1
    'hitHeavy': {'src': HERE + '/refs/jed-knockback-green.png', 'frames': 4, 'out': 'hitHeavy', 'stand': 202},
    # get up: frame 4 is the standing figure (the reference). Frames 1 to 3 are lying, rolling and on one knee
    'getUp': {'src': HERE + '/refs/jed-getup-green.png', 'frames': 4, 'out': 'getUp', 'ref': 3},
    # victory: frame 1 is standing (the reference). The guitar held overhead in frames 2 to 4 is taller than 232 px, so the cell is 320 px
    'victory': {'src': HERE + '/refs/jed-victory-green.png', 'frames': 4, 'out': 'victory', 'cell_h': 320},
    # down: lying, so there is no standing figure. Scaled to the standing body size (the laugh sheet's scale, 114 px on the 485 px figure)
    'down': {'src': HERE + '/refs/jed-down-green.png', 'frames': 2, 'out': 'down', 'stand': 114},
    # turn around: frame 1 is standing (the reference), turning from facing right to facing left
    'turn': {'src': HERE + '/refs/jed-turn-green.jpg', 'frames': 4, 'out': 'turn'},
    # the Dec 14 combo and knockdown uploads (2688 px images). Knockdown: frame 1 is falling, frame 2 lying, so the lying frame (ref 1) is scaled
    # to the down sheet's size (stand 114, as down): the falling frame is taller than the cell, so this cell is 280 px. The hooks and the
    # uppercut stand at frame 1 (the default). The uppercut's raised fist in frame 3 is taller than 232 px, so its cell is 340 px
    'knockdown': {'src': HERE + '/refs/jed-knockdown-green.png', 'frames': 2, 'out': 'knockdown', 'ref': 1, 'stand': 114, 'cell_h': 280},
    'jedLeftHook': {'src': HERE + '/refs/jed-lefthook-green.png', 'frames': 3, 'out': 'jedLeftHook'},
    # the right hook redo (Dec 14 upload, 1493 px): near fist cocked by the chin, the hook across, a spark at the fist. Frame 1 is the reference
    'jedRightHook': {'src': HERE + '/refs/jed-righthook-v3-green.png', 'frames': 3, 'out': 'jedRightHook'},
    # J.E.D.'s new combo sheets (Dec 14 uploads, 1493 px). The knee is K2 (the second kick of PK and KK), the boot stomp is K3 (the kick
    # ender), the headstock bash is the punch heavy ender (PPH). Frame 1 is the standing reference in all three
    'jedKnee': {'src': HERE + '/refs/jed-knee-green.jpg', 'frames': 3, 'out': 'jedKnee'},
    'jedBootStomp': {'src': HERE + '/refs/jed-bootstomp-green.jpg', 'frames': 4, 'out': 'jedBootStomp'},
    'jedHeadstockBash': {'src': HERE + '/refs/jed-headstock-green.jpg', 'frames': 4, 'out': 'jedHeadstockBash'},
    'lightAttack3': {'src': HERE + '/refs/jed-uppercut-green.png', 'frames': 3, 'out': 'lightAttack3', 'cell_h': 340},
    # the grasshopper wind-up (Dec 14 upload, the back special ↓← + B): fist cocked by the shoulder, the strum sweep, then the strum hit with
    # sparks at the bridge. Frame 1 is the standing reference (the tallest figure: the head, with the fist below it)
    'grasshopperShot': {'src': HERE + '/refs/jed-grasshopper-windup-green.png', 'frames': 3, 'out': 'grasshopperShot'},
    # the air kick (Dec 14 upload): a flying leg kick in the air, so every frame sits on the shared baseline like the other air sheets
    'jedAirKick': {'src': HERE + '/refs/jed-airkick-green.jpg', 'frames': 3, 'out': 'jedAirKick'},
    # the feedback wave (Dec 14 upload, ↓ + K style projectile, input → → + K): a red and white sonic ring fan that grows, 120 px wide at its widest
    'feedback': {'src': HERE + '/refs/jed-feedback-green.jpg', 'frames': 4, 'out': 'feedback', 'projectile': True, 'proj_w': 120, 'strips': True},
    # the bottle toss (Dec 14 upload, ↓↙← + P): a spinning beer bottle with tan droplets, 40 px tall at its tallest
    'bottleToss': {'src': HERE + '/refs/jed-bottle-green.jpg', 'frames': 3, 'out': 'bottleToss', 'projectile': True, 'proj_h': 40},
    # the Dec 14 kick batch. The standing kick (X) is a front kick from the stance: frame 1 is standing (the reference)
    'kick': {'src': HERE + '/refs/jed-standingkick-green.jpg', 'frames': 3, 'out': 'kick'},
    # the low kick (Crouch + X) and low chop (Crouch + B) are crouches, so frame 1 (the crouch) is scaled to the crouch height (CROUCH_H)
    'jedCrouchKick': {'src': HERE + '/refs/jed-lowkick-green.jpg', 'frames': 3, 'out': 'jedCrouchKick', 'stand': CROUCH_H},
    'crouchHeavy': {'src': HERE + '/refs/jed-lowchop-green.jpg', 'frames': 3, 'out': 'crouchHeavy', 'stand': CROUCH_H},
    # the jump kick (Up + X): frame 1 is the standing jump-in, frames 2 and 3 are in the air (bottom-aligned, like the other air sheets)
    'jedJumpKick': {'src': HERE + '/refs/jed-jumpkick-v2-green.png', 'frames': 3, 'out': 'jedJumpKick'},
    'jedWindmill': {'src': HERE + '/refs/jed-windmill-green.png', 'frames': 4, 'out': 'jedWindmill'},
    'jedLowSlam': {'src': HERE + '/refs/jed-lowslam-green.png', 'frames': 3, 'out': 'jedLowSlam'},
    'jedBottleThrow': {'src': HERE + '/refs/jed-bottlethrow-green.png', 'frames': 3, 'out': 'jedBottleThrow'},
    # the grab, carry and throw (Dec 14 uploads, 2986 px). Frame 1 is the standing reference in all three. Grab is the 3-frame
    # hands-up reach; carry is the 4-frame walk with the foe on the shoulder (it loops); throw is the release, with a spark at the hands on frame 3
    'grab': {'src': HERE + '/refs/jed-grab-green.png', 'frames': 3, 'out': 'grab'},
    'carry': {'src': HERE + '/refs/jed-carry-green.png', 'frames': 4, 'out': 'carry'},
    'throw': {'src': HERE + '/refs/jed-throw-green.png', 'frames': 4, 'out': 'throw'},
    # the slam, supplex, tag in and tag out (Dec 14 uploads, 2986 px). The slam's reference is frame 4 (upright; frame 1 is crouched).
    # The supplex is standing in frame 1. The tag sheets: the tag in is leaning in frame 1, so its reference is frame 3 (stopped); the
    # tag out is crouched in frame 1, so its reference is frame 3 (standing, landed)
    'jedSlam': {'src': HERE + '/refs/jed-slam-green.png', 'frames': 4, 'out': 'jedSlam', 'ref': 3},
    # the supplex's frame 3 has the arms straight up over the head, taller than 232 px, so this cell is 280 px (like the other overhead sheets)
    'jedSupplex': {'src': HERE + '/refs/jed-supplex-green.png', 'frames': 4, 'out': 'jedSupplex', 'cell_h': 280},
    'tagIn': {'src': HERE + '/refs/jed-tagin-green.png', 'frames': 3, 'out': 'tagIn', 'ref': 2},
    'tagOut': {'src': HERE + '/refs/jed-tagout-green.png', 'frames': 3, 'out': 'tagOut', 'ref': 2},
    # Southern Draw's finisher: he drinks the beer, raises the can and smashes it on his head. Frame 1 is standing, so it is the scale reference.
    # The raised can and arm go above the head, so the cell is 280 px like the other overhead sheets
    'beerSmash': {'src': HERE + '/refs/jed-beer-smash-green.png', 'frames': 4, 'out': 'beerSmash', 'cell_h': 280},
    # the Jedro Driver (→ → + B): frame 5 is standing and landed, so it is the scale reference
    'psychoDriver': {'src': HERE + '/refs/jed-psycho-driver-green.png', 'frames': 5, 'out': 'psychoDriver', 'ref': 4},
    # the yellow bolt (Southern Draw): a tall bolt in the art, turned to lie along its travel (rotate 90) and centred in its cell
    'southernBolt': {'src': HERE + '/refs/jed-southern-bolt-green.png', 'frames': 3, 'out': 'southernBolt', 'projectile': True, 'proj_h': 88, 'rotate': 90},
}
SWARM_W = 90     # the swarm is about 90 px wide in every frame (the grasshopper prompt)


def key(rgb):
    a = rgb.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((g > r + 50) & (g > b + 50))
    # despill: green-tinted edge pixels take the average of red and blue
    spill = fg & (g > r + 12) & (g > b + 12)
    out = rgb.copy().astype(np.float32)
    out[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    return np.clip(out, 0, 255).astype(np.uint8), fg


def clusters(fg, n):
    # join the parts of each figure with a small dilation, then group boxes by horizontal overlap
    joined = ndi.binary_dilation(fg, iterations=1)
    lab, count = ndi.label(joined)
    sizes = ndi.sum(fg, lab, range(1, count + 1))
    boxes = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        if sizes[i] >= MIN_AREA:
            boxes.append((sl[1].start, sl[1].stop, sl[0].start, sl[0].stop, i + 1))
    boxes.sort()
    # the figures are the n widest-by-area boxes; any smaller box (a spark) joins the figure nearest in x
    big = sorted(boxes, key=lambda bx: -sizes[bx[4] - 1])[:n]
    big.sort()
    groups = {bx[4]: [] for bx in big}
    for bx in boxes:
        if bx[4] in groups:
            continue
        # the nearest figure by gap between boxes; a part farther than NEAR px from every figure is dropped
        gap = lambda g: max(0, max(g[0] - bx[1], bx[0] - g[1])) + max(0, max(g[2] - bx[3], bx[2] - g[3]))
        nearest = min(big, key=gap)
        if gap(nearest) <= NEAR:
            groups[nearest[4]].append(bx[4])
    result = []
    for bx in big:
        labels = [bx[4]] + groups[bx[4]]
        m = np.isin(lab, labels) & fg
        ys, xs = np.where(m)
        result.append({'mask': m, 'x0': xs.min(), 'x1': xs.max() + 1, 'y0': ys.min(), 'y1': ys.max() + 1,
                       'main': bx[4]})
    return result, lab


def feet_x(mask, y1):
    # horizontal centre of the feet: the lowest 40 rows of the figure, weighted by pixels
    sub = mask[max(y1 - 40, 0):y1]
    xs = np.arange(mask.shape[1])[None, :]
    w = sub.astype(np.float32)
    return float((w * xs).sum() / max(w.sum(), 1))


def cut(name):
    cfg = SOURCES[name]
    rgb = np.array(Image.open(cfg['src']).convert('RGB'))
    keyed, fg = key(rgb)
    figs, _ = clusters(fg, cfg['frames'])
    if len(figs) != cfg['frames']:
        raise SystemExit(f'{name}: found {len(figs)} figures, expected {cfg["frames"]}')
    # one scale for the whole strip: the reference frame (frame 1 unless the source says otherwise) is set to 'stand' px
    ref = cfg.get('ref', 0)
    h1 = figs[ref]['y1'] - figs[ref]['y0']
    S = cfg.get('stand', STAND) / h1
    # feet mode (Muddy Rails): every frame sits on the reference frame's feet row, so anything below the feet (a puddle) hangs past the baseline
    feet_row = figs[ref]['y1'] if cfg.get('feet') else None
    frames = []
    for f in figs:
        crop_rgb = keyed[f['y0']:f['y1'], f['x0']:f['x1']]
        crop_a = (f['mask'][f['y0']:f['y1'], f['x0']:f['x1']] * 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([crop_rgb, crop_a]), 'RGBA')
        w = max(1, round(im.width * S))
        h = max(1, round(im.height * S))
        im = im.resize((w, h), Image.LANCZOS)
        mask = f['mask'][f['y0']:f['y1'], f['x0']:f['x1']]
        if feet_row is None:
            fx = feet_x(mask, f['y1'] - f['y0'])
            bottom = h
        else:
            fy = feet_row - f['y0']
            fx = feet_x(mask, fy)
            bottom = round(fy * S)
        frames.append({'im': im, 'fx': fx * S, 'bottom': bottom})
    # the cell is wide enough for the widest frame, centred on the feet
    half = max(max(fr['fx'], fr['im'].width - fr['fx']) for fr in frames)
    cell_w = int(np.ceil(half * 2 + PAD * 2))
    # a sheet may ask for a taller cell (cell_h) when a raised guitar goes above the 232 px cell. The feet keep the same 5 px gap to the
    # bottom as in the 232 px cell, and the animator scales a sheet by its real image height, so the figure keeps its size
    cell_h = cfg.get('cell_h', CELL_H)
    base = cell_h - (CELL_H - BASE)
    sheet = Image.new('RGBA', (cell_w * len(frames), cell_h), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        ox = i * cell_w + int(round(cell_w / 2 - fr['fx']))
        oy = base - fr['bottom']
        _paste(sheet, fr['im'], ox, oy)
    out = f"{OUT_DIR}/{cfg['out']}.webp"
    sheet.save(out, 'WEBP', lossless=True)
    print(name, 'frames', len(frames), 'cell', cell_w, 'x', CELL_H, 'scale', round(S, 4), 'h1', h1, '->', out)


def _paste(sheet, im, ox, oy):
    # a frame that runs past the cell's left, top, right or bottom edge is cropped to fit
    cx0, cy0 = max(ox, 0), max(oy, 0)
    cx1, cy1 = min(ox + im.width, sheet.width), min(oy + im.height, sheet.height)
    im2 = im.crop((cx0 - ox, cy0 - oy, cx1 - ox, cy1 - oy))
    sheet.alpha_composite(im2, (cx0, cy0))


def strip_figs(fg, n):
    # one figure per equal vertical strip of the sheet, for a sheet whose frames sit one per quarter. The ring arcs break into many
    # pieces when keyed, so the components cannot be counted: small pieces are dropped, then each strip's pixels are its frame
    lab, count = ndi.label(ndi.binary_dilation(fg, iterations=1))
    sizes = ndi.sum(fg, lab, range(1, count + 1))
    keep = np.isin(lab, np.where(sizes >= MIN_AREA)[0] + 1) & fg
    W = fg.shape[1]
    figs = []
    for i in range(n):
        x0, x1 = i * W // n, (i + 1) * W // n
        m = np.zeros_like(keep)
        m[:, x0:x1] = keep[:, x0:x1]
        ys, xs = np.where(m)
        figs.append({'mask': m, 'x0': xs.min(), 'x1': xs.max() + 1, 'y0': ys.min(), 'y1': ys.max() + 1})
    return figs


def cut_projectile(name):
    # a projectile strip: every frame at one scale (the swarm is SWARM_W px wide at its widest), with the frames placed on a
    # shared baseline, so the hop shows (a bottom-aligned cut would flatten the frames to one height)
    cfg = SOURCES[name]
    rgb = np.array(Image.open(cfg['src']).convert('RGB'))
    keyed, fg = key(rgb)
    figs = strip_figs(fg, cfg['frames']) if cfg.get('strips') else clusters(fg, cfg['frames'])[0]
    if len(figs) != cfg['frames']:
        raise SystemExit(f'{name}: found {len(figs)} figures, expected {cfg["frames"]}')
    # a projectile is scaled to 'proj_h' px tall at its tallest (the bottle), or to 'proj_w' px wide at its widest (the feedback ring),
    # and defaults to the swarm's width (the grasshoppers)
    if 'proj_h' in cfg:
        S = cfg['proj_h'] / max(f['y1'] - f['y0'] for f in figs)
    else:
        S = cfg.get('proj_w', SWARM_W) / max(f['x1'] - f['x0'] for f in figs)
    lowest = max(f['y1'] for f in figs)
    frames = []
    for f in figs:
        crop_rgb = keyed[f['y0']:f['y1'], f['x0']:f['x1']]
        crop_a = (f['mask'][f['y0']:f['y1'], f['x0']:f['x1']] * 255).astype(np.uint8)
        im = Image.fromarray(np.dstack([crop_rgb, crop_a]), 'RGBA').resize(
            (max(1, round((f['x1'] - f['x0']) * S)), max(1, round((f['y1'] - f['y0']) * S))), Image.LANCZOS)
        # the frame's lowest point sits this far above the baseline, as in the source
        if cfg.get('rotate'):
            # a tall art piece (the bolt) is turned to lie along its travel
            im = im.rotate(cfg['rotate'], expand=True)
        frames.append({'im': im, 'top': round((f['y0'] - lowest) * S) + BASE, 'x': round(f['x0'] * S)})
    cell_w = int(np.ceil(max(fr['im'].width for fr in frames) + PAD * 2))
    sheet = Image.new('RGBA', (cell_w * len(frames), CELL_H), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        ox = i * cell_w + (cell_w - fr['im'].width) // 2
        # a rotated piece is centred in its cell, since its height changed with the turn
        oy = (CELL_H - fr['im'].height) // 2 if cfg.get('rotate') else fr['top']
        _paste(sheet, fr['im'], ox, oy)
    out = f"{OUT_DIR}/{cfg['out']}.webp"
    sheet.save(out, 'WEBP', lossless=True)
    print(name, 'frames', len(frames), 'cell', cell_w, 'x', CELL_H, 'scale', round(S, 4), 'swarm widths', [fr['im'].width for fr in frames], '->', out)


if __name__ == '__main__':
    for n in sys.argv[1:] or SOURCES:
        cut_projectile(n) if SOURCES[n].get('projectile') else cut(n)
