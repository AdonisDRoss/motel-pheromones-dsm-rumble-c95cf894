import numpy as np
from PIL import Image
from scipy import ndimage

ATT = '/mnt/user-data/attachments/f001b8dd-ae3b-5f80-9cef-aef9218260a1/'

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

def row_widths(f, top, bot):
    m = f[..., 3] >= 128
    return np.array([m[y].sum() for y in range(top, bot + 1)])

def head_height(f):
    """Head = from the top of the hair down to the first row where the figure is more than 2.2x as wide as the
    head's own width (the shoulders). Head width = the median of the 8 rows just under the top."""
    t, b = extent(f)
    w = row_widths(f, t, b)
    hw = np.median(w[4:12]) if len(w) > 12 else np.median(w[:8])
    for r in range(12, len(w)):
        if w[r] > 2.2 * hw:
            return r, hw
    return len(w), hw
