# New Phil strips (dash, back dash, light attack, medium attack), sized against idle the same way as cut4.py. The
# shirt landmark is unreliable on these, so the head is the median of the frames whose figure top is the hair (60 to 120 px
# from the top of the figure). The back dash has no clear shirt, so it uses the dash's scale (both were drawn at the same
# size: their figures are the same height in the source).
import numpy as np
from PIL import Image
import lib
import cut as cut4

def shirt(f, thr=90):
    t, b = lib.extent(f)
    rgb = f[..., :3].astype(int)
    a = f[..., 3] >= 128
    dark = (rgb.max(axis=2) < thr) & a
    for y in range(t, b + 1):
        xs = np.where(dark[y])[0]
        if len(xs) >= 40:
            runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
            if max(len(r) for r in runs) >= 40:
                return y - t
    return None

def head_of(frames):
    vals = [shirt(f) for f in frames]
    vals = [v for v in vals if v is not None and 60 <= v <= 120]
    return float(np.median(vals)), vals

def cut_with_head(name, src, n, head):
    frames = lib.frames_from(lib.key(lib.ATT + src), n)
    S = cut4.FIG_H / 516.5 * 97.0 / head
    return frames, S

def emit(name, frames, S):
    ext = [lib.extent(f) for f in frames]
    heights = [b - t + 1 for t, b in ext]
    anchors = []
    for f, (t, b) in zip(frames, ext):
        al = f[..., 3].astype(np.float32) / 255
        sub = al[max(b - 60, 0):b + 1]
        xs = np.arange(al.shape[1])[None, :]
        anchors.append((sub * xs).sum() / max(sub.sum(), 1))
    cols = [np.where(f[..., 3].max(axis=0) > 128)[0] for f in frames]
    n = len(frames)
    tallest = max(heights) * S
    H, BASE = (232, 228) if tallest <= 228 else (int(np.ceil(tallest)) + 8, int(np.ceil(tallest)) + 4)
    A = int(round(max((anchors[k] - cols[k].min()) * S for k in range(n)))) + cut4.PAD
    W = int(round(A + max((cols[k].max() - anchors[k]) * S for k in range(n)))) + cut4.PAD
    sheet = Image.new('RGBA', (W * n, H), (0, 0, 0, 0))
    for k, f in enumerate(frames):
        img = Image.fromarray(f, 'RGBA')
        img = img.resize((int(round(img.size[0] * S)), int(round(img.size[1] * S))), Image.LANCZOS)
        b = ext[k][1]
        cell = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        cell.paste(img, (int(round(A - anchors[k] * S)), int(round(BASE - (b + 1) * S))), img)
        sheet.paste(cell, (k * W, 0))
    sheet.save(cut4.OUT + name + '.webp', lossless=True)
    prev = Image.new('RGBA', sheet.size, (20, 249, 6, 255))
    prev.alpha_composite(sheet)
    prev.convert('RGB').save(cut4.OUT + name + '_preview.png')
    print(f"{name:12s} S {S:.4f} cell {W}x{H} frames {n} figure px {[round(h * S) for h in heights]}")
    return W, H

if __name__ == '__main__':
    dash_frames = lib.frames_from(lib.key(lib.ATT + 'f7012679-image.jpg'), 6)
    dash_head, dash_vals = head_of(dash_frames)
    print('dash head', dash_head, dash_vals)
    att1 = lib.frames_from(lib.key(lib.ATT + '9ad97735-image.jpg'), 3)
    h1, v1 = head_of(att1[1:])   # frame 1 has the guitar raised over the head: its top is the guitar
    print('light attack head', h1, v1)
    att2 = lib.frames_from(lib.key(lib.ATT + '877d8735-image.jpg'), 3)
    h2, v2 = head_of(att2[1:])
    print('medium attack head', h2, v2)
    emit('dash', dash_frames, cut4.FIG_H / 516.5 * 97.0 / dash_head)
    emit('backDash', lib.frames_from(lib.key(lib.ATT + '1347b33f-image.jpg'), 6), cut4.FIG_H / 516.5 * 97.0 / dash_head)
    emit('lightAttack', att1, cut4.FIG_H / 516.5 * 97.0 / h1)
    emit('lightAttack2', att2, cut4.FIG_H / 516.5 * 97.0 / h2)
