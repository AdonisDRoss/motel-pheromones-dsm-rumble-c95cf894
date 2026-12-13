# Phil strips: green-screen sheet -> 232 px cells, feet on BASE. Each strip is scaled from its own median figure height
# (the uploads were drawn at different sizes), so a standing figure in each strip comes out FIG_H px.
# Each frame's own feet sit on the baseline, like Buddy's jumpAir: the height of a jump comes from physics.
from PIL import Image
import numpy as np
from scipy import ndimage

ATT = '/mnt/user-data/attachments/f001b8dd-ae3b-5f80-9cef-aef9218260a1/'
OUT = '/tmp/claude-0/-home-claude/f001b8dd-ae3b-5f80-9cef-aef9218260a1/scratchpad/phil/out/'
FIG_H = 224
H = 232
BASE = 228
PAD = 6

def key(path):
    im = np.array(Image.open(path).convert('RGB')).astype(np.float32)
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    mx = np.maximum(R, B)
    alpha = np.clip(np.where(G - mx > 40, 1 - np.clip((G - mx - 40) / 189.0, 0, 1), 1.0), 0, 1)
    G2 = np.where(alpha > 0, np.minimum(G, mx + 6), G)
    return np.dstack([R, G2, B, alpha * 255]).clip(0, 255).astype(np.uint8)

def frames_from(rgba, n):
    alpha = rgba[..., 3] / 255.0
    lab, cnt = ndimage.label(alpha > 0.5, structure=np.ones((3, 3)))
    objs = ndimage.find_objects(lab)
    big = []
    for i, sl in enumerate(objs):
        if int((lab[sl] == i + 1).sum()) >= 5000:
            big.append((sl[1].start, sl[1].stop, i + 1))
    big.sort()
    assert len(big) == n, ('found', len(big), 'expected', n, [(a, b) for a, b, _ in big])
    spans = [(a, b) for a, b, _ in big]
    frame_of = {lid: k for k, (_, _, lid) in enumerate(big)}
    for i, sl in enumerate(objs):
        lid = i + 1
        if lid in frame_of or int((lab[sl] == lid).sum()) < 40:
            continue
        cx = (sl[1].start + sl[1].stop) / 2
        for k, (a, b) in enumerate(spans):
            if a - 20 <= cx <= b + 20:
                frame_of[lid] = k
                break
    out = []
    for k in range(n):
        keep = np.isin(lab, [lid for lid, f in frame_of.items() if f == k])
        out.append(np.dstack([rgba[..., 0], rgba[..., 1], rgba[..., 2], np.where(keep, rgba[..., 3], 0)]).astype(np.uint8))
    return out

def extent(f):
    ys = np.where(f[..., 3] >= 128)[0]
    return ys.min(), ys.max()

def anchor(f, bot):
    al = f[..., 3].astype(np.float32) / 255
    sub = al[max(bot - 60, 0):bot + 1]
    xs = np.arange(al.shape[1])[None, :]
    return (sub * xs).sum() / max(sub.sum(), 1)

def cut(name, src, n):
    global H, BASE
    frames = frames_from(key(ATT + src), n)
    ext = [extent(f) for f in frames]
    heights = [b - t + 1 for t, b in ext]
    S = FIG_H / float(np.median(heights))
    # the tallest frame must fit in the cell: a strip whose frames are taller than a standing figure gets a taller cell
    tallest = max(heights) * S
    H, BASE = (232, 228) if tallest <= 228 else (int(np.ceil(tallest)) + 8, int(np.ceil(tallest)) + 4)
    anchors = [anchor(f, b) for f, (t, b) in zip(frames, ext)]
    cols = [np.where(f[..., 3].max(axis=0) > 128)[0] for f in frames]
    A = int(round(max((anchors[k] - cols[k].min()) * S for k in range(n)))) + PAD
    W = int(round(A + max((cols[k].max() - anchors[k]) * S for k in range(n)))) + PAD
    sheet = Image.new('RGBA', (W * n, H), (0, 0, 0, 0))
    for k, f in enumerate(frames):
        img = Image.fromarray(f, 'RGBA')
        img = img.resize((int(round(img.size[0] * S)), int(round(img.size[1] * S))), Image.LANCZOS)
        b = ext[k][1]
        cell = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        cell.paste(img, (int(round(A - anchors[k] * S)), int(round(BASE - (b + 1) * S))), img)
        sheet.paste(cell, (k * W, 0))
    sheet.save(OUT + name + '.webp', lossless=True)
    prev = Image.new('RGBA', sheet.size, (20, 249, 6, 255))
    prev.alpha_composite(sheet)
    prev.convert('RGB').save(OUT + name + '_preview.png')
    print(name, 'src heights', heights, 'scale', round(S, 4), 'cell', W, H, 'base', BASE, 'frames', n, 'tallest', round(tallest, 1))

cut('idle', '988af7c3-image.jpg', 4)
cut('walk', '559da8fb-image.jpg', 6)
cut('jumpAir', 'fadea158-image.jpg', 3)
cut('hitLight', '95c7e6b1-image.jpg', 2)
