# Amber green-screen sheets -> game strips. Usage: python3 acut.py name [name...]
import sys, json, os
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
STAND = 222
CFG = json.load(open('scfg.json'))
IDLE_H = 762
meta = json.load(open('out/meta.json')) if os.path.exists('out/meta.json') else {}
os.makedirs('out', exist_ok=True)
for name in sys.argv[1:]:
    c = CFG[name]
    _im = Image.open(c['src']).convert('RGB'); NORM = 1512 / _im.height; AREA = _im.width * _im.height / (2688 * 1512)
    a = np.array(_im).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((g > r + 50) & (g > b + 50))
    for sx in c.get('split', []):
        fg[:, sx:sx + 2] = False
    if c.get('soft'):  # translucent effects over green: keep only clearly non-green glow
        pass
    # despill: green-tinted edge pixels
    spill = fg & (g > r + 12) & (g > b + 12)
    a[..., 1] = np.where(spill, np.maximum(r, b) + 4, g)
    a = np.clip(a, 0, 255)
    lab, n = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, n + 1))
    objs = ndi.find_objects(lab)
    mains = sorted([i for i in range(n) if sizes[i] > c.get('minmain', 50000) * AREA], key=lambda i: objs[i][1].start)
    if 'fx' in c:
        x0, y0, x1, y1 = c['fx']
        m = np.zeros_like(fg); m[y0:y1, x0:x1] = fg[y0:y1, x0:x1]
        ys, xs = np.where(m)
        s = STAND / IDLE_H * c.get('k', 1.0) * NORM
        rgba = np.dstack([a.astype(np.uint8), (m * 255).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        fr = Image.fromarray(rgba, 'RGBA'); fr = fr.resize((max(1, round(fr.width * s)), max(1, round(fr.height * s))), Image.LANCZOS)
        fr.save(f"out/{c['out']}.webp", quality=92, method=6)
        meta[name] = dict(file=c['out'], frames=1, w=fr.width, h=fr.height, scale=round(s, 4)); print(name, meta[name]); continue
    pick = c.get('frames', list(range(len(mains))))
    s = STAND / IDLE_H * c.get('k', 1.0) * NORM
    items = []
    for fi in pick:
        mi = mains[fi]
        m = lab == mi + 1
        near = ndi.binary_dilation(m, iterations=max(2, round(c.get('near', 12) / NORM)))
        for j in range(n):
            if j != mi and sizes[j] > c.get('minbit', 30) and j not in mains:
                mj = lab == j + 1
                if (mj & near).any(): m |= mj
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        h = y1 - y0; band = m[y0 + int(h * 0.15): y0 + int(h * 0.55)]
        ax = np.where(band)[1].mean() + c.get('dx', {}).get(str(fi), 0)
        items.append(dict(m=m, x0=x0, x1=x1, y0=y0, y1=y1, ax=ax, h=y1-y0))
    if c.get('norm'):
        H0 = min(it['h'] for it in items)
        for it in items: it['f'] = H0 / it['h']
    for it in items: it.setdefault('f', 1.0)
    ay = {i: it['y1'] for i, it in enumerate(items)}
    half = max(max(it['ax'] - it['x0'], it['x1'] - it['ax'])*it['f'] for it in items)
    T = max((it['y1'] - it['y0'])*it['f'] for it in items)
    cw = int(np.ceil(2 * half * s)) + 4; ch = int(np.ceil(T * s)) + 4
    strip = Image.new('RGBA', (cw * len(items), ch), (0, 0, 0, 0))
    for k, it in enumerate(items):
        rgba = np.dstack([a.astype(np.uint8), (it['m'] * 255).astype(np.uint8)])
        fr = Image.fromarray(rgba[it['y0']:it['y1'], it['x0']:it['x1']], 'RGBA')
        sf = s * it['f']
        fr = fr.resize((max(1, round(fr.width * sf)), max(1, round(fr.height * sf))), Image.LANCZOS)
        arr = np.array(fr); arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0); fr = Image.fromarray(arr)
        px = k * cw + round(cw / 2 - (it['ax'] - it['x0']) * sf)
        py = ch - 2 - fr.height  # feet (lowest pixel) on the baseline
        strip.alpha_composite(fr, (px, py))
    strip.save(f"out/{c['out']}.webp", quality=92, method=6)
    meta[name] = dict(file=c['out'], frames=len(items), w=cw, h=ch, scale=round(s, 4))
    print(name, meta[name])
json.dump(meta, open('out/meta.json', 'w'), indent=1)
