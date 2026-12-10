import { onBeforeMusic, onMusicStart, setMusicMuted } from "./music";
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

// announcer clips in use (the rest of the pack sits in assets/audio/announcer/, unused)
const ANNOUNCER = { "player-one": ann0, "player-two": ann1, "prepare-yourself": ann2, "final-round": ann3, "fight": ann4, "three": ann5, "two": ann6, "one": ann7, "winner": ann8, "the-winner": ann9 };


let ctx = null;

let master = null;

let muted = false;

let sfxVol = 0.8;

let noiseBuffer = null;

// The engine must run at the rate the speaker/output is actually running at. iPhones change
// that rate behind our back: plugging into a TV (HDMI usually runs 48 kHz), Bluetooth, or the
// music <audio> element starting can all switch it, and a mismatched engine plays slow, deep
// and garbled. So the engine starts at the device's rate and rebuilds itself whenever a
// fresh probe shows the rate has moved.
function AC() {
  return typeof window > "u" ? null : window.AudioContext || window.webkitAudioContext || null;
}
function build(rate) {
  const C = AC();
  if (!C) {
    return;
  }
  try {
    ctx = rate ? new C({ sampleRate: rate }) : new C();
  } catch {
    ctx = new C();
  }
  ctx.onstatechange = () => {
    if (!ctx) {
      return;
    }
    // iOS parks the engine as "interrupted" when the audio route changes or another sound
    // grabs the hardware; check the route, then pick back up
    if (ctx.state === "interrupted" && !muted) {
      checkAudioRoute();
      ctx?.resume().catch(() => {
      });
    }
  };
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5 * sfxVol;
  master.connect(ctx.destination);
  const len = ctx.sampleRate;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  loadKoSample(ctx);
  if (muted) {
    ctx.suspend().catch(() => {
    });
  }
}
// what rate is the output running at right now? (a new context opens at the device's rate)
function deviceRate() {
  const C = AC();
  if (!C) {
    return 0;
  }
  try {
    const probe = new C();
    const r = probe.sampleRate;
    probe.close?.().catch(() => {
    });
    return r;
  } catch {
    return 0;
  }
}
let lastCheck = 0;
export function checkAudioRoute() {
  if (!ctx) {
    return;
  }
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (now - lastCheck < 400) {
    return;
  }
  lastCheck = now;
  const rate = deviceRate();
  if (rate && Math.abs(rate - ctx.sampleRate) > 1) {
    const old = ctx;
    ctx = null;
    master = null;
    old.close?.().catch(() => {
    });
    build(rate);
    if (!muted) {
      ctx?.resume().catch(() => {
      });
    }
  }
}
if (typeof window !== "undefined") {
  // Tell iOS this page plays game audio (Safari 16.4+). Otherwise the phone flips audio
  // modes the moment the first sound effect plays over the music, which glitches the
  // sound, worst of all through an HDMI adapter to a TV.
  try {
    if (navigator.audioSession) {
      navigator.audioSession.type = "playback";
    }
  } catch {
  }
  // start the effects engine in the same tap that starts the music (title screen), so any
  // audio setup the phone does happens once, up front, not mid-song at fighter select
  onBeforeMusic(() => {
    if (!ctx) {
      ensure();
    }
  });
  // and wake it (resume) on the very first tap or key press, wherever that happens
  const wake = () => {
    ensure();
    if (ctx && ctx.state === "running") {
      for (const t of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
        window.removeEventListener(t, wake, true);
      }
    }
  };
  for (const t of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
    window.addEventListener(t, wake, { capture: true, passive: true });
  }
  // a new song changing the hardware rate, a cable/headphones going in, coming back to the tab
  onMusicStart(() => setTimeout(checkAudioRoute, 500));
  navigator.mediaDevices?.addEventListener?.("devicechange", () => setTimeout(checkAudioRoute, 300));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      setTimeout(checkAudioRoute, 300);
    }
  });
}

function ensure() {
  if (!ctx) {
    build(0);
    if (!ctx) {
      return null;
    }
  }
  if ((ctx.state === "suspended" || ctx.state === "interrupted") && !muted) {
    ctx.resume().catch(() => {
    });
  }
  return ctx;
}

export function unlockAudio() {
  ensure();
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

export function sfxJab() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  noise(t, 0.07, 0.35, 800, 4e3);
  tone(220, 80, "sine", t, 0.09, 0.35);
}

export function sfxSpecial() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  tone(420, 90, "sawtooth", t, 0.18, 0.35);
  tone(180, 60, "square", t + 0.02, 0.22, 0.3);
  noise(t + 0.04, 0.12, 0.3, 200, 3500);
}

export function sfxSuper() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  tone(700, 90, "sawtooth", t, 0.35, 0.35);
  tone(110, 40, "square", t + 0.04, 0.5, 0.35);
  noise(t + 0.06, 0.4, 0.3, 1500, 9e3);
}

// recorded samples, decoded once from the inlined mp3s (synth sounds are the fallback)
let koBuffer = null;
const roundBuffers = {};
let pendingRound = null;

function decodeSample(c, url, done) {
  if (!url.startsWith("data:")) {
    // GitHub build: the clip is its own file
    fetch(url).then((r) => r.arrayBuffer()).then((ab) => decodeBytes(c, ab, done)).catch(() => {
    });
    return;
  }
  try {
    const b64 = url.slice(url.indexOf(",") + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    decodeBytes(c, bytes.buffer, done);
  } catch {
  }
}
function decodeBytes(c, ab, done) {
  try {
    let called = false;
    const once = (buf) => {
      if (!called && buf) {
        called = true;
        done(buf);
      }
    };
    const p = c.decodeAudioData(ab, once, () => {
    });
    if (p && p.then) {
      p.then(once).catch(() => {
      });
    }
  }
  catch {
  }
}

function loadKoSample(c) {
  decodeSample(c, koSample, (buf) => {
    koBuffer = buf;
  });
  loadAnnouncer(c);
  // announcer: "Round one... FIGHT!" etc. (add a "final" clip here when there is one)
  const calls = { 1: round1Call, 2: round2Call, 3: round3Call };
  for (const n of Object.keys(calls)) {
    decodeSample(c, calls[n], (buf) => {
      roundBuffers[n] = buf;
      // the first round can be called before its clip finished decoding
      if (pendingRound && pendingRound.n === +n && performance.now() - pendingRound.t < 1200) {
        pendingRound = null;
        playBuffer(c, buf, 1.3);
      }
    });
  }
}

function playBuffer(c, buf, gain) {
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(g);
  g.connect(master);
  src.start();
}

// round number 1..3; round 3 doubles as the final round until a "final round" clip exists
const annBuffers = {};
let pendingAnn = null;

function loadAnnouncer(c) {
  for (const name of Object.keys(ANNOUNCER)) {
    decodeSample(c, ANNOUNCER[name], (buf) => {
      annBuffers[name] = buf;
      if (pendingAnn && pendingAnn.name === name && performance.now() - pendingAnn.t < 1200) {
        pendingAnn = null;
        playBuffer(c, buf, 1.6);
      }
    });
  }
}

// one announcer line by name ("player-one", "prepare-yourself", "three", "winner", ...)
export function sfxAnnounce(name) {
  const c = ensure();
  if (!c) {
    return;
  }
  if (annBuffers[name]) {
    playBuffer(c, annBuffers[name], 1.6);
  } else {
    pendingAnn = { name, t: performance.now() };
  }
}

export function sfxRoundCall(n) {
  const c = ensure();
  if (!c) {
    return;
  }
  const buf = roundBuffers[Math.min(3, n)];
  if (buf) {
    playBuffer(c, buf, 1.3);
  } else {
    pendingRound = { n: Math.min(3, n), t: performance.now() };
  }
}

export function sfxKO() {
  const c = ensure();
  if (!c) {
    return;
  }
  if (koBuffer) {
    const src = c.createBufferSource();
    src.buffer = koBuffer;
    const g = c.createGain();
    g.gain.value = 1.4;
    src.connect(g);
    g.connect(master);
    src.start();
    return;
  }
  const t = c.currentTime;
  tone(900, 60, "sawtooth", t, 0.5, 0.4);
  tone(140, 30, "sine", t + 0.05, 0.7, 0.4);
  noise(t + 0.08, 0.6, 0.35, 1800, 1e4);
  tone(60, 30, "square", t + 0.1, 0.8, 0.3);
}

export function sfxTag() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  tone(880, 1320, "triangle", t, 0.08, 0.3);
  tone(440, 660, "sine", t, 0.1, 0.2);
}

export function sfxMeterFull() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  tone(660, 1320, "square", t, 0.18, 0.18);
  tone(990, 1980, "triangle", t + 0.05, 0.16, 0.14);
}

export function sfxJump() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  tone(420, 720, "square", t, 0.06, 0.12);
}

export function sfxLand() {
  const c = ensure();
  if (!c) {
    return;
  }
  const t = c.currentTime;
  noise(t, 0.05, 0.18, 0, 600);
  tone(140, 70, "sine", t, 0.06, 0.2);
}

// player's sound-effect volume from the options menu, 0..1
export function setSfxVolume(v) {
  sfxVol = v;
  if (master && !muted) {
    master.gain.value = 0.5 * sfxVol;
  }
}
