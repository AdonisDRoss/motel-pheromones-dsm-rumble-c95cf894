# Round 5 Phil strips: the 3-frame jab (lightAttack), the 4-frame uppercut (the second hit of the jab combo), and the
# 2-frame low crouch idle. Same sizing as cut_r4: the standing figure is TARGET_H px (idle's 223) on the standing frames.
import sys
import numpy as np
from PIL import Image
import lib
from cut_new import emit
from cut_r4 import h_open, TARGET_H, IDLE_HEAD

ATT = lib.ATT
JAB_FILE = '69092f43-image.png'
UPPER_FILE = '303b4c69-image.png'
CROUCH_FILE = '11818c4b-image.png'

def load(fn, n):
    return lib.frames_from(lib.key(ATT + fn), n)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'probe'
    jab = load(JAB_FILE, 3)
    upper = load(UPPER_FILE, 4)
    crouch = load(CROUCH_FILE, 2)
    print('jab heights', [h_open(f) for f in jab])
    print('uppercut heights', [h_open(f) for f in upper])
    print('crouch heights', [h_open(f) for f in crouch])
    S_jab = TARGET_H / np.median([h_open(f) for f in jab])
    S_up = TARGET_H / np.median([h_open(upper[i]) for i in (0, 1, 3)])
    S_crouch = IDLE_HEAD / 265.0
    print('S jab %.4f uppercut %.4f crouch(head) %.4f' % (S_jab, S_up, S_crouch))
    if mode == 'run':
        print('jab', emit('jab5', jab, S_jab))
        print('uppercut', emit('uppercut', upper, S_up))
        print('crouch', emit('crouchIdle5', crouch, S_crouch))
