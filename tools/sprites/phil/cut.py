# Phil strips: green-screen sheet -> game strip, every strip sized against the idle sprite.
# Each source image was drawn at its own scale, so a strip's scale comes from its head: the distance from the top of the
# figure to the top of the black sleeveless shirt (the neck line). Idle's head is the reference: a standing idle figure is
# 224 px in its strip (FIG_H / idle figure height), and every other strip is scaled so its head is the same size as idle's.
import numpy as np
from PIL import Image
import lib

FIG_H = 224
PAD = 6
OUT = '/tmp/claude-0/-home-claude/f001b8dd-ae3b-5f80-9cef-aef9218260a1/scratchpad/phil/out/'

def shirt_top(f):
    t, b = lib.extent(f)
    rgb = f[..., :3].astype(int)
    a = f[..., 3] >= 128
    black = (rgb.max(axis=2) < 60) & a
    for y in range(t, b + 1):
        xs = np.where(black[y])[0]
        if len(xs) >= 40:
            runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
            if max(len(r) for r in runs) >= 40:
                return y - t  # head height: top of figure to the shirt's top edge
    return None

def cut(name, src, n, head_ref, fig_ref):
    frames = lib.frames_from(lib.key(lib.ATT + src), n)
    ext = [lib.extent(f) for f in frames]
    heights = [b - t + 1 for t, b in ext]
    heads = [shirt_top(f) for f in frames]
    head = float(np.median([h for h in heads if h is not None]))
    S = fig_ref / 516.5 * head_ref / head   # fig_ref / 516.5 is the idle px-to-output scale
    anchors = [lib.anchor(f, b) if False else None for f, (t, b) in zip(frames, ext)]
    # feet anchor: centre of the lowest 60 rows (same as before)
    anchors = []
    for f, (t, b) in zip(frames, ext):
        al = f[..., 3].astype(np.float32) / 255
        sub = al[max(b - 60, 0):b + 1]
        xs = np.arange(al.shape[1])[None, :]
        anchors.append((sub * xs).sum() / max(sub.sum(), 1))
    cols = [np.where(f[..., 3].max(axis=0) > 128)[0] for f in frames]
    tallest = max(heights) * S
    H, BASE = (232, 228) if tallest <= 228 else (int(np.ceil(tallest)) + 8, int(np.ceil(tallest)) + 4)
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
    figs = [round(h * S) for h in heights]
    print(f"{name:12s} head {head:6.1f} S {S:.4f} cell {W}x{H} frames {n} figure px in game {figs}")
    return W, H

if __name__ == '__main__':
    # idle first: its head sets the reference
    idle_frames = lib.frames_from(lib.key(lib.ATT + '988af7c3-image.jpg'), 4)
    head_ref = float(np.median([shirt_top(f) for f in idle_frames]))
    print('idle head reference', head_ref)
    res = {}
    res['idle'] = cut('idle', '988af7c3-image.jpg', 4, head_ref, FIG_H)
    res['walk'] = cut('walk', '559da8fb-image.jpg', 6, head_ref, FIG_H)
    res['jumpAir'] = cut('jumpAir', 'fadea158-image.jpg', 3, head_ref, FIG_H)
    res['hitLight'] = cut('hitLight', '95c7e6b1-image.jpg', 2, head_ref, FIG_H)
    res['crouchEnter'] = cut('crouchEnter', '22925add-image.jpg', 2, head_ref, FIG_H)
    res['crouchIdle'] = cut('crouchIdle', '5c03a269-image.jpg', 2, head_ref, FIG_H)
    res['crouchExit'] = cut('crouchExit', 'c46c22e4-image.jpg', 2, head_ref, FIG_H)
    res['crouchLight'] = cut('crouchLight', 'ad800b9c-image.jpg', 3, head_ref, FIG_H)
    print(res)
