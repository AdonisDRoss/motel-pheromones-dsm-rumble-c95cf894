"""Small 65816 interpreter for checking the hand-assembled test ROMs.

It runs only the instructions those ROMs use, with 8-bit accumulator and index
registers (SEP #$30 at reset). Joypad input ($4219) and the vertical-blank flag
($4212) follow fixed patterns, not hardware timing. DMA on $420B is simulated for
channel 0. Stores to $2100-$21FF and $4200-$43FF are recorded in order.
"""

# opcode -> instruction size in bytes
SIZE = {
    0x78: 1, 0x18: 1, 0x38: 1, 0xFB: 1, 0xAA: 1, 0xE8: 1,        # SEI CLC SEC XCE TAX INX
    0xE2: 2, 0xA9: 2, 0xA2: 2, 0xC9: 2, 0xE0: 2, 0xE9: 2, 0x29: 2, 0x69: 2,  # SEP LDA# LDX# CMP# CPX# SBC# AND# ADC#
    0x10: 2, 0x30: 2, 0xD0: 2, 0xF0: 2, 0xB0: 2, 0x90: 2,        # BPL BMI BNE BEQ BCS BCC
    0xAD: 3, 0x8D: 3, 0x6D: 3, 0x0D: 3, 0xEE: 3, 0xCE: 3, 0x4C: 3, 0xCD: 3,  # LDA STA ADC ORA INC DEC JMP CMP abs
    0xBF: 4,                                                        # LDA long,X
}

BRANCH = {
    0x10: lambda c: not c.n,
    0x30: lambda c: c.n,
    0xD0: lambda c: not c.z,
    0xF0: lambda c: c.z,
    0x90: lambda c: not c.c,
    0xB0: lambda c: c.c,
}


class Cpu:
    def __init__(self, rom, joy_hi, vb_period=10, vb_on=3):
        self.rom = rom
        self.joy_hi = joy_hi            # frame index -> high byte of joypad 1 ($4219)
        self.vb_period, self.vb_on = vb_period, vb_on
        self.ram = bytearray(0x2000)    # bank 0, $0000-$1FFF (WRAM mirror)
        self.regs = {}                  # last value written to $4300-$43FF
        self.pc = int.from_bytes(rom[0x7FFC:0x7FFE], "little")
        self.a = self.x = 0
        self.n = self.z = self.c = False
        # Start inside a vblank so the program's first wait for vblank end does not count
        # as a new one: edges then counts frames from 1, and frame k reads joypad entry k.
        self.reads = self.edges = 0
        self.last_vb = 0x80
        self.vram_lo = self.vram_hi = 0
        self.writes = []                # (address, value) for $2100-$21FF and $4200-$43FF
        self.n_oam = 0                  # number of stores to $2104
        self.dmas = []
        self.steps = 0

    # ---- memory ----------------------------------------------------------

    def _rom(self, bank, addr):
        if addr < 0x8000:
            raise ValueError(f"read outside the LoROM window: bank {bank:02x} addr {addr:04x}")
        return self.rom[bank * 0x8000 + (addr - 0x8000)]

    def load(self, bank, addr):
        if bank == 0 and addr < 0x2000:
            return self.ram[addr]
        if bank == 0 and addr == 0x4212:
            self.reads += 1
            bit = 0x80 if self.reads % self.vb_period < self.vb_on else 0
            if bit and not self.last_vb:
                self.edges += 1         # a new vertical blank has started
            self.last_vb = bit
            return bit                  # auto-joypad busy flag (bit 0) is always clear
        if bank == 0 and addr == 0x4219:
            return self.joy_hi(self.edges - 1)
        if bank == 0 and addr == 0x4218:
            return 0
        return self._rom(bank, addr)

    def store(self, bank, addr, val):
        if bank != 0:
            raise ValueError("store outside bank 0")
        if addr < 0x2000:
            self.ram[addr] = val
            return
        if 0x2100 <= addr <= 0x21FF or 0x4200 <= addr <= 0x43FF:
            self.writes.append((addr, val))
            if addr == 0x2116:
                self.vram_lo = val
            if addr == 0x2117:
                self.vram_hi = val
            if addr == 0x2104:
                self.n_oam += 1
            if 0x4300 <= addr <= 0x43FF:
                self.regs[addr] = val
            if addr == 0x420B and val & 1:
                self._dma()
            return
        raise ValueError(f"store to unmodelled address {addr:04x}")

    def _dma(self):
        r = self.regs
        dest = r.get(0x4301, 0)
        src = r.get(0x4302, 0) | (r.get(0x4303, 0) << 8)
        sbank = r.get(0x4304, 0)
        size = r.get(0x4305, 0) | (r.get(0x4306, 0) << 8)
        start = sbank * 0x8000 + (src - 0x8000)
        vram = self.vram_lo | (self.vram_hi << 8)   # VRAM word address, used by $2118 DMA
        self.dmas.append({"dest": dest, "src": (sbank, src), "size": size, "vram": vram,
                          "data": bytes(self.rom[start:start + size])})

    # ---- execution -------------------------------------------------------

    def nz(self, v):
        v &= 0xFF
        self.n = bool(v & 0x80)
        self.z = v == 0
        return v

    def _rel(self, pc, off):
        return pc + 2 + (off - 256 if off > 127 else off)

    def step(self):
        self.steps += 1
        pc = self.pc
        op = self._rom(0, pc)
        size = SIZE[op]
        imm = self._rom(0, pc + 1) if size >= 2 else 0
        ab = (imm | (self._rom(0, pc + 2) << 8)) if size >= 3 else 0
        nxt = pc + size

        if op in (0x78, 0xFB, 0xE2):      # SEI, XCE, SEP: 8-bit mode is assumed throughout
            pass
        elif op == 0x18:                  # CLC
            self.c = False
        elif op == 0x38:                  # SEC
            self.c = True
        elif op == 0xA9:                  # LDA #
            self.a = self.nz(imm)
        elif op == 0xA2:                  # LDX #
            self.x = self.nz(imm)
        elif op == 0xAD:                  # LDA abs
            self.a = self.nz(self.load(0, ab))
        elif op == 0xBF:                  # LDA long,X
            bank = self._rom(0, pc + 3)
            self.a = self.nz(self.load(bank, (ab + self.x) & 0xFFFF))
        elif op == 0x8D:                  # STA abs
            self.store(0, ab, self.a)
        elif op == 0x69:                  # ADC #
            t = self.a + imm + (1 if self.c else 0)
            self.c = t > 0xFF
            self.a = self.nz(t)
        elif op == 0x6D:                  # ADC abs
            t = self.a + self.load(0, ab) + (1 if self.c else 0)
            self.c = t > 0xFF
            self.a = self.nz(t)
        elif op == 0x0D:                  # ORA abs
            self.a = self.nz(self.a | self.load(0, ab))
        elif op == 0x29:                  # AND #
            self.a = self.nz(self.a & imm)
        elif op == 0xE9:                  # SBC #
            t = self.a - imm - (0 if self.c else 1)
            self.c = t >= 0
            self.a = self.nz(t)
        elif op == 0xC9:                  # CMP #
            self.c = self.a >= imm
            self.nz(self.a - imm)
        elif op == 0xE0:                  # CPX #
            self.c = self.x >= imm
            self.nz(self.x - imm)
        elif op == 0xCD:                  # CMP abs
            v = self.load(0, ab)
            self.c = self.a >= v
            self.nz(self.a - v)
        elif op == 0xEE:                  # INC abs
            self.store(0, ab, self.nz(self.load(0, ab) + 1))
        elif op == 0xCE:                  # DEC abs
            self.store(0, ab, self.nz(self.load(0, ab) - 1))
        elif op == 0xE8:                  # INX
            self.x = self.nz(self.x + 1)
        elif op == 0xAA:                  # TAX
            self.x = self.nz(self.a)
        elif op == 0x4C:                  # JMP abs
            nxt = ab
        elif op in BRANCH:
            if BRANCH[op](self):
                nxt = self._rel(pc, imm)
        else:
            raise ValueError(f"unknown opcode {op:#04x} at {pc:#06x}")
        self.pc = nxt

    def run(self, done, max_steps=5_000_000):
        while not done(self):
            if self.steps >= max_steps:
                raise RuntimeError("step limit reached")
            self.step()
