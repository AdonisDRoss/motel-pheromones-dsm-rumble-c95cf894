# Minimal MIDI -> WAV renderer using a SoundFont 2 (sample playback, volume envelope, loops, pan).
import struct, sys, math
import numpy as np

SR = 44100

# ---------------- MIDI ----------------
def read_vlq(d, i):
    v = 0
    while True:
        b = d[i]; i += 1
        v = (v << 7) | (b & 0x7F)
        if not b & 0x80:
            return v, i

def parse_midi(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'MThd'
    fmt, ntrk, div = struct.unpack('>HHH', d[8:14])
    i = 14
    events = []  # (tick, order, kind, data)
    order = 0
    for _ in range(ntrk):
        assert d[i:i+4] == b'MTrk', d[i:i+4]
        ln = struct.unpack('>I', d[i+4:i+8])[0]
        j = i + 8; end = j + ln; tick = 0; status = 0
        while j < end:
            dt, j = read_vlq(d, j); tick += dt
            b = d[j]
            if b == 0xFF:
                typ = d[j+1]; ml, j = read_vlq(d, j+2); data = d[j:j+ml]; j += ml
                if typ == 0x51:
                    events.append((tick, order, 'tempo', int.from_bytes(data, 'big'))); order += 1
                continue
            if b in (0xF0, 0xF7):
                ml, j = read_vlq(d, j+1); j += ml; continue
            if b & 0x80:
                status = b; j += 1
            hi = status & 0xF0; ch = status & 0x0F
            if hi in (0xC0, 0xD0):
                a = d[j]; j += 1
                if hi == 0xC0:
                    events.append((tick, order, 'prog', (ch, a))); order += 1
                continue
            a, c = d[j], d[j+1]; j += 2
            if hi == 0x90 and c > 0:
                events.append((tick, order, 'on', (ch, a, c)))
            elif hi == 0x80 or (hi == 0x90 and c == 0):
                events.append((tick, order, 'off', (ch, a)))
            elif hi == 0xB0:
                events.append((tick, order, 'cc', (ch, a, c)))
            elif hi == 0xE0:
                events.append((tick, order, 'bend', (ch, ((c << 7) | a) - 8192)))
            order += 1
        i = end
    events.sort(key=lambda e: (e[0], 0 if e[2] in ('tempo', 'prog', 'cc') else 1, e[1]))
    # tick -> seconds
    tempo = 500000; last_tick = 0; t = 0.0
    out = []
    for tick, _, kind, data in events:
        t += (tick - last_tick) * tempo / 1e6 / div; last_tick = tick
        if kind == 'tempo':
            tempo = data; continue
        out.append((t, kind, data))
    return out

# ---------------- SF2 ----------------
class SF2:
    def __init__(self, path):
        d = open(path, 'rb').read()
        self.chunks = {}
        def walk(i, end):
            while i < end:
                cid = d[i:i+4]; ln = struct.unpack('<I', d[i+4:i+8])[0]
                if cid in (b'RIFF', b'LIST'):
                    walk(i + 12, i + 8 + ln)
                else:
                    self.chunks[cid.decode()] = d[i+8:i+8+ln]
                i += 8 + ln + (ln & 1)
        walk(0, len(d))
        self.smpl = np.frombuffer(self.chunks['smpl'], dtype='<i2').astype(np.float32) / 32768.0
        rec = lambda name, size: [self.chunks[name][k:k+size] for k in range(0, len(self.chunks[name]), size)]
        self.phdr = [struct.unpack('<20sHHHIII', r) for r in rec('phdr', 38)]
        self.pbag = [struct.unpack('<HH', r) for r in rec('pbag', 4)]
        self.pgen = [struct.unpack('<Hh', r) for r in rec('pgen', 4)]
        self.inst = [struct.unpack('<20sH', r) for r in rec('inst', 22)]
        self.ibag = [struct.unpack('<HH', r) for r in rec('ibag', 4)]
        self.igen = [struct.unpack('<Hh', r) for r in rec('igen', 4)]
        self.shdr = [struct.unpack('<20sIIIIIBbHH', r) for r in rec('shdr', 46)]
        self.cache = {}

    @staticmethod
    def rng(amount):
        u = amount & 0xFFFF
        return u & 0xFF, u >> 8

    def zones(self, bags, gens, start, stop, term_gen):
        zs = []; glob = {}
        for b in range(start, stop):
            g0 = bags[b][0]; g1 = bags[b+1][0]
            z = {}
            for op, amt in gens[g0:g1]:
                z[op] = amt
            if term_gen not in z:
                if b == start:
                    glob = z
                continue
            merged = dict(glob); merged.update(z)
            zs.append(merged)
        return zs

    def regions(self, bank, prog):
        key = (bank, prog)
        if key in self.cache:
            return self.cache[key]
        p = None
        for k in range(len(self.phdr) - 1):
            if self.phdr[k][2] == bank and self.phdr[k][1] == prog:
                p = k; break
        if p is None:
            for k in range(len(self.phdr) - 1):
                if self.phdr[k][2] == bank and self.phdr[k][1] == 0:
                    p = k; break
        if p is None:
            self.cache[key] = []; return []
        regs = []
        for pz in self.zones(self.pbag, self.pgen, self.phdr[p][3], self.phdr[p+1][3], 41):
            ii = pz[41]
            for iz in self.zones(self.ibag, self.igen, self.inst[ii][1], self.inst[ii+1][1], 53):
                regs.append((pz, iz))
        self.cache[key] = regs
        return regs

    def find(self, bank, prog, keyn, vel):
        out = []
        for pz, iz in self.regions(bank, prog):
            ok = True
            for z in (pz, iz):
                if 43 in z:
                    lo, hi = self.rng(z[43]); ok &= lo <= keyn <= hi
                if 44 in z:
                    lo, hi = self.rng(z[44]); ok &= lo <= vel <= hi
            if ok:
                out.append((pz, iz))
        return out

def tc(v, default=-12000):
    return 2 ** ((v if v is not None else default) / 1200.0)

def render(midi, sf, out_wav, tail=2.0):
    ev = parse_midi(midi)
    prog = [0] * 16; vol = [100] * 16; expr = [127] * 16; pan = [64] * 16; bend = [0] * 16
    active = {}
    notes = []
    for t, kind, data in ev:
        if kind == 'prog':
            prog[data[0]] = data[1]
        elif kind == 'cc':
            ch, c, v = data
            if c == 7: vol[ch] = v
            elif c == 11: expr[ch] = v
            elif c == 10: pan[ch] = v
        elif kind == 'bend':
            bend[data[0]] = data[1]
        elif kind == 'on':
            ch, k, v = data
            active.setdefault((ch, k), []).append((t, v, prog[ch], vol[ch] * expr[ch] / 127, pan[ch], bend[ch]))
        elif kind == 'off':
            ch, k = data
            lst = active.get((ch, k))
            if lst:
                st, v, pg, vv, pn, bd = lst.pop(0)
                notes.append((ch, k, st, t, v, pg, vv, pn, bd))
    endt = max((n[3] for n in notes), default=0) + tail
    buf = np.zeros((int(endt * SR) + SR, 2), np.float32)
    for ch, k, st, en, v, pg, vv, pn, bd in notes:
        bank = 128 if ch == 9 else 0
        pr = pg if ch != 9 else 0
        for pz, iz in sf.find(bank, pr, k, v):
            g = lambda op, d=None: iz.get(op, d)
            s = sf.shdr[iz[53]]
            name, s0, s1, l0, l1, srate, opitch, pcorr, link, stype = s
            s0 += g(0, 0) + g(4, 0) * 32768; s1 += g(1, 0) + g(12, 0) * 32768
            l0 += g(2, 0) + g(45, 0) * 32768; l1 += g(3, 0) + g(50, 0) * 32768
            root = g(58, -1); root = opitch if root is None or root < 0 else root
            scale = g(56, 100) / 100.0
            semis = (k - root) * scale + g(51, 0) + pz.get(51, 0) + (g(52, 0) + pz.get(52, 0) + pcorr) / 100.0
            if ch != 9:
                semis += bd / 8192.0 * 2
            ratio = 2 ** (semis / 12.0) * srate / SR
            mode = g(54, 0) & 3
            atk = tc(g(34)); hold = tc(g(35)); dec = tc(g(36)); rel = min(tc(g(38)), 1.6)
            sus_cb = max(0, g(37, 0)); sus = 10 ** (-sus_cb / 200.0)
            att = 10 ** (-(g(48, 0) + pz.get(48, 0)) / 200.0)
            dur = max(0.02, en - st)
            n = int((dur + rel) * SR)
            idx = np.arange(n, dtype=np.float64) * ratio
            looping = mode in (1, 3) and l1 > l0 + 2
            if looping:
                L = l1 - l0; base = l0 - s0
                over = idx >= base + L
                idx[over] = base + ((idx[over] - base) % L)
                valid = np.ones(n, bool)
            else:
                valid = idx < (s1 - s0 - 1)
            i0 = np.floor(idx).astype(np.int64); fr = (idx - i0).astype(np.float32)
            i0 = np.clip(i0 + s0, s0, s1 - 2)
            sig = (sf.smpl[i0] * (1 - fr) + sf.smpl[i0 + 1] * fr) * valid
            tt = np.arange(n) / SR
            env = np.where(tt < atk, tt / max(atk, 1e-4), 1.0)
            dstart = atk + hold
            dec_t = np.clip((tt - dstart) / max(dec, 1e-4), 0, 1)
            env = np.where(tt > dstart, 1.0 + (sus - 1.0) * dec_t, env)
            rel_t = np.clip((tt - dur) / max(rel, 1e-3), 0, 1)
            env = env * np.where(tt > dur, 10 ** (-100 * rel_t / 20.0) * (1 - rel_t * 0.0), 1.0)
            gain = att * (v / 127.0) ** 2 * (vv / 127.0) ** 2
            p = np.clip(pn / 127.0 + (g(17, 0) + pz.get(17, 0)) / 1000.0, 0, 1)
            lg, rg = math.cos(p * math.pi / 2), math.sin(p * math.pi / 2)
            a = int(st * SR)
            seg = (sig * env * gain).astype(np.float32)
            buf[a:a + n, 0] += seg * lg
            buf[a:a + n, 1] += seg * rg
    buf = buf[:int(endt * SR)]
    peak = np.max(np.abs(buf)) or 1
    buf = np.tanh(buf / peak * 1.4) / np.tanh(1.4) * 0.95  # gentle drive, keeps it punchy
    pcm = (buf * 32767).astype('<i2')
    import wave
    w = wave.open(out_wav, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    print('notes', len(notes), 'length', round(endt, 1), 's')

if __name__ == '__main__':
    render(sys.argv[1], SF2(sys.argv[2]), sys.argv[3])
