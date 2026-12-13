# Round 4 Phil strips: crouch idle, jump, Psycho Crusher (phildo crusher), bonfire (log throw), jab, unemployed Phildozer,
# back kick (ground), jump kick (air). Each uploaded strip is keyed off its green background and split into frames.
# Scale: standing sheets are scaled so the standing figure is TARGET_H px tall (matches idle). Sheets with no standing
# frame (crouch, jump kick, jump) use the head: the head is ~40.5 px at the idle scale, measured by eye on the uploads.
import sys
import numpy as np
from PIL import Image
import lib
from cut_new import emit
from scipy import ndimage

TARGET_H = 223.0
IDLE_HEAD = 40.5

def h_open(f):
    m = ndimage.binary_opening(f[..., 3] >= 128, structure=np.ones((5, 5)))
    rows = np.where(m.any(axis=1))[0]
    return int(rows[-1] - rows[0] + 1)

def rot(f, deg):
    im = Image.fromarray(f, 'RGBA').rotate(deg, resample=Image.BICUBIC, expand=True)
    return np.array(im)

def axis_angle(f):
    ys, xs = np.where(f[..., 3] >= 128)
    x = xs - xs.mean(); y = ys - ys.mean()
    cxx, cyy, cxy = (x * x).mean(), (y * y).mean(), (x * y).mean()
    return np.degrees(0.5 * np.arctan2(2 * cxy, cxx - cyy))

def load(fn, n):
    return lib.frames_from(lib.key(lib.ATT + fn), n)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'probe'
    crouch = load('73241596-image.png', 2)
    jump = load('da053fef-image.png', 4)
    phildo = load('517115b3-image.png', 6)
    bonfire = load('5546ae0f-image.png', 7)
    jab = load('e163612c-image.png', 7)
    kick = load('51cac3d1-image.png', 4)
    jumpkick = load('c5ba9182-image.png', 3)
    # the Phildozer strip: the silhouette crowd merges the blobs, so cut by the Phil frame centres
    pz_src = lib.key(lib.ATT + '5368a2f4-image.png')
    bounds = [0, 311, 606, 897, 1194, 1502, 1800, 2092, 2390, pz_src.shape[1]]
    phildozer = [pz_src[:, a:b].copy() for a, b in zip(bounds[:-1], bounds[1:])]

    S_jab = TARGET_H / np.median([h_open(f) for f in jab])
    S_kick = TARGET_H / np.median([h_open(f) for f in kick])
    S_phildo = TARGET_H / h_open(phildo[4])
    S_pz = TARGET_H / h_open(phildozer[0])
    S_bonfire = TARGET_H / h_open(bonfire[3])
    S_crouch = IDLE_HEAD / 265.0
    S_jumpkick = IDLE_HEAD / 185.0
    S_jump = S_kick * 180.0 / 190.0
    print('S jab %.4f kick %.4f phildo %.4f phildozer %.4f bonfire %.4f crouch %.4f jumpKick %.4f jump %.4f' % (
        S_jab, S_kick, S_phildo, S_pz, S_bonfire, S_crouch, S_jumpkick, S_jump))
    print('heights jab', [h_open(f) for f in jab])
    print('heights kick', [h_open(f) for f in kick])
    print('heights phildo', [h_open(f) for f in phildo])
    print('heights phildozer', [h_open(f) for f in phildozer])
    print('heights bonfire', [h_open(f) for f in bonfire])
    print('spin axis angle', axis_angle(phildo[3]))
    if mode == 'candidates':
        th = axis_angle(phildo[3])
        for k, d in enumerate([th, th + 180]):
            Image.fromarray(rot(phildo[3], d), 'RGBA').save(f'r4/spin_cand{k}.png')
            print('candidate', k, 'rotate', d)

def crop(f, pad=6):
    ys, xs = np.where(f[..., 3] > 0)
    return f[max(ys.min() - pad, 0):ys.max() + pad + 1, max(xs.min() - pad, 0):xs.max() + pad + 1].copy()

def level_torso(f):
    """Phildo spin frame: level the body so it flies horizontally (the black shirt sets the body axis)."""
    sp = crop(f)
    rgb = sp[..., :3].astype(int)
    shirt = (rgb.max(axis=2) < 60) & (sp[..., 3] >= 128)
    ys, xs = np.where(shirt)
    x = xs - xs.mean(); y = ys - ys.mean()
    ang = np.degrees(0.5 * np.arctan2(2 * (x * y).mean(), (x * x).mean() - (y * y).mean()))
    return rot(sp, ang)

def run_all():
    crouch = load('73241596-image.png', 2)
    jump = load('da053fef-image.png', 4)
    phildo = load('517115b3-image.png', 6)
    bonfire = load('5546ae0f-image.png', 7)
    jab = load('e163612c-image.png', 7)
    kick = load('51cac3d1-image.png', 4)
    jumpkick = load('c5ba9182-image.png', 3)
    pz_src = lib.key(lib.ATT + '5368a2f4-image.png')
    bounds = [0, 311, 606, 897, 1194, 1502, 1800, 2092, 2390, pz_src.shape[1]]
    phildozer = [pz_src[:, a:b].copy() for a, b in zip(bounds[:-1], bounds[1:])]
    S_kick = TARGET_H / np.median([h_open(f) for f in kick])
    S_jab = TARGET_H / np.median([h_open(f) for f in jab])
    S_phildo = TARGET_H / h_open(phildo[4])
    S_pz = TARGET_H / h_open(phildozer[0])
    S_bonfire = TARGET_H / h_open(bonfire[3])
    S_crouch = IDLE_HEAD / 265.0
    S_jumpkick = IDLE_HEAD / 185.0
    S_jump = S_kick * 180.0 / 190.0
    phildo_frames = [crop(f) for f in phildo]
    phildo_frames[3] = level_torso(phildo[3])
    out = {}
    out['crouchIdle'] = emit('crouchIdle', crouch, S_crouch)
    out['jumpAir'] = emit('jumpAir', jump[0:3], S_jump)
    out['jumpLand'] = emit('jumpLand', jump[3:4], S_jump)
    out['phildoCrusher'] = emit('phildoCrusher', phildo_frames, S_phildo)
    out['bonfire'] = emit('bonfire', bonfire[0:4], S_bonfire)
    out['burningLog'] = emit('burningLog', bonfire[4:5], S_bonfire)
    out['bonfireFire'] = emit('bonfireFire', bonfire[5:7], S_bonfire)
    out['phildozer'] = emit('phildozer', phildozer, S_pz)
    out['jab'] = emit('jab', jab, S_jab)
    out['kick'] = emit('kick', kick, S_kick)
    out['jumpKick'] = emit('jumpKick', jumpkick, S_jumpkick)
    return out

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'run':
    print(run_all())
