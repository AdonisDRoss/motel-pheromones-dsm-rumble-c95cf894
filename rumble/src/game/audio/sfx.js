import { setMusicMuted } from "./music";
import koSample from "../../assets/audio/ko.mp3";
import round1Call from "../../assets/audio/round1.mp3";
import round2Call from "../../assets/audio/round2.mp3";
import round3Call from "../../assets/audio/round3.mp3";
import ann0 from "../../assets/audio/announcer/player-one.mp3";
import ann1 from "../../assets/audio/announcer/player-two.mp3";
import ann2 from "../../assets/audio/announcer/prepare-yourself.mp3";
import ann3 from "../../assets/audio/announcer/final-round.mp3";
import ann4 from "../../assets/audio/announcer/fight.mp3";
import ann5 from "../../assets/audio/announcer/three.mp3";
import ann6 from "../../assets/audio/announcer/two.mp3";
import ann7 from "../../assets/audio/announcer/one.mp3";
import ann8 from "../../assets/audio/announcer/winner.mp3";
import ann9 from "../../assets/audio/announcer/the-winner.mp3";

// Sound effects and announcer.
//
// Two ways to play them:
//  - normal: a Web Audio engine (low latency, synthesised hits + decoded voice clips)
//  - TV sound (Options): no live Web Audio at all. Every effect is rendered once, offline,
//    into a small WAV with the volume baked in, and played through plain <audio> elements,
//    the same kind of player the music uses. iPhones sent to a TV over an HDMI adapter
//    garble the sound as soon as a Web Audio engine runs next to the music; with only
//    <audio> players there is one kind of sound going out and nothing to fight over.

// announcer clips in use (the rest of the pack sits in assets/audio/announcer/, unused)
const ANNOUNCER = { "player-one": ann0, "player-two": ann1, "prepare-yourself": ann2, "final-round": ann3, "fight": ann4, "three": ann5, "two": ann6, "one": ann7, "winner": ann8, "the-winner": ann9 };
const ROUND = { 1: round1Call, 2: round2Call, 3: round3Call };
// recorded clips: name -> [url, gain]
const CLIPS = { ko: [koSample, 1.4], ...Object.fromEntries(Object.entries(ROUND).map(([n, u]) => ["round" + n, [u, 1.3]])), ...Object.fromEntries(Object.entries(ANNOUNCER).map(([n, u]) => ["ann:" + n, [u, 1.6]])) };

let ctx = null;
let master = null;
let muted = false;
let sfxVol = 0.8;
let noiseBuffer = null;
let tvMode = false;

const AC = () => (typeof window > "u" ? null : window.AudioContext || window.webkitAudioContext || null);
const OAC = () => (typeof window > "u" ? null : window.OfflineAudioContext || window.webkitOfflineAudioContext || null);

function makeNoise(c) {
  const len = c.sampleRate;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

// ---------- normal mode: live Web Audio engine ----------
function ensure() {
  if (tvMode) {
    return null;
  }
  if (!ctx) {
    const C = AC();
    if (!C) {
      return null;
    }
    // every clip and song is 44.1 kHz; running the engine at the same rate stops iPhones
    // from switching hardware rates mid-game, which left voices playing deep and slow
    try {
      ctx = new C({ sampleRate: 44100 });
    } catch {
      ctx = new C();
    }
    ctx.onstatechange = () => {
      // iOS parks the engine as "interrupted" when another sound grabs the hardware
      if (ctx && ctx.state === "interrupted" && !muted) {
        ctx.resume().catch(() => {
        });
      }
    };
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5 * sfxVol;
    master.connect(ctx.destination);
    noiseBuffer = makeNoise(ctx);
    loadClips(ctx);
  }
  if ((ctx.state === "suspended" || ctx.state === "interrupted") && !muted) {
    ctx.resume().catch(() => {
    });
  }
  return ctx;
}

export function unlockAudio() {
  if (tvMode) {
    unlockTv();
  } else {
    ensure();
  }
}

export function setMuted(m) {
  muted = m;
  setMusicMuted(m);
  if (master && ctx) {
    master.gain.value = m ? 0 : 0.5 * sfxVol;
    if (m) {
      ctx.suspend().catch(() => {
      });
    } else {
      ctx.resume().catch(() => {
      });
    }
  }
}

export function isMuted() {
  return muted;
}

function envGain(start, attack, decay, peak = 1) {
  if (!ctx || !master) {
    return null;
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(1e-4, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(1e-4, start + attack + decay);
  g.connect(master);
  return g;
}

function tone(freqStart, freqEnd, type, start, dur, peak = 0.4) {
  if (!ctx) {
    return;
  }
  const g = envGain(start, 5e-3, dur, peak);
  if (!g) {
    return;
  }
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freqStart, start);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur);
  o.connect(g);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(start, dur, peak = 0.3, hp = 0, lp = 0) {
  if (!ctx || !noiseBuffer) {
    return;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  let node = src;
  if (hp > 0) {
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = hp;
    node.connect(f);
    node = f;
  }
  if (lp > 0) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = lp;
    node.connect(f);
    node = f;
  }
  const g = envGain(start, 5e-3, dur, peak);
  if (g) {
    node.connect(g);
    src.start(start);
    src.stop(start + dur + 0.05);
  }
}

// the synthesised effects: [length in seconds, recipe starting at time t]
const SYNTH = {
  jab: [0.2, (t) => {
    noise(t, 0.07, 0.35, 800, 4e3);
    tone(220, 80, "sine", t, 0.09, 0.35);
  }],
  special: [0.35, (t) => {
    tone(420, 90, "sawtooth", t, 0.18, 0.35);
    tone(180, 60, "square", t + 0.02, 0.22, 0.3);
    noise(t + 0.04, 0.12, 0.3, 200, 3500);
  }],
  super: [0.65, (t) => {
    tone(700, 90, "sawtooth", t, 0.35, 0.35);
    tone(110, 40, "square", t + 0.04, 0.5, 0.35);
    noise(t + 0.06, 0.4, 0.3, 1500, 9e3);
  }],
  koSynth: [1, (t) => {
    tone(900, 60, "sawtooth", t, 0.5, 0.4);
    tone(140, 30, "sine", t + 0.05, 0.7, 0.4);
    noise(t + 0.08, 0.6, 0.35, 1800, 1e4);
    tone(60, 30, "square", t + 0.1, 0.8, 0.3);
  }],
  tag: [0.2, (t) => {
    tone(880, 1320, "triangle", t, 0.08, 0.3);
    tone(440, 660, "sine", t, 0.1, 0.2);
  }],
  meterFull: [0.3, (t) => {
    tone(660, 1320, "square", t, 0.18, 0.18);
    tone(990, 1980, "triangle", t + 0.05, 0.16, 0.14);
  }],
  jump: [0.15, (t) => {
    tone(420, 720, "square", t, 0.06, 0.12);
  }],
  land: [0.15, (t) => {
    noise(t, 0.05, 0.18, 0, 600);
    tone(140, 70, "sine", t, 0.06, 0.2);
  }],
};

// ---------- recorded clips (data URLs in the chat build, plain files in the GitHub build) ----------
function fetchBytes(url) {
  if (url.startsWith("data:")) {
    const bin = atob(url.slice(url.indexOf(",") + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return Promise.resolve(bytes.buffer);
  }
  return fetch(url).then((r) => r.arrayBuffer());
}
function decode(c, ab) {
  return new Promise((resolve, reject) => {
    try {
      const p = c.decodeAudioData(ab, resolve, reject);
      if (p && p.then) {
        p.then(resolve, reject);
      }
    } catch (e) {
      reject(e);
    }
  });
}

const buffers = {};
let pending = null;
function loadClips(c) {
  for (const [name, [url, gain]] of Object.entries(CLIPS)) {
    fetchBytes(url).then((ab) => decode(c, ab)).then((buf) => {
      buffers[name] = buf;
      // a line asked for before its clip finished decoding still plays if it's only just late
      if (pending && pending.name === name && performance.now() - pending.t < 1200 && c === ctx) {
        pending = null;
        playBuffer(buf, gain);
      }
    }).catch(() => {
    });
  }
}
function playBuffer(buf, gain) {
  if (!ctx || !master) {
    return;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(g);
  g.connect(master);
  src.start();
}

// ---------- TV sound: pre-rendered WAVs through <audio> players ----------
const RATE = 44100;
const tv = {}; // name -> { els: [Audio], i, url }
let tvBuild = 0;
const POOL = { jab: 4, land: 3, jump: 3, special: 2, super: 2 };

function wavUrl(buf) {
  const data = buf.getChannelData(0);
  const n = data.length;
  const ab = new ArrayBuffer(44 + n * 2);
  const v = new DataView(ab);
  const str = (o, s) => {
    for (let i = 0; i < s.length; i++) {
      v.setUint8(o + i, s.charCodeAt(i));
    }
  };
  str(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, buf.sampleRate, true);
  v.setUint32(28, buf.sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, data[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true);
  }
  return URL.createObjectURL(new Blob([ab], { type: "audio/wav" }));
}

// run a recipe through an offline engine (never touches the speakers) and keep the result
async function renderSynth(dur, recipe) {
  const O = OAC();
  const off = new O(1, Math.ceil(RATE * dur), RATE);
  const keep = [ctx, master, noiseBuffer];
  ctx = off;
  master = off.createGain();
  master.gain.value = 0.5 * sfxVol;
  master.connect(off.destination);
  noiseBuffer = makeNoise(off);
  try {
    recipe(0.005);
  } finally {
    [ctx, master, noiseBuffer] = keep;
  }
  return off.startRendering();
}
async function renderClip(url, gain) {
  const O = OAC();
  const probe = new O(1, RATE, RATE);
  const src = await decode(probe, await fetchBytes(url));
  const off = new O(1, src.length, RATE);
  const s = off.createBufferSource();
  s.buffer = src;
  const g = off.createGain();
  g.gain.value = gain * 0.5 * sfxVol;
  s.connect(g);
  g.connect(off.destination);
  s.start();
  return off.startRendering();
}
function setTvSound(name, buf, build) {
  if (build !== tvBuild) {
    return;
  }
  const url = wavUrl(buf);
  let slot = tv[name];
  if (!slot) {
    slot = tv[name] = { els: Array.from({ length: POOL[name] ?? 1 }, () => {
      const a = new Audio();
      a.preload = "auto";
      a.unlocked = false;
      return a;
    }), i: 0, url: null };
  }
  if (slot.url) {
    URL.revokeObjectURL(slot.url);
  }
  slot.url = url;
  for (const a of slot.els) {
    a.src = url;
  }
}
function prepareTv() {
  if (!OAC()) {
    return;
  }
  const build = ++tvBuild;
  for (const [name, [dur, recipe]] of Object.entries(SYNTH)) {
    renderSynth(dur, recipe).then((b) => setTvSound(name, b, build)).catch(() => {
    });
  }
  for (const [name, [url, gain]] of Object.entries(CLIPS)) {
    renderClip(url, gain).then((b) => setTvSound(name, b, build)).catch(() => {
    });
  }
}
// iPhones only let an <audio> player make sound later if it was started once from a tap
function unlockTv() {
  for (const slot of Object.values(tv)) {
    for (const a of slot.els) {
      if (a.unlocked || !a.src) {
        continue;
      }
      a.muted = true;
      const p = a.play();
      a.unlocked = true;
      (p && p.then ? p : Promise.resolve()).then(() => {
        a.pause();
        a.currentTime = 0;
        a.muted = false;
      }).catch(() => {
        a.unlocked = false;
        a.muted = false;
      });
    }
  }
}
function playTv(name) {
  const slot = tv[name];
  if (!slot || muted || sfxVol <= 0) {
    return false;
  }
  const a = slot.els[slot.i++ % slot.els.length];
  try {
    a.currentTime = 0;
  } catch {
  }
  a.play().catch(() => {
  });
  return true;
}
if (typeof window !== "undefined") {
  for (const t of ["pointerdown", "touchend", "click", "keydown"]) {
    window.addEventListener(t, () => {
      if (tvMode) {
        unlockTv();
      }
    }, { capture: true, passive: true });
  }
}

// TV sound on/off (from settings)
export function setTvAudio(on) {
  if (on === tvMode) {
    return;
  }
  tvMode = on;
  if (on) {
    // shut the live engine down completely: nothing but <audio> players from here on
    if (ctx) {
      const old = ctx;
      ctx = null;
      master = null;
      old.close?.().catch(() => {
      });
    }
    prepareTv();
  }
}

// ---------- what the game calls ----------
function play(name) {
  if (tvMode) {
    playTv(name);
    return;
  }
  const c = ensure();
  if (c) {
    SYNTH[name][1](c.currentTime);
  }
}
function playClip(name, fallback) {
  if (tvMode) {
    if (!playTv(name) && fallback) {
      playTv(fallback);
    }
    return;
  }
  const c = ensure();
  if (!c) {
    return;
  }
  if (buffers[name]) {
    playBuffer(buffers[name], CLIPS[name][1]);
  } else if (fallback) {
    SYNTH[fallback][1](c.currentTime);
  } else {
    pending = { name, t: performance.now() };
  }
}

export const sfxJab = () => play("jab");
export const sfxSpecial = () => play("special");
export const sfxSuper = () => play("super");
export const sfxTag = () => play("tag");
export const sfxMeterFull = () => play("meterFull");
export const sfxJump = () => play("jump");
export const sfxLand = () => play("land");
export const sfxKO = () => playClip("ko", "koSynth");
// one announcer line by name ("player-one", "prepare-yourself", "three", "winner", ...)
export const sfxAnnounce = (name) => playClip("ann:" + name);
// round number 1..3; round 3 doubles as the final round until a "final round" clip exists
export const sfxRoundCall = (n) => playClip("round" + Math.min(3, n));

// player's sound-effect volume from the options menu, 0..1
let volTimer = null;
export function setSfxVolume(v) {
  sfxVol = v;
  if (master && !muted) {
    master.gain.value = 0.5 * sfxVol;
  }
  // TV sound bakes the volume into its WAVs (iPhones ignore <audio> volume): re-render
  if (tvMode) {
    clearTimeout(volTimer);
    volTimer = setTimeout(prepareTv, 250);
  }
}
