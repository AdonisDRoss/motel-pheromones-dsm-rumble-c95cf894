#!/usr/bin/env python3
"""Build donny_move.sfc: Donny's sweep cycles through its frames and moves with the D-pad.

Right, left, down and up move Donny one pixel per vertical blank, kept on screen
at X 0-160 and Y 0-160. The sweep keeps the 7-vblank frame cycle from build_anim.py.

Each vertical blank, the code writes the 24 active sprites straight to OAM through
$2104. X and Y are the rest positions plus the D-pad offset. The tile and attribute
bits pick the sweep frame: odd frames set tile bit 7, frames 2 and 3 set tile bit 8.
The other 104 sprites stay hidden, from the setup DMA.

The script checks the setup DMA transfers, that the frame bits match the four
sprite tables, and every OAM block against a Python model fed with a scripted
D-pad sequence. It has not been run in an emulator yet.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_donny as bd  # noqa: E402  (same folder)
import build_anim as ba  # noqa: E402
from snes_cpu import Cpu  # noqa: E402

TABLE0 = ba.OAM_TABLE[0]        # bank 1, $C400: rest-position sprite table
FODD_TAB = 0xCE00               # bank 1: tile bit 7 for frames 0-3
FHI_TAB = 0xCE04                # bank 1: tile bit 8 (attribute bit 0) for frames 0-3
WX, WY, DX, DY = 0x10, 0x11, 0x12, 0x13     # position and offset variables (bank 0 RAM)
FRAME, CNT, FODD, FHI = 0x14, 0x15, 0x16, 0x17
RIGHT, LEFT, DOWN, UP = 0x01, 0x02, 0x04, 0x08   # bits of joypad 1 high byte ($4219)
CLAMP = 160
SCHEDULE = [RIGHT] * 90 + [DOWN] * 80 + [LEFT] * 50 + [UP | RIGHT] * 20   # 240 frames
L, R, A = ba.Label, ba.Rel, ba.Abs


def ld_long(addr):
    """LDA long,X from bank 1: the X register is added at run time."""
    return [0xBF, addr & 0xFF, addr >> 8, 0x01]


def dpad(tag, mask, var, inc):
    """Move a variable by one step if the D-pad bit is held, within 0-CLAMP."""
    skip = tag + "_skip"
    out = [bytes([0xAD, 0x19, 0x42, 0x29, mask]), R(0xF0, skip), bytes([0xAD, var, 0x00])]
    if inc:
        out += [bytes([0xC9, CLAMP]), R(0xB0, skip), bytes([0xEE, var, 0x00])]
    else:
        out += [R(0xF0, skip), bytes([0xCE, var, 0x00])]
    return out + [L(skip)]


def build_code():
    it = [bytes([0x78, 0x18, 0xFB, 0xE2, 0x30])]              # SEI, CLC, XCE, SEP #$30
    it.append(bytes(bd.lda(0x80) + bd.sta(0x2100)))           # forced blank
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2105)))           # BG mode 0
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2101)))           # OBJ 8x8 / 16x16
    it.append(bytes(bd.lda(0x80) + bd.sta(0x2115)))           # VRAM increment after high byte
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2116) + bd.sta(0x2117)))
    it.append(bytes(bd.dma0(0x01, 0x18, ba.VRAM_ADDR, 0x01, 0x4000)))   # tiles
    it.append(bytes(bd.lda(0x80) + bd.sta(0x2121)))
    it.append(bytes(bd.dma0(0x00, 0x22, ba.PAL_ADDR, 0x01, 32)))       # sprite palette
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2121) + bd.sta(0x2122) + bd.sta(0x2122)))  # backdrop black
    it.append(bytes(bd.lda(0x00) + bd.sta(0x2102) + bd.sta(0x2103)))
    it.append(bytes(bd.dma0(0x00, 0x04, TABLE0, 0x01, 544)))           # rest table to OAM
    it.append(bytes(bd.lda(0x10) + bd.sta(0x212C)))           # sprites on
    it.append(bytes(bd.lda(0x01) + bd.sta(0x4200)))           # auto joypad read on
    it.append(bytes(bd.lda(80) + bd.sta(WX) + bd.sta(WY)))    # start at X 80, Y 80
    it.append(bytes(bd.lda(0x00) + bd.sta(CNT) + bd.sta(FRAME)))
    it.append(bytes(bd.lda(0x0F) + bd.sta(0x2100)))           # display on

    it.append(L("frame"))
    it.append(L("wend"))
    it.append(bytes([0xAD, 0x12, 0x42]))
    it.append(R(0x30, "wend"))                                # BMI: wait for vblank to end
    it.append(L("wstart"))
    it.append(bytes([0xAD, 0x12, 0x42]))
    it.append(R(0x10, "wstart"))                              # BPL: wait for vblank to start
    it.append(L("wauto"))
    it.append(bytes([0xAD, 0x12, 0x42, 0x29, 0x01]))
    it.append(R(0xD0, "wauto"))                               # BNE: joypad auto-read still busy
    it += dpad("rt", RIGHT, WX, True) + dpad("lf", LEFT, WX, False)
    it += dpad("dn", DOWN, WY, True) + dpad("up", UP, WY, False)

    it.append(bytes([0xAD, WX, 0x00, 0x38, 0xE9, 80, 0x8D, DX, 0x00]))   # DX = X - 80
    it.append(bytes([0xAD, WY, 0x00, 0x38, 0xE9, 80, 0x8D, DY, 0x00]))   # DY = Y - 80
    it.append(bytes([0xAD, FRAME, 0x00, 0xAA]))                          # X = frame
    it.append(bytes(ld_long(FODD_TAB) + [0x8D, FODD, 0x00]))
    it.append(bytes(ld_long(FHI_TAB) + [0x8D, FHI, 0x00]))

    it.append(bytes([0xA9, 0x00, 0x8D, 0x02, 0x21, 0xA2, 0x00]))        # OAM address 0; X = 0
    it.append(L("oam"))
    for k, (var, opc) in enumerate([(DX, 0x6D), (DY, 0x6D), (FODD, 0x0D), (FHI, 0x0D)]):
        it.append(bytes(ld_long(TABLE0 + k)))                 # byte k of this sprite
        if opc == 0x6D:
            it.append(bytes([0x18]))                          # CLC before ADC
        it.append(bytes([opc, var, 0x00, 0x8D, 0x04, 0x21]))  # op with var, then STA $2104
    it.append(bytes([0xE8, 0xE8, 0xE8, 0xE8]))               # X += 4: next sprite
    it.append(bytes([0xE0, 96]))                             # CPX #96: 24 sprites
    it.append(R(0xD0, "oam"))

    it.append(bytes([0xEE, CNT, 0x00, 0xAD, CNT, 0x00, 0xC9, 7]))   # vblank count, 7 per frame
    it.append(R(0x90, "nofr"))                                       # BCC: not yet 7
    it.append(bytes([0xA9, 0x00, 0x8D, CNT, 0x00]))
    it.append(bytes([0xEE, FRAME, 0x00, 0xAD, FRAME, 0x00, 0x29, 0x03, 0x8D, FRAME, 0x00]))
    it.append(L("nofr"))
    it.append(A(0x4C, "frame"))                               # JMP frame
    return ba.assemble(it)


def fix_checksum(rom):
    rom[0x7FDC:0x7FE0] = b"\xff\xff\x00\x00"
    total = sum(rom) & 0xFFFF
    rom[0x7FDC:0x7FDE] = (total ^ 0xFFFF).to_bytes(2, "little")
    rom[0x7FDE:0x7FE0] = total.to_bytes(2, "little")


def check_tile_bits(table0):
    """Frame f's table must equal table 0 with the frame bits OR-ed into tile and attribute."""
    for f in range(4):
        t = ba.build_table(f)
        for s in range(24):
            assert t[4 * s + 2] == (table0[4 * s + 2] | ((f & 1) << 7)), f"tile bit 7 wrong, frame {f}"
            assert t[4 * s + 3] == (table0[4 * s + 3] | (f >> 1)), f"tile bit 8 wrong, frame {f}"


def expected_blocks(table0, n):
    px, py, cnt, frame = 80, 80, 0, 0
    blocks = []
    for k in range(n):
        hi = SCHEDULE[k]
        if hi & RIGHT and px < CLAMP:
            px += 1
        if hi & LEFT and px != 0:
            px -= 1
        if hi & DOWN and py < CLAMP:
            py += 1
        if hi & UP and py != 0:
            py -= 1
        dx, dy = (px - 80) & 0xFF, (py - 80) & 0xFF
        fodd = 0x80 if frame & 1 else 0
        fhi = 1 if frame >= 2 else 0
        block = []
        for s in range(24):
            x0, y0, t0, a0 = table0[4 * s:4 * s + 4]
            block += [(x0 + dx) & 0xFF, (y0 + dy) & 0xFF, t0 | fodd, a0 | fhi]
        blocks.append(block)
        cnt += 1
        if cnt == 7:
            cnt, frame = 0, (frame + 1) & 3
    return blocks, (px, py)


def check(rom, table0, vram, pal):
    n = len(SCHEDULE)
    cpu = Cpu(rom, joy_hi=lambda k: SCHEDULE[k] if 0 <= k < n else 0)
    cpu.run(lambda c: c.n_oam >= 96 * n)
    d = cpu.dmas
    assert d[0]["dest"] == 0x18 and d[0]["data"] == vram, "tile DMA differs"
    assert d[1]["dest"] == 0x22 and d[1]["data"] == pal, "palette DMA differs"
    assert d[2]["dest"] == 0x04 and d[2]["data"] == table0, "rest table DMA differs"
    got = [v for a, v in cpu.writes if a == 0x2104]
    blocks, end = expected_blocks(table0, n)
    for k, blk in enumerate(blocks):
        assert got[96 * k:96 * (k + 1)] == blk, f"OAM block {k} differs from the model"
    return end


def main():
    meta, tiles, pal = bd.load_assets()
    vram = bd.build_vram(meta, tiles)
    table0 = ba.build_table(0)
    check_tile_bits(table0)
    code, labels = build_code()
    rom = ba.build_rom(code, vram, pal, [table0] * 4)
    rom[FODD_TAB:FODD_TAB + 4] = bytes([0x00, 0x80, 0x00, 0x80])
    rom[FHI_TAB:FHI_TAB + 4] = bytes([0x00, 0x00, 0x01, 0x01])
    rom[0x7FC0:0x7FD5] = b"MP DONNY MOVE".ljust(21)
    fix_checksum(rom)
    ba.check_header(rom)
    end = check(rom, table0, vram, pal)
    out = os.path.join(HERE, "donny_move.sfc")
    with open(out, "wb") as f:
        f.write(rom)
    print(f"wrote {out} ({len(rom)} bytes)")
    print(f"  DMA checks ok; every OAM block for {len(SCHEDULE)} frames matches the model")
    print(f"  D-pad ends at X={end[0]}, Y={end[1]}; sweep frame changes every 7 vblanks")
    print(f"  code {len(code)} bytes, frame loop at ${labels['frame']:04X}")


if __name__ == "__main__":
    main()
