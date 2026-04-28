// Synthesized SFX via Web Audio. No files. Lazily instantiated on first user input.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let noiseBuffer: AudioBuffer | null = null;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    // Pre-generate ~1s of white noise
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffer = buf;
  }
  if (ctx.state === "suspended" && !muted) ctx.resume().catch(() => {});
  return ctx;
}

export function unlockAudio() {
  ensure();
}

export function setMuted(m: boolean) {
  muted = m;
  if (master && ctx) {
    master.gain.value = m ? 0 : 0.5;
    if (m) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  }
}

export function isMuted() { return muted; }

function envGain(start: number, attack: number, decay: number, peak = 1): GainNode | null {
  if (!ctx || !master) return null;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  g.connect(master);
  return g;
}

function tone(freqStart: number, freqEnd: number, type: OscillatorType, start: number, dur: number, peak = 0.4) {
  if (!ctx) return;
  const g = envGain(start, 0.005, dur, peak); if (!g) return;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freqStart, start);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur);
  o.connect(g);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(start: number, dur: number, peak = 0.3, hp = 0, lp = 0) {
  if (!ctx || !noiseBuffer) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  let node: AudioNode = src;
  if (hp > 0) {
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp;
    node.connect(f); node = f;
  }
  if (lp > 0) {
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp;
    node.connect(f); node = f;
  }
  const g = envGain(start, 0.005, dur, peak); if (!g) return;
  node.connect(g);
  src.start(start);
  src.stop(start + dur + 0.05);
}

export function sfxJab() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  noise(t, 0.07, 0.35, 800, 4000);
  tone(220, 80, "sine", t, 0.09, 0.35);
}

export function sfxSpecial() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(420, 90, "sawtooth", t, 0.18, 0.35);
  tone(180, 60, "square", t + 0.02, 0.22, 0.3);
  noise(t + 0.04, 0.12, 0.3, 200, 3500);
}

export function sfxSuper() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(700, 90, "sawtooth", t, 0.35, 0.35);
  tone(110, 40, "square", t + 0.04, 0.5, 0.35);
  noise(t + 0.06, 0.4, 0.3, 1500, 9000); // cymbal-ish
}

export function sfxKO() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(900, 60, "sawtooth", t, 0.5, 0.4);
  tone(140, 30, "sine", t + 0.05, 0.7, 0.4);
  noise(t + 0.08, 0.6, 0.35, 1800, 10000);
  tone(60, 30, "square", t + 0.1, 0.8, 0.3);
}

export function sfxTag() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(880, 1320, "triangle", t, 0.08, 0.3);
  tone(440, 660, "sine", t, 0.1, 0.2);
}

export function sfxMeterFull() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(660, 1320, "square", t, 0.18, 0.18);
  tone(990, 1980, "triangle", t + 0.05, 0.16, 0.14);
}

export function sfxJump() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  tone(420, 720, "square", t, 0.06, 0.12);
}

export function sfxLand() {
  const c = ensure(); if (!c) return;
  const t = c.currentTime;
  noise(t, 0.05, 0.18, 0, 600);
  tone(140, 70, "sine", t, 0.06, 0.2);
}