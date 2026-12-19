#!/usr/bin/env python3
"""Build donny_test.sfc: a 256 KB LoROM that shows Donny's four sweep frames on screen.

Input: snes/assets/donny/donny_sweep_h64.* (64 px tall, 11x8 tiles per frame).

Layout on screen: the four frames in a 2x2 grid, drawn with 16x16 sprites
(96 sprites in total, 6x4 per frame). The sprite size is set by OBSEL plus the
large-size bit in the OAM high table.

VRAM layout: tile (tx, ty) of frame f goes to tile index (f*8 + ty)*16 + tx, so a
16x16 sprite can use the usual T, T+1, T+16, T+17 addressing.

Data sits in bank 1 ($01:8000 and up). The code runs from bank 0 and copies it
with DMA channel 0. The code is hand-assembled. This script checks it with a small
interpreter that also simulates the DMA transfers. It does not run the ROM in an
emulator; none is installed here.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "assets", "donny")
ROM_SIZE = 256 * 1024
CODE_BASE = 0x8000   # bank 0 code
HEADER = 0x7FC0     # LoROM header in bank 0
VRAM_ADDR = 0x8000   # bank 1: tile data, 16 KB
PAL_ADDR = 0xC000    # bank 1: 32 bytes of palette
OAM_ADDR = 0xC100    # bank 1: 544 bytes of OAM


# ---- data ------------------------------------------------------------------

def load_assets():
    with open(os.path.join(ASSETS, "donny_sweep_h64.json")) as f:
        meta = json.load(f)
    with open(os.path.join(ASSETS, "donny_sweep_h64.4bpp"), "rb") as f:
        tiles = f.read()
    with open(os.path.join(ASSETS, "donny_sweep_h64.pal"), "rb") as f:
        pal = f.read()
    assert len(pal) == 32
    return meta, tiles, pal


def build_vram(meta, tiles):
    frames = meta["frames"]
    tw, th = meta["tile_grid"]
    assert frames == 4 and tw <= 16 and th == 8, "layout assumes 4 frames, 8 tile rows"
    vram = bytearray(16 * 1024)  # 512 tiles x 32 bytes
    per_frame = tw * th
    for f in range(frames):
        for ty in range(th):
            for tx in range(tw):
                src = (f * per_frame + ty * tw + tx) * 32
                dst = ((f * 8 + ty) * 16 + tx) * 32
                vram[dst:dst + 32] = tiles[src:src + 32]
    return bytes(vram)


def build_oam():
    oam = bytearray(544)  # 128 x 4 bytes, then 32 bytes of high table
    for n in range(128):  # hidden by default: Y = 240
        oam[4 * n:4 * n + 4] = bytes([0, 240, 0, 0])
    n = 0
    for f in range(4):
        for sy in range(4):
            for sx in range(6):
                tile = (f * 8 + 2 * sy) * 16 + 2 * sx
                x = 40 + (f % 2) * 96 + 16 * sx
                y = 60 + (f // 2) * 64 + 16 * sy
                attr = 0x30 | ((tile >> 8) & 1)  # priority 3; tile bit 8 is attr bit 0
                oam[4 * n:4 * n + 4] = bytes([x, y, tile & 0xFF, attr])
                oam[512 + n // 4] |= 2 << ((n % 4) * 2)  # large size, X bit 8 = 0
                n += 1
    assert n == 96
    return bytes(oam)


# ---- code ------------------------------------------------------------------

def lda(v):
    return [0xA9, v & 0xFF]


def sta(addr):
    return [0x8D, addr & 0xFF, (addr >> 8) & 0xFF]


def dma0(ctl, dest, src, bank, size):
    """Program DMA channel 0 and start it: ctl = transfer mode, dest = B-bus register."""
    seq = []
    for reg, val in [(0x4300, ctl), (0x4301, dest), (0x4302, src & 0xFF), (0x4303, src >> 8),
                     (0x4304, bank), (0x4305, size & 0xFF), (0x4306, size >> 8), (0x420B, 1)]:
        seq += lda(val) + sta(reg)
    return seq


def build_code():
    code = [0x78, 0x18, 0xFB, 0xE2, 0x20]         # SEI, CLC, XCE, SEP #$20
    code += lda(0x80) + sta(0x2100)               # forced blank on
    code += lda(0x00) + sta(0x2105)               # BG mode 0
    code += lda(0x00) + sta(0x2101)               # OBSEL: small 8x8, large 16x16, name base 0
    code += lda(0x80) + sta(0x2115)               # VRAM: increment after high byte
    code += lda(0x00) + sta(0x2116) + sta(0x2117) # VRAM address 0
    code += dma0(0x01, 0x18, VRAM_ADDR, 0x01, 0x4000)   # tiles -> VRAM ($2118/$2119)
    code += lda(0x80) + sta(0x2121)               # CGRAM address 128 (sprite palette 0)
    code += dma0(0x00, 0x22, PAL_ADDR, 0x01, 32)  # palette -> CGRAM ($2122)
    code += lda(0x00) + sta(0x2121)               # CGRAM address 0
    code += lda(0x00) + sta(0x2122) + sta(0x2122) # backdrop: black
    code += lda(0x00) + sta(0x2102) + sta(0x2103) # OAM address 0
    code += dma0(0x00, 0x04, OAM_ADDR, 0x01, 544) # sprite table -> OAM ($2104)
    code += lda(0x10) + sta(0x212C)               # TM: sprites on the main screen
    code += lda(0x0F) + sta(0x2100)               # brightness 15, display on
    halt = CODE_BASE + len(code)
    code += [0x80, 0xFE]                          # BRA to itself
    return bytes(code), halt


# ---- ROM -------------------------------------------------------------------

def build_rom(code, vram, pal, oam):
    rom = bytearray(b"\xff" * ROM_SIZE)
    rom[0:len(code)] = code
    rom[VRAM_ADDR:VRAM_ADDR + len(vram)] = vram   # bank 1 offset $8000 = file offset $8000
    rom[PAL_ADDR:PAL_ADDR + len(pal)] = pal
    rom[OAM_ADDR:OAM_ADDR + len(oam)] = oam

    rom[HEADER:HEADER + 21] = b"MP DONNY TEST".ljust(21)
    rom[HEADER + 0x15] = 0x20  # LoROM, slow
    rom[HEADER + 0x16] = 0x00  # ROM only
    rom[HEADER + 0x17] = 0x08  # 2^8 KB = 256 KB
    rom[HEADER + 0x18] = 0x00  # no SRAM
    rom[HEADER + 0x19] = 0x01  # North America
    rom[HEADER + 0x1C:HEADER + 0x1E] = (0xFFFF).to_bytes(2, "little")
    rom[HEADER + 0x1E:HEADER + 0x20] = (0x0000).to_bytes(2, "little")
    total = sum(rom) & 0xFFFF
    rom[HEADER + 0x1C:HEADER + 0x1E] = (total ^ 0xFFFF).to_bytes(2, "little")
    rom[HEADER + 0x1E:HEADER + 0x20] = total.to_bytes(2, "little")
    for off in (0x7FE4, 0x7FE6, 0x7FE8, 0x7FEA, 0x7FEE, 0x7FF4, 0x7FF8, 0x7FFA, 0x7FFE, 0x7FFC):
        rom[off:off + 2] = CODE_BASE.to_bytes(2, "little")
    return rom


def check_header(rom):
    comp = int.from_bytes(rom[HEADER + 0x1C:HEADER + 0x1E], "little")
    chk = int.from_bytes(rom[HEADER + 0x1E:HEADER + 0x20], "little")
    assert comp ^ chk == 0xFFFF, "complement and checksum disagree"
    assert rom[HEADER + 0x17] == 0x08
    assert int.from_bytes(rom[0x7FFC:0x7FFE], "little") == CODE_BASE


# ---- interpreter (only the instructions used above, plus DMA on $420B) ------

def file_offset(bank, addr):
    return bank * 0x8000 + (addr - 0x8000)  # LoROM, addr >= $8000


def run(rom):
    def rd(addr):
        assert 0x8000 <= addr <= 0xFFFF, f"code read outside bank 0: {addr:#06x}"
        return rom[addr - CODE_BASE]

    pc = int.from_bytes(rom[0x7FFC:0x7FFE], "little")
    a = 0
    regs = {}
    writes = []
    dmas = []
    emu = True
    carry = False
    for _ in range(5000):
        op = rd(pc)
        if op == 0x78:
            pc += 1
        elif op == 0x18:
            carry = False
            pc += 1
        elif op == 0xFB:
            carry, emu = emu, carry
            pc += 1
        elif op == 0xE2:
            pc += 2
        elif op == 0xA9:
            a = rd(pc + 1)
            pc += 2
        elif op == 0x8D:
            addr = rd(pc + 1) | (rd(pc + 2) << 8)
            pc += 3
            regs[addr] = a
            writes.append((addr, a))
            if addr == 0x420B and a & 1:
                ctl = regs.get(0x4300, 0)
                mode = ctl & 7
                dest = regs.get(0x4301, 0)
                src = regs.get(0x4302, 0) | (regs.get(0x4303, 0) << 8)
                bank = regs.get(0x4304, 0)
                size = regs.get(0x4305, 0) | (regs.get(0x4306, 0) << 8)
                off = file_offset(bank, src)
                dmas.append({
                    "dest": dest, "mode": mode, "src": (bank, src), "size": size,
                    "data": bytes(rom[off:off + size]),
                    "snap": {k: regs.get(k) for k in (0x2102, 0x2115, 0x2116, 0x2117, 0x2121)},
                })
        elif op == 0x80:
            off = rd(pc + 1)
            off = off - 256 if off > 127 else off
            target = pc + 2 + off
            if target == pc:
                return writes, dmas, regs, pc
            pc = target
        else:
            raise ValueError(f"unknown opcode {op:#04x} at {pc:#06x}")
    raise RuntimeError("code did not halt")


def main():
    meta, tiles, pal = load_assets()
    vram = build_vram(meta, tiles)
    oam = build_oam()
    code, halt_expected = build_code()
    rom = build_rom(code, vram, pal, oam)
    check_header(rom)

    writes, dmas, regs, halt = run(rom)
    assert halt == halt_expected, f"halt at {halt:#06x}, expected {halt_expected:#06x}"
    assert len(dmas) == 3, f"expected 3 DMA transfers, got {len(dmas)}"

    d1, d2, d3 = dmas
    assert (d1["dest"], d1["mode"], d1["src"], d1["size"]) == (0x18, 1, (1, VRAM_ADDR), 0x4000)
    assert d1["data"] == vram, "VRAM data differs"
    assert d1["snap"][0x2115] == 0x80 and d1["snap"][0x2116] == 0 and d1["snap"][0x2117] == 0
    assert (d2["dest"], d2["mode"], d2["src"], d2["size"]) == (0x22, 0, (1, PAL_ADDR), 32)
    assert d2["data"] == pal, "palette data differs"
    assert d2["snap"][0x2121] == 0x80, "CGRAM address not 128 for the sprite palette"
    assert (d3["dest"], d3["mode"], d3["src"], d3["size"]) == (0x04, 0, (1, OAM_ADDR), 544)
    assert d3["data"] == oam, "OAM data differs"
    assert d3["snap"][0x2102] == 0, "OAM address not 0"

    assert regs[0x2100] == 0x0F and regs[0x212C] == 0x10 and regs[0x2101] == 0x00
    out = os.path.join(HERE, "donny_test.sfc")
    with open(out, "wb") as f:
        f.write(rom)
    print(f"wrote {out} ({len(rom)} bytes)")
    print(f"  VRAM {len(vram)} bytes, palette {len(pal)} bytes, OAM {len(oam)} bytes: DMA data checked")
    print(f"  96 sprites: 4 frames, 6x4 each, 16x16, frames in a 2x2 grid")
    print(f"  halts at ${halt:04X} in native mode")


if __name__ == "__main__":
    main()
