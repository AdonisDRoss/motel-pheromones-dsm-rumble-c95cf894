#!/usr/bin/env python3
"""Build bringup.sfc (32 KB) and bringup_256k.sfc (256 KB): LoROM ROMs that turn the screen green.

The machine code is hand-assembled below, so no SNES assembler is needed.
Running this script writes bringup.sfc next to itself and then checks it:

  1. The header: checksum complement and checksum agree, and the reset
     vector points at the code.
  2. A small 65816 interpreter that knows only the instructions used here
     runs the code and records every write to the PPU registers. The
     writes must match the expected list, and the code must halt on its
     final branch in native mode with an 8-bit accumulator.

This checks the encoding and the header. It does not boot the ROM in a
real emulator; this environment has none.
"""
import os

ROM_VARIANTS = [
    (32 * 1024, "bringup.sfc"),
    (256 * 1024, "bringup_256k.sfc"),  # many real cartridges are this size or larger
]
CODE_BASE = 0x8000  # LoROM bank 0: $8000-$FFFF maps to file offsets 0x0000-0x7FFF
HEADER = 0x7FC0    # LoROM header at $FFC0

CODE = bytes([
    0x78,               # SEI              interrupts off
    0x18,               # CLC
    0xFB,               # XCE              switch to native mode
    0xE2, 0x20,         # SEP #$20         8-bit accumulator
    0xA9, 0x80,         # LDA #$80
    0x8D, 0x00, 0x21,   # STA $2100        INIDISP: forced blank on
    0xA9, 0x00,         # LDA #$00
    0x8D, 0x21, 0x21,   # STA $2121        CGADD: palette entry 0
    0xA9, 0xE0,         # LDA #$E0         colour low byte
    0x8D, 0x22, 0x21,   # STA $2122        CGDATA
    0xA9, 0x03,         # LDA #$03         colour high byte: green ($03E0)
    0x8D, 0x22, 0x21,   # STA $2122        CGDATA
    0xA9, 0x0F,         # LDA #$0F
    0x8D, 0x00, 0x21,   # STA $2100        INIDISP: brightness 15, display on
    0x80, 0xFE,         # BRA -2           loop on this branch forever
])

EXPECTED_WRITES = [
    (0x2100, 0x80),
    (0x2121, 0x00),
    (0x2122, 0xE0),
    (0x2122, 0x03),
    (0x2100, 0x0F),
]


def build(size):
    rom = bytearray(b"\xff" * size)
    rom[0:len(CODE)] = CODE

    # Header
    rom[HEADER:HEADER + 21] = b"MP BRINGUP TEST".ljust(21)
    rom[HEADER + 0x15] = 0x20  # map mode: LoROM, slow
    rom[HEADER + 0x16] = 0x00  # cartridge type: ROM only
    rom[HEADER + 0x17] = (size // 1024).bit_length() - 1  # ROM size: 2^n KB
    rom[HEADER + 0x18] = 0x00  # SRAM size: none
    rom[HEADER + 0x19] = 0x01  # destination: North America
    rom[HEADER + 0x1A] = 0x00  # developer ID
    rom[HEADER + 0x1B] = 0x00  # version

    # Checksum: sum every byte with the placeholder values in place, then write
    # the sum and its complement.
    rom[HEADER + 0x1C:HEADER + 0x1E] = (0xFFFF).to_bytes(2, "little")  # complement placeholder
    rom[HEADER + 0x1E:HEADER + 0x20] = (0x0000).to_bytes(2, "little")  # checksum placeholder
    total = sum(rom) & 0xFFFF
    rom[HEADER + 0x1C:HEADER + 0x1E] = (total ^ 0xFFFF).to_bytes(2, "little")
    rom[HEADER + 0x1E:HEADER + 0x20] = total.to_bytes(2, "little")

    # Vectors: every native and emulation vector points at the code. Only RESET is used.
    for off in (0x7FE4, 0x7FE6, 0x7FE8, 0x7FEA, 0x7FEE,   # native COP, BRK, ABORT, NMI, IRQ
                0x7FF4, 0x7FF8, 0x7FFA, 0x7FFE):           # emulation COP, ABORT, NMI, IRQ/BRK
        rom[off:off + 2] = CODE_BASE.to_bytes(2, "little")
    rom[0x7FFC:0x7FFE] = CODE_BASE.to_bytes(2, "little")  # RESET
    return rom


def check_header(rom):
    comp = int.from_bytes(rom[HEADER + 0x1C:HEADER + 0x1E], "little")
    chk = int.from_bytes(rom[HEADER + 0x1E:HEADER + 0x20], "little")
    assert comp ^ chk == 0xFFFF, "complement and checksum disagree"
    assert rom[HEADER + 0x17] == (len(rom) // 1024).bit_length() - 1, "ROM size byte wrong"
    reset = int.from_bytes(rom[0x7FFC:0x7FFE], "little")
    assert reset == CODE_BASE, f"reset vector is {reset:#06x}, expected {CODE_BASE:#06x}"
    assert rom[0] == 0x78, "first instruction is not SEI"


def run(rom):
    """Interpret the few instructions used here. Returns (PPU writes, halt address, mode)."""
    def rd(addr):
        assert 0x8000 <= addr <= 0xFFFF, f"read outside code bank: {addr:#06x}"
        return rom[addr - CODE_BASE]

    pc = int.from_bytes(rom[0x7FFC:0x7FFE], "little")
    a = 0
    m8 = True          # accumulator 8-bit
    carry = False
    emu = True         # emulation mode after reset
    writes = []
    for _ in range(64):
        op = rd(pc)
        if op == 0x78:                       # SEI
            pc += 1
        elif op == 0x18:                     # CLC
            carry = False
            pc += 1
        elif op == 0xFB:                     # XCE
            carry, emu = emu, carry
            if emu:
                m8 = True
            pc += 1
        elif op == 0xE2:                     # SEP
            if rd(pc + 1) & 0x20:
                m8 = True
            pc += 2
        elif op == 0xC2:                     # REP
            if rd(pc + 1) & 0x20:
                m8 = False
            pc += 2
        elif op == 0xA9:                     # LDA #imm
            if m8:
                a = rd(pc + 1)
                pc += 2
            else:
                a = rd(pc + 1) | (rd(pc + 2) << 8)
                pc += 3
        elif op == 0x8D:                     # STA abs
            addr = rd(pc + 1) | (rd(pc + 2) << 8)
            pc += 3
            if m8:
                writes.append((addr, a & 0xFF))
            else:
                writes.append((addr, a & 0xFF))
                writes.append((addr + 1, a >> 8))
        elif op == 0x80:                     # BRA rel8
            off = rd(pc + 1)
            off = off - 256 if off > 127 else off
            target = pc + 2 + off
            if target == pc:
                return writes, pc, ("native" if not emu else "emulation"), m8
            pc = target
        else:
            raise ValueError(f"unknown opcode {op:#04x} at {pc:#06x}")
    raise RuntimeError("code did not halt")


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    for size, name in ROM_VARIANTS:
        rom = build(size)
        check_header(rom)
        writes, halt, mode, m8 = run(rom)
        assert writes == EXPECTED_WRITES, f"PPU writes differ: {writes}"
        assert halt == CODE_BASE + len(CODE) - 2, f"halt at {halt:#06x}"
        assert mode == "native" and m8, f"ended in {mode}, 8-bit A = {m8}"
        out = os.path.join(here, name)
        with open(out, "wb") as f:
            f.write(rom)
        print(f"wrote {out} ({len(rom)} bytes): header, reset vector and PPU writes ok")
    print("PPU writes:")
    for addr, val in EXPECTED_WRITES:
        print(f"  ${addr:04X} <- ${val:02X}")
    print(f"each halts at ${CODE_BASE + len(CODE) - 2:04X} in native mode with 8-bit A")


if __name__ == "__main__":
    main()
