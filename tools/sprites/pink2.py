# hair recolor v2: hair = teal (or pink) tips + the dark strands running up from them + the dark scalp above the tips
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from pink import grad
meta = json.load(open('out/meta.json'))
def frame_mask(f, tight=False):
    a = f[..., :3].astype(int); al = f[..., 3] > 0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dark = al & (a.max(2) < 95)
    tips = al & (((g > r + 25) & (b > r + 25)) | ((r > 150) & (b > 70) & (g < 110) & (r > g + 70)))
    skin = al & (r > g + 12) & (g > b) & (r > 120)
    tl, tn = ndi.label(tips)
    if tn == 0:
        return np.zeros_like(al)
    sizes = ndi.sum(tips, tl, range(1, tn + 1))
    keep = [i + 1 for i in range(tn) if sizes[i] >= max(25, 0.2 * sizes.max())]
    hair_t = np.isin(tl, keep)
    H, W = al.shape
    col = hair_t.copy()
    for x in range(W):
        ys = np.where(hair_t[:, x])[0]
        if not len(ys):
            continue
        y = ys.min() - 1
        while y >= 0 and (dark[y, x] or tips[y, x]):
            col[y, x] = True
            y -= 1
    top_tip = np.where(hair_t.any(1))[0].min()
    # scalp band: down to the mouth (lowest hole in the face skin), never into the shirt below the chin
    ys_al = np.where(al.any(1))[0]; y0, y1 = ys_al[0], ys_al[-1]; FH = y1 - y0
    sl_, sn = ndi.label(skin); best = None
    for i, ob in enumerate(ndi.find_objects(sl_), 1):
        if ob[0].start > y0 + 0.45 * FH:
            continue
        blob = sl_[ob] == i
        if blob.sum() < 80:
            continue
        hol = ndi.binary_fill_holes(blob) & ~blob
        score = hol.sum() * 4 + blob.sum() * 0.05
        if best is None or score > best[0]:
            best = (score, ob, hol)
    bottom = top_tip + 2
    if best is not None and best[2].any() and not tight:
        mouth = best[1][0].start + np.where(best[2].any(1))[0].max()
        bottom = max(bottom, min(mouth, top_tip + int(0.2 * FH)))
    band = np.zeros_like(al); band[:bottom] = True
    dl, dn = ndi.label((dark | tips) & band)
    touch = np.unique(dl[col & (dl > 0)])
    cap = np.isin(dl, touch[touch > 0])
    m = col | cap
    # keep eyes/brows: drop dark bits mostly surrounded by skin
    fc = ndi.binary_fill_holes(ndi.binary_closing(skin, iterations=4)) & ~ndi.binary_dilation(~(skin | dark) & al, iterations=0)
    face_holes = ndi.binary_fill_holes(skin) & ~skin
    m &= ~face_holes
    return m
TIGHT = {'trophyWife': (0, 2), 'heavyAttack': (1, 2), 'jumpAttack': (1,)}
if __name__ == '__main__':
    for name in sys.argv[1:]:
        d = meta[name]; im = np.array(Image.open(f"out/{d['file']}.webp").convert('RGBA'))
        W = d['w']
        for k in range(d['frames']):
            f = im[:, k * W:(k + 1) * W]
            m = frame_mask(f, k in TIGHT.get(name, ()))
            rgb = f[..., :3].astype(float); L = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]) / 255
            t = np.clip((L - 0.06) / 0.55, 0, 1) * 0.85 + 0.12
            f[..., :3][m] = grad(t)[m].astype(np.uint8)
            im[:, k * W:(k + 1) * W] = f
        Image.fromarray(im).save(f"pink/{d['file']}.webp", quality=92, method=6)
        print(name)
