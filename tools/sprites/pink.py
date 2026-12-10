import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
meta = json.load(open('out/meta.json'))
STOPS = [(0.0, (70, 10, 40)), (0.35, (190, 30, 105)), (0.65, (255, 80, 160)), (1.0, (255, 185, 220))]
def grad(t):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,))
    for (t0, c0), (t1, c1) in zip(STOPS, STOPS[1:]):
        m = (t >= t0) & (t <= t1); u = ((t - t0) / (t1 - t0))[m][:, None]
        out[m] = np.array(c0) * (1 - u) + np.array(c1) * u
    return out
def frame_mask(f, dbg=None):
    a = f[..., :3].astype(int); al = f[..., 3] > 0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dark = al & (a.max(2) < 95)
    teal = al & (g > r + 25) & (b > r + 25)
    skin = al & (r > g + 12) & (g > b) & (r > 120)
    ys = np.where(al.any(1))[0]; y0, y1 = ys[0], ys[-1]; H = y1 - y0
    # face+neck = biggest skin blob whose top is in the upper 30%
    lab, n = ndi.label(skin); best = None
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        if sl[0].start < y0 + 0.45 * H:
            blob = lab[sl] == i
            sz = blob.sum()
            if sz < 80:
                continue
            holes = (ndi.binary_fill_holes(blob) & ~blob).sum()  # eyes, brows, mouth
            score = holes * 4 + sz * 0.05
            if best is None or score > best[0]: best = (score, i, sl)
    face = lab == best[1]
    fys, fxs = np.where(face)
    # collar: lowest face/neck row within the upper 45%
    fy = fys[fys < y0 + 0.45 * H]; collar = fy.max()
    hairc = dark | teal
    zone = np.zeros_like(al); zone[:collar - 2] = True
    fc = ndi.binary_fill_holes(ndi.binary_closing(face, iterations=5))
    cand = hairc & zone & ~fc
    # teal tips connected below the collar
    tl, tn = ndi.label(teal)
    keep_t = np.zeros_like(al)
    for i, sl in enumerate(ndi.find_objects(tl), 1):
        if sl[0].start < collar + 0.08 * H and sl[0].start > y0 - 1 and (tl[sl] == i).sum() > 15:
            keep_t |= tl == i
    cand |= keep_t
    # dark pixels sitting directly between hair above and teal below (columns)
    lab2, n2 = ndi.label((cand | (hairc & ndi.binary_dilation(keep_t, iterations=3))) & ~fc)
    out = np.zeros_like(al)
    for i, sl in enumerate(ndi.find_objects(lab2), 1):
        m = lab2 == i; sz = m.sum()
        # drop small enclosed bits (eyebrows, eyes, earrings)
        touches_edge = (ndi.binary_dilation(m, iterations=2) & ~al).any()
        if sz > 60 and (touches_edge or (m & keep_t).any()): out |= m
    return out
if __name__ == "__main__":
  for name in sys.argv[1:]:
      d = meta[name]; im = np.array(Image.open(f"out/{d['file']}.webp").convert('RGBA'))
      W = d['w']
      for k in range(d['frames']):
          f = im[:, k * W:(k + 1) * W]
          m = frame_mask(f)
          rgb = f[..., :3].astype(float); L = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]) / 255
          t = np.clip((L - 0.06) / 0.55, 0, 1) * 0.85 + 0.12
          new = grad(t)
          f[..., :3][m] = new[m].astype(np.uint8)
          im[:, k * W:(k + 1) * W] = f
      Image.fromarray(im).save(f"pink/{d['file']}.webp", quality=92, method=6)
      p = Image.new('RGBA', (im.shape[1], im.shape[0]), (70, 80, 100, 255)); p.alpha_composite(Image.fromarray(im)); p.save(f"pink/{d['file']}_prev.png")
      print(name)
