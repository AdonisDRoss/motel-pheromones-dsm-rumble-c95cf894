#!/usr/bin/env python3
"""Build donny_anim.sfc: a 256 KB LoROM that animates Donny's sweep on screen.

Shows one sweep frame at a time, centred, cycling frame 0, 1, 2, 3. Each frame
stays for 7 vertical blanks (about 117 ms at 60 Hz), which matches the game's
7-tick sweep frames. Each frame change is a DMA of that frame's sprite table
into OAM, started at the beginning of a vertical blank.

Reuses the tile, palette and DMA helpers from build_donny.py. The code is
hand-assembled with a small label-aware assembler. The script checks the result
with an interpreter that simulates the DMA transfers and the vertical-blank
timing (register $4212). It does not run the ROM in an emulator.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_donny as bd  # noqa: E402  (same folder)

ROM_SIZE = 256 * 1024
CODE_BASE = 0x8000
HEADER = 0x7FC0
VRAM_ADDR = 0x8000          # bank 1: tile data, 16 KB
PAL_ADDR = 0xC000           # bank 1: 32 bytes of palette
OAM_TABLE = [0xC400 + f * 0x220 for f in range(4)]  # bank 1: four 544-byte sprite tables
HOLD_VBLANKS = 7            # vertical blanks each sweep frame stays on screen
VBLANK_PERIOD, VBLANK_ON = 10, 3  # interpreter model of $4212: 3 reads in vblank out of every 10


# ---- sprite tables ---------------------------------------------------------

def build_table(f):
    """Sprite table for sweep frame f, centred on screen: 24 sprites of 16x16, rest hidden."""
    oam = bytearray(544)
    for n in range(128):
        oam[4 * n:4 * n + 4] = bytes([0, 240, 0, 0])  # Y = 240: off screen
    for sy in range(4):
        for sx in range(6):
            n = sy * 6 + sx
            tile = (f * 8 + 2 * sy) * 16 + 2 * sx
            x = 80 + 16 * sx
            y = 80 + 16 * sy
            oam[4 * n:4 * n + 4] = bytes([x, y, tile & 0xFF, 0x30 | ((tile >> 8) & 1)])
            oam[512 + n // 4] |= 2 << ((n % 4) * 2)  # large size
    return bytes(oam)


# ---- tiny assembler with labels --------------------------------------------

class Label:
    def __init__(self, name):
        self.name = name


class Rel:
    """Two-byte relative branch: opcode, then an offset to a label."""
    def __init__(self, opcode, label):
        self.opcode, self.label = opcode, label


class Abs:
    """Three-byte absolute jump: opcode, then a 16-bit address of a label."""
    def __init__(self, opcode, label):
        self.opcode, self.label = opcode, label


def assemble(items):
    labels, addr = {}, CODE_BASE
    for it in items:
        if isinstance(it, Label):
            labels[it.name] = addr
        elif isinstance(it, Rel):
            addr += 2
        elif isinstance(it, Abs):
            addr += 3
        else:
            addr += len(it)
    out, addr = bytearray(), CODE_BASE
    for it in items:
        if isinstance(it, Label):
            continue
        if isinstance(it, Rel):
            rel = labels[it.label] - (addr + 2)
            assert -128 <= rel <= 127, f"branch to {it.label} out of range"
            out += bytes([it.opcode, rel & 0xFF])
            addr += 2
        elif isinstance(it, Abs):
            target = labels[it.label]
            out += bytes([it.opcode, target & 0xFF, target >> 8])
            addr += 3
        else:
            out += it
            addr += len(it)
    return bytes(out), labels


def read_4212():
    """The LDA $4212 instruction: vertical blank flag in bit 7."""
    return bytes([0xAD, 0x12, 0x42])


def build_code():
    items = []
    # Setup, with the screen in forced blank.
    items.append(bytes([0x78, 0x18, 0xFB, 0xE2, 0x30]))   # SEI, CLC, XCE, SEP #$30 (8-bit A and index)
    items.append(bytes(bd.lda(0x80) + bd.sta(0x2100)))    # forced blank on
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2105)))    # BG mode 0
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2101)))    # OBSEL: 8x8 small, 16x16 large
    items.append(bytes(bd.lda(0x80) + bd.sta(0x2115)))    # VRAM: increment after high byte
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2116) + bd.sta(0x2117)))
    items.append(bytes(bd.dma0(0x01, 0x18, VRAM_ADDR, 0x01, 0x4000)))   # tiles -> VRAM
    items.append(bytes(bd.lda(0x80) + bd.sta(0x2121)))    # CGRAM 128: sprite palette 0
    items.append(bytes(bd.dma0(0x00, 0x22, PAL_ADDR, 0x01, 32)))        # palette -> CGRAM
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2121)))    # CGRAM 0: backdrop
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2122) + bd.sta(0x2122)))  # black
    items.append(bytes(bd.lda(0x00) + bd.sta(0x2102) + bd.sta(0x2103)))  # OAM address 0
    items.append(bytes(bd.dma0(0x00, 0x04, OAM_TABLE[0], 0x01, 544)))   # first sprite table
    items.append(bytes(bd.lda(0x10) + bd.sta(0x212C)))    # TM: sprites on
    items.append(bytes(bd.lda(0x0F) + bd.sta(0x2100)))    # brightness 15, display on

    # Animation: for each frame, start at a vertical blank, load its table, then hold.
    for f in range(4):
        items.append(Label(f"start{f}"))
        items.append(read_4212())                          # wait until vblank starts
        items.append(Rel(0x10, f"start{f}"))               # BPL
        items.append(bytes(bd.lda(0x00) + bd.sta(0x2102) + bd.sta(0x2103)))
        items.append(bytes(bd.dma0(0x00, 0x04, OAM_TABLE[f], 0x01, 544)))
        items.append(bytes([0xA2, HOLD_VBLANKS]))          # LDX #HOLD_VBLANKS
        items.append(Label(f"hold{f}"))
        items.append(read_4212())                          # wait until vblank ends
        items.append(Rel(0x30, f"hold{f}"))                # BMI
        items.append(Label(f"next{f}"))
        items.append(read_4212())                          # wait until the next vblank starts
        items.append(Rel(0x10, f"next{f}"))                # BPL
        items.append(bytes([0xCA]))                        # DEX
        items.append(Rel(0xD0, f"hold{f}"))                # BNE
    items.append(Abs(0x4C, "start0"))                      # JMP: repeat forever
    return assemble(items)


# ---- ROM -------------------------------------------------------------------

def build_rom(code, vram, pal, tables):
    rom = bytearray(b"\xff" * ROM_SIZE)
    rom[0:len(code)] = code
    rom[VRAM_ADDR:VRAM_ADDR + len(vram)] = vram
    rom[PAL_ADDR:PAL_ADDR + len(pal)] = pal
    for f, t in enumerate(tables):
        rom[OAM_TABLE[f]:OAM_TABLE[f] + 544] = t

    rom[HEADER:HEADER + 21] = b"MP DONNY ANIM".ljust(21)
    rom[HEADER + 0x15] = 0x20
    rom[HEADER + 0x16] = 0x00
    rom[HEADER + 0x17] = 0x08
    rom[HEADER + 0x18] = 0x00
    rom[HEADER + 0x19] = 0x01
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


# ---- interpreter -----------------------------------------------------------

def run(rom, stop_after_dmas):
    """Run the code. $4212 follows a fixed model: vblank for VBLANK_ON reads out of every VBLANK_PERIOD."""
    def rd(addr):
        assert 0x8000 <= addr <= 0xFFFF, f"code read outside bank 0: {addr:#06x}"
        return rom[addr - CODE_BASE]

    st = {"reads": 0, "last": 0, "edges": 0}

    def read_vblank():
        st["reads"] += 1
        bit = 0x80 if st["reads"] % VBLANK_PERIOD < VBLANK_ON else 0
        if bit and not st["last"]:
            st["edges"] += 1
        st["last"] = bit
        return bit

    pc = int.from_bytes(rom[0x7FFC:0x7FFE], "little")
    a = x = 0
    n = z = False
    carry = False
    emu = True
    m8 = x8 = True
    regs, writes, dmas = {}, [], []
    for _ in range(400000):
        op = rd(pc)
        if op == 0x78:                                        # SEI
            pc += 1
        elif op == 0x18:                                      # CLC
            carry = False
            pc += 1
        elif op == 0xFB:                                      # XCE
            carry, emu = emu, carry
            pc += 1
        elif op == 0xE2:                                      # SEP
            mask = rd(pc + 1)
            if mask & 0x20:
                m8 = True
            if mask & 0x10:
                x8 = True
            pc += 2
        elif op == 0xA9:                                      # LDA #imm
            a = rd(pc + 1)
            n, z = bool(a & 0x80), a == 0
            pc += 2
        elif op == 0x8D:                                      # STA abs
            addr = rd(pc + 1) | (rd(pc + 2) << 8)
            pc += 3
            regs[addr] = a
            writes.append((addr, a))
            if addr == 0x420B and a & 1:
                mode = regs.get(0x4300, 0) & 7
                dest = regs.get(0x4301, 0)
                src = regs.get(0x4302, 0) | (regs.get(0x4303, 0) << 8)
                bank = regs.get(0x4304, 0)
                size = regs.get(0x4305, 0) | (regs.get(0x4306, 0) << 8)
                off = bd.file_offset(bank, src)
                dmas.append({"dest": dest, "mode": mode, "src": (bank, src), "size": size,
                             "data": bytes(rom[off:off + size]),
                             "edges": st["edges"], "vblank": st["last"]})
                if len(dmas) >= stop_after_dmas:
                    return writes, dmas, regs
        elif op == 0xAD:                                      # LDA abs (only $4212 is read)
            addr = rd(pc + 1) | (rd(pc + 2) << 8)
            assert addr == 0x4212, f"unexpected read of {addr:#06x}"
            a = read_vblank()
            n, z = bool(a & 0x80), a == 0
            pc += 3
        elif op == 0xA2:                                      # LDX #imm
            x = rd(pc + 1)
            n, z = bool(x & 0x80), x == 0
            pc += 2
        elif op == 0xCA:                                      # DEX
            x = (x - 1) & 0xFF
            n, z = bool(x & 0x80), x == 0
            pc += 1
        elif op == 0x10:                                      # BPL
            off = rd(pc + 1)
            pc = pc + 2 + (off - 256 if off > 127 else off) if not n else pc + 2
        elif op == 0x30:                                      # BMI
            off = rd(pc + 1)
            pc = pc + 2 + (off - 256 if off > 127 else off) if n else pc + 2
        elif op == 0xD0:                                      # BNE
            off = rd(pc + 1)
            pc = pc + 2 + (off - 256 if off > 127 else off) if not z else pc + 2
        elif op == 0x4C:                                      # JMP abs
            pc = rd(pc + 1) | (rd(pc + 2) << 8)
        else:
            raise ValueError(f"unknown opcode {op:#04x} at {pc:#06x}")
    raise RuntimeError("did not reach the expected number of DMA transfers")


def main():
    meta, tiles, pal = bd.load_assets()
    vram = bd.build_vram(meta, tiles)
    tables = [build_table(f) for f in range(4)]
    code, labels = build_code()
    rom = build_rom(code, vram, pal, tables)
    check_header(rom)

    # Setup does three DMA transfers (tiles, palette, table 0); then the animation runs.
    n_setup = 3
    n_loop = 8
    writes, dmas, regs = run(rom, stop_after_dmas=n_setup + n_loop)
    assert len(dmas) == n_setup + n_loop

    setup, loop = dmas[:n_setup], dmas[n_setup:]
    assert (setup[0]["dest"], setup[0]["src"], setup[0]["size"]) == (0x18, (1, VRAM_ADDR), 0x4000)
    assert setup[0]["data"] == vram, "VRAM data differs"
    assert (setup[1]["dest"], setup[1]["src"], setup[1]["size"]) == (0x22, (1, PAL_ADDR), 32)
    assert setup[1]["data"] == pal, "palette data differs"
    assert setup[2]["data"] == tables[0], "setup sprite table differs"

    order = [0, 1, 2, 3, 0, 1, 2, 3]
    for d, f in zip(loop, order):
        assert d["src"] == (1, OAM_TABLE[f]), f"expected table {f} at {OAM_TABLE[f]:#06x}, got {d['src']}"
        assert d["size"] == 544 and d["dest"] == 0x04 and d["mode"] == 0
        assert d["data"] == tables[f], f"sprite table {f} differs"
        assert d["vblank"] == 0x80, "table loaded outside vblank"

    gaps = [loop[i + 1]["edges"] - loop[i]["edges"] for i in range(len(loop) - 1)]
    assert all(g == HOLD_VBLANKS for g in gaps), f"frame holds are {gaps}, expected {HOLD_VBLANKS}"

    assert regs[0x2100] == 0x0F and regs[0x212C] == 0x10 and regs[0x2101] == 0x00

    out = os.path.join(HERE, "donny_anim.sfc")
    with open(out, "wb") as f:
        f.write(rom)
    print(f"wrote {out} ({len(rom)} bytes)")
    print("  DMA checks ok: tiles, palette, four sprite tables in order, each loaded in vblank")
    print(f"  each frame holds {HOLD_VBLANKS} vblanks ({HOLD_VBLANKS / 60 * 1000:.0f} ms at 60 Hz)")
    print(f"  code {len(code)} bytes, loop starts at ${labels['start0']:04X}")


if __name__ == "__main__":
    main()
