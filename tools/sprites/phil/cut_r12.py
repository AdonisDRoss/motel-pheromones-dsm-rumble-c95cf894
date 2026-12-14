# Round 12 Phil strips (PROMPTS.md, Round 12): the second and third back kicks, the headbutt, the shoulder charge and the heel stomp.
# Each green-screen sheet is keyed (lib.key) and split into its frames (lib.frames_from). Sizing as in cut_r5: the standing figure is
# TARGET_H px (idle's 223). A sheet's scale comes from its full-height frames, so the crouch in the shoulder charge is left out.
import sys
import numpy as np
import lib
import cut as cut4
from cut_new import emit

TARGET_H = 223.0
REF = '/home/claude/dummy-wt/tools/sprites/phil/refs/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/jedcheck/phil_out/'
cut4.OUT = OUT
SHEETS = [
    ('philKick2', 'philKick2-green.png', 3),
    ('philKick3', 'philKick3-green.png', 4),
    ('philHeadbutt', 'philHeadbutt-green.png', 4),
    ('philShoulder', 'philShoulder-green.png', 3),
    ('philHeelStomp', 'philHeelStomp-green.png', 3),
]

def full_height_scale(frames):
    hs = np.array([lib.extent(f)[1] - lib.extent(f)[0] + 1 for f in frames], dtype=float)
    keep = hs >= 0.85 * hs.max()
    return TARGET_H / float(np.median(hs[keep])), hs

if __name__ == '__main__':
    for name, ref, n in SHEETS:
        frames = lib.frames_from(lib.key(REF + ref), n)
        S, hs = full_height_scale(frames)
        print(name, 'frame heights', hs.astype(int).tolist(), 'S %.4f' % S)
        emit(name, frames, S)
