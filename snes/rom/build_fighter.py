#!/usr/bin/env python3
"""Build donny_fight_m1.sfc: Donny on screen with idle, walk and crouch.

Each vertical blank:
  - Down held -> crouch pose, otherwise idle. Changing pose restarts its animation.
  - Idle frames advance every 9 vblanks (6 frames). Crouch has 2 frames.
  - A new frame is streamed into sprite memory by DMA: 4 KB of tiles, then its palette.
  - Left and right walk Donny across the screen (only while standing).
  - The 20 sprite blocks (5x4 of 16x16) are written to OAM through $2104.

Frames are packed by donny_pack.py. The script checks the DMA transfers and every
OAM write against a Python model fed with a scripted joypad sequence. It has not
been run in an emulator yet.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_donny as bd  # noqa: E402
import build_anim as ba  # noqa: E402
import build_move as bm  # noqa: E402  (fix_checksum)
import donny_pack as dp  # noqa: E402
from snes_cpu import Cpu  # noqa: E402

PX, POSE, FR, TMR, IDX, DMAF, NEWP, CNTV = 0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17
RIGHT, LEFT, DOWN = 0x01, 0x02, 0x04
SCHEDULE = [0] * 10 + [RIGHT] * 30 + [DOWN] * 20 + [LEFT] * 20 + [DOWN] * 20 + [0] * 10  # 110 frames
L, R, A = ba.Label, ba.Rel, ba.Abs


def ld_long(addr):
    """LDA long,X from bank 1: the X register is added at run time."""
    return [0xBF, addr & 0xFF, addr >> 8, 0x01]


def build_code():
    it = [bytes([0x78, 0x18, 0xFB, 0xE2, 0x30])]                       # SEI CLC XCE SEP #$30
    it.append(bytes(bd.lda(0x80) + bd.sta(0x2100)))                    # forced blank
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2105) + bd.sta(0x2101)))   # mode 0, OBJ 8x8 / 16x16
    it.append(bytes(bd.lda(0x80) + bd.sta(0x2115)))                    # VRAM increment after high byte
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2102) + bd.sta(0x2103)))
    it.append(bytes(bd.dma0(0x00, 0x04, dp.OAM_INIT, 0x01, 544)))      # hide unused sprites, set size bits
    it.append(bytes(bd.lda(0x10) + bd.sta(0x212C)))                    # sprites on
    it.append(bytes(bd.lda(0x01) + bd.sta(0x4200)))                    # auto joypad read on
    it.append(bytes(bd.lda(80) + bd.sta(PX)))
    it.append(bytes(bd.lda(0x00) + bd.sta(POSE) + bd.sta(FR) + bd.sta(TMR)))
    it.append(bytes(bd.lda(0x01) + bd.sta(DMAF)))                      # first frame is loaded at once
    it.append(bytes(bd.lda(0x0F) + bd.sta(0x2100)))                    # display on

    it.append(L("frame"))
    it.append(L("wend"))
    it.append(bytes([0xAD, 0x12, 0x42]))
    it.append(R(0x30, "wend"))                                         # BMI: wait for vblank to end
    it.append(L("wstart"))
    it.append(bytes([0xAD, 0x12, 0x42]))
    it.append(R(0x10, "wstart"))                                       # BPL: wait for vblank to start
    it.append(L("wauto"))
    it.append(bytes([0xAD, 0x12, 0x42, 0x29, 0x01]))
    it.append(R(0xD0, "wauto"))                                        # BNE: joypad auto-read busy

    # Pose: crouch while Down is held. A change restarts the animation.
    it.append(bytes([0xA9, 0x00, 0x8D, NEWP, 0x00, 0xAD, 0x19, 0x42, 0x29, 0x04]))
    it.append(R(0xF0, "np"))
    it.append(bytes([0xA9, 0x01, 0x8D, NEWP, 0x00]))
    it.append(L("np"))
    it.append(bytes([0xAD, NEWP, 0x00, 0xCD, POSE, 0x00]))
    it.append(R(0xF0, "same"))
    it.append(bytes([0xAD, NEWP, 0x00, 0x8D, POSE, 0x00, 0xA9, 0x00, 0x8D, FR, 0x00, 0x8D, TMR, 0x00,
                     0xA9, 0x01, 0x8D, DMAF, 0x00]))
    it.append(A(0x4C, "posedone"))
    it.append(L("same"))
    it.append(bytes([0xEE, TMR, 0x00, 0xAD, TMR, 0x00, 0xC9, 9]))      # 9 vblanks per frame
    it.append(R(0x90, "posedone"))
    it.append(bytes([0xA9, 0x00, 0x8D, TMR, 0x00, 0xEE, FR, 0x00]))
    it.append(bytes([0xA9, 6, 0x8D, CNTV, 0x00, 0xAD, POSE, 0x00]))    # idle has 6 frames
    it.append(R(0xF0, "cnt"))
    it.append(bytes([0xA9, 2, 0x8D, CNTV, 0x00]))                      # crouch has 2
    it.append(L("cnt"))
    it.append(bytes([0xAD, FR, 0x00, 0xCD, CNTV, 0x00]))
    it.append(R(0x90, "nowrap"))
    it.append(bytes([0xA9, 0x00, 0x8D, FR, 0x00]))
    it.append(L("nowrap"))
    it.append(bytes([0xA9, 0x01, 0x8D, DMAF, 0x00]))
    it.append(L("posedone"))

    # Frame index: idle 0-5, crouch 6-7.
    it.append(bytes([0xAD, FR, 0x00, 0x8D, IDX, 0x00, 0xAD, POSE, 0x00]))
    it.append(R(0xF0, "idx"))
    it.append(bytes([0xAD, IDX, 0x00, 0x18, 0x69, 6, 0x8D, IDX, 0x00]))
    it.append(L("idx"))

    # Stream the frame and its palette when it changes.
    it.append(bytes([0xAD, DMAF, 0x00]))
    it.append(R(0xF0, "nodma"))
    it.append(bytes([0xAD, IDX, 0x00, 0xAA]))                          # X = frame index
    it.append(bytes([0xA9, 0x00, 0x8D, 0x16, 0x21, 0x8D, 0x17, 0x21]))  # VRAM word address 0
    it.append(bytes([0xA9, 0x01, 0x8D, 0x00, 0x43, 0xA9, 0x18, 0x8D, 0x01, 0x43]))   # DMA: VRAM $2118
    it.append(bytes(ld_long(dp.SRC_LO)) + bytes([0x8D, 0x02, 0x43]))
    it.append(bytes(ld_long(dp.SRC_HI)) + bytes([0x8D, 0x03, 0x43]))
    it.append(bytes(ld_long(dp.SRC_BK)) + bytes([0x8D, 0x04, 0x43]))
    it.append(bytes([0xA9, 0x00, 0x8D, 0x05, 0x43, 0xA9, 0x10, 0x8D, 0x06, 0x43, 0xA9, 0x01, 0x8D, 0x0B, 0x42]))
    it.append(bytes([0xA9, 0x80, 0x8D, 0x21, 0x21]))                   # CGRAM address 128
    it.append(bytes([0xA9, 0x00, 0x8D, 0x00, 0x43, 0xA9, 0x22, 0x8D, 0x01, 0x43]))  # DMA: CGRAM $2122
    it.append(bytes(ld_long(dp.PAL_LO)) + bytes([0x8D, 0x02, 0x43]))
    it.append(bytes(ld_long(dp.PAL_HI)) + bytes([0x8D, 0x03, 0x43]))
    it.append(bytes([0xA9, 0x01, 0x8D, 0x04, 0x43, 0xA9, 0x20, 0x8D, 0x05, 0x43, 0xA9, 0x00, 0x8D, 0x06, 0x43,
                     0xA9, 0x01, 0x8D, 0x0B, 0x42]))
    it.append(bytes([0xA9, 0x00, 0x8D, DMAF, 0x00]))
    it.append(L("nodma"))

    # Walk, only while standing.
    it.append(bytes([0xAD, POSE, 0x00]))
    it.append(R(0xD0, "nomove"))
    it.append(bytes([0xAD, 0x19, 0x42, 0x29, 0x01]))
    it.append(R(0xF0, "rs"))
    it.append(bytes([0xAD, PX, 0x00, 0xC9, 176]))
    it.append(R(0xB0, "rs"))
    it.append(bytes([0xEE, PX, 0x00]))
    it.append(L("rs"))
    it.append(bytes([0xAD, 0x19, 0x42, 0x29, 0x02]))
    it.append(R(0xF0, "ls"))
    it.append(bytes([0xAD, PX, 0x00]))
    it.append(R(0xF0, "ls"))
    it.append(bytes([0xCE, PX, 0x00]))
    it.append(L("ls"))
    it.append(L("nomove"))

    # OAM: 20 blocks, each 4 bytes (x = rest x + PX, y, tile, attribute).
    it.append(bytes([0xA9, 0x00, 0x8D, 0x02, 0x21, 0xA2, 0x00]))
    it.append(L("oam"))
    for k in range(4):
        it.append(bytes(ld_long(dp.OAM_BASE + k)))
        if k == 0:
            it.append(bytes([0x18, 0x6D, PX, 0x00]))                  # CLC, ADC PX
        it.append(bytes([0x8D, 0x04, 0x21]))
    it.append(bytes([0xE8, 0xE8, 0xE8, 0xE8, 0xE0, 80]))
    it.append(R(0xD0, "oam"))
    it.append(A(0x4C, "frame"))
    return ba.assemble(it)


def model(schedule):
    """Mirror of the asm: returns the frame index of each DMA and PX for each frame."""
    px, pose, fr, tmr, dmaf = 80, 0, 0, 0, 1
    events, pxs = [], []
    for hi in schedule:
        newp = 1 if hi & 0x04 else 0
        if newp != pose:
            pose, fr, tmr, dmaf = newp, 0, 0, 1
        else:
            tmr += 1
            if tmr >= 9:
                tmr = 0
                fr += 1
                if fr >= (2 if pose else 6):
                    fr = 0
                dmaf = 1
        idx = fr + (6 if pose else 0)
        if pose == 0:
            if hi & RIGHT and px < 176:
                px += 1
            if hi & LEFT and px != 0:
                px -= 1
        if dmaf:
            events.append(idx)
            dmaf = 0
        pxs.append(px)
    return events, pxs


def check(rom, images, pals):
    n = len(SCHEDULE)
    cpu = Cpu(rom, joy_hi=lambda k: SCHEDULE[k] if 0 <= k < n else 0)
    cpu.run(lambda c: c.n_oam >= 80 * n)
    events, pxs = model(SCHEDULE)
    d = cpu.dmas
    assert d[0]["dest"] == 0x04 and d[0]["size"] == 544, "OAM setup DMA wrong"
    assert d[0]["data"] == bytes(rom[dp.OAM_INIT:dp.OAM_INIT + 544]), "OAM setup data differs"
    expect = []
    for i in events:
        expect += [("img", i), ("pal", i)]
    assert len(d) == 1 + len(expect), f"expected {1 + len(expect)} DMAs, got {len(d)}"
    for j, (kind, i) in enumerate(expect):
        rec = d[1 + j]
        if kind == "img":
            assert rec["dest"] == 0x18 and rec["vram"] == 0 and rec["size"] == 4096, f"image DMA {j} setup"
            assert rec["data"] == images[i], f"image DMA {j}: wrong data for frame {i}"
        else:
            assert rec["dest"] == 0x22 and rec["size"] == 32, f"palette DMA {j} setup"
            assert rec["data"] == pals[i], f"palette DMA {j}: wrong data for frame {i}"
    got = [v for a, v in cpu.writes if a == 0x2104]
    base = list(rom[dp.OAM_BASE:dp.OAM_BASE + 80])
    for f, px in enumerate(pxs):
        exp = []
        for b in range(20):
            x0, y0, t0, a0 = base[4 * b:4 * b + 4]
            exp += [(x0 + px) & 0xFF, y0, t0, a0]
        assert got[80 * f:80 * (f + 1)] == exp, f"OAM frame {f} differs from the model"
    return events, pxs


def main():
    code, labels = build_code()
    rom = ba.build_rom(code, b"", b"", [])
    images, pals = dp.write_tables(rom)
    rom[0x7FC0:0x7FD5] = b"MP DONNY FIGHT".ljust(21)
    bm.fix_checksum(rom)
    ba.check_header(rom)
    events, pxs = check(rom, images, pals)
    out = os.path.join(HERE, "donny_fight_m1.sfc")
    with open(out, "wb") as f:
        f.write(rom)
    print(f"wrote {out} ({len(rom)} bytes)")
    print(f"  DMA checks ok: {len(events)} frame loads, each with its palette")
    print(f"  OAM checks ok for {len(SCHEDULE)} frames; final X={pxs[-1]}")
    print(f"  code {len(code)} bytes, frame loop at ${labels['frame']:04X}")


if __name__ == "__main__":
    main()
