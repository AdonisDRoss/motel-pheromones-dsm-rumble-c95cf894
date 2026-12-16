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
import annHolyShit from "../../assets/audio/announcer/holy-shit.mp3";
import grunt01 from "../../assets/audio/grunts/grunt_01.mp3";
import grunt02 from "../../assets/audio/grunts/grunt_02.mp3";
import grunt03 from "../../assets/audio/grunts/grunt_03.mp3";
import grunt04 from "../../assets/audio/grunts/grunt_04.mp3";
import grunt05 from "../../assets/audio/grunts/grunt_05.mp3";
import grunt06 from "../../assets/audio/grunts/grunt_06.mp3";
import grunt07 from "../../assets/audio/grunts/grunt_07.mp3";
import grunt08 from "../../assets/audio/grunts/grunt_08.mp3";
import grunt09 from "../../assets/audio/grunts/grunt_09.mp3";
import grunt10 from "../../assets/audio/grunts/grunt_10.mp3";
import grunt11 from "../../assets/audio/grunts/grunt_11.mp3";
import grunt12 from "../../assets/audio/grunts/grunt_12.mp3";
import grunt13 from "../../assets/audio/grunts/grunt_13.mp3";
import grunt14 from "../../assets/audio/grunts/grunt_14.mp3";
import grunt15 from "../../assets/audio/grunts/grunt_15.mp3";
import grunt16 from "../../assets/audio/grunts/grunt_16.mp3";
import grunt17 from "../../assets/audio/grunts/grunt_17.mp3";
import grunt18 from "../../assets/audio/grunts/grunt_18.mp3";
import grunt19 from "../../assets/audio/grunts/grunt_19.mp3";
import grunt20 from "../../assets/audio/grunts/grunt_20.mp3";
import grunt21 from "../../assets/audio/grunts/grunt_21.mp3";
import grunt22 from "../../assets/audio/grunts/grunt_22.mp3";
import grunt23 from "../../assets/audio/grunts/grunt_23.mp3";
import grunt24 from "../../assets/audio/grunts/grunt_24.mp3";
import gruntF01 from "../../assets/audio/grunts/grunt_f01.mp3";
import gruntF02 from "../../assets/audio/grunts/grunt_f02.mp3";
import gruntF03 from "../../assets/audio/grunts/grunt_f03.mp3";
import gruntF04 from "../../assets/audio/grunts/grunt_f04.mp3";
import gruntF05 from "../../assets/audio/grunts/grunt_f05.mp3";
import gruntF06 from "../../assets/audio/grunts/grunt_f06.mp3";
import gruntF07 from "../../assets/audio/grunts/grunt_f07.mp3";
import ultDummy from "../../assets/audio/ultimates/dummy.mp3";
import ultZach from "../../assets/audio/ultimates/zach.mp3";
import ultHew from "../../assets/audio/ultimates/hew.mp3";
import ultDonny from "../../assets/audio/ultimates/donny.mp3";
import ultJt from "../../assets/audio/ultimates/jt.mp3";
import ultJackson from "../../assets/audio/ultimates/jackson.mp3";
import ultGreg from "../../assets/audio/ultimates/greg.mp3";
import ultJohnny from "../../assets/audio/ultimates/johnny.mp3";
import ultAmber from "../../assets/audio/ultimates/amber.mp3";
import ultBird from "../../assets/audio/ultimates/bird.mp3";
import ultHalvorsen from "../../assets/audio/ultimates/halvorsen.mp3";
import ultBell from "../../assets/audio/ultimates/bell.mp3";
import ultJed from "../../assets/audio/ultimates/jed.mp3";
import fxSwingLight from "../../assets/audio/fx/swing-light.mp3";
import fxSwingHeavy from "../../assets/audio/fx/swing-heavy.mp3";
import fxSwingKick from "../../assets/audio/fx/swing-kick.mp3";
import fxPunchLight from "../../assets/audio/fx/punch-light.mp3";
import fxPunchHeavy from "../../assets/audio/fx/punch-heavy.mp3";
import fxKick from "../../assets/audio/fx/kick.mp3";
import fxGrab from "../../assets/audio/fx/grab.mp3";
import fxThrow from "../../assets/audio/fx/throw.mp3";
import fxSpecial from "../../assets/audio/fx/special.mp3";
import fxJedSpecial from "../../assets/audio/fx/jed-special.mp3";
import fxSuper from "../../assets/audio/fx/super.mp3";
import fxJump from "../../assets/audio/fx/jump.mp3";
import fxLand from "../../assets/audio/fx/land.mp3";
import fxBlock from "../../assets/audio/fx/block.mp3";
import fxDoorBreak from "../../assets/audio/fx/door-break.mp3";
import fxGiggle from "../../assets/audio/fx/giggle.mp3";
import fxBassWhip from "../../assets/audio/fx/bass-whip.mp3";

// Sound effects and announcer, played by a Web Audio engine running at 44.1 kHz (the rate
// every clip and song is at) next to the music's own <audio> element.

// announcer clips in use (the rest of the pack sits in assets/audio/announcer/, unused)
const ANNOUNCER = { "player-one": ann0, "player-two": ann1, "prepare-yourself": ann2, "final-round": ann3, "fight": ann4, "three": ann5, "two": ann6, "one": ann7, "winner": ann8, "the-winner": ann9, "holy-shit": annHolyShit };
const ROUND = { 1: round1Call, 2: round2Call, 3: round3Call };
// fighter grunt clips; their loudness is already leveled in the files. "01"-"24" are the male voices,
// "f01"-"f07" the female ones
const GRUNTS = { "01": grunt01, "02": grunt02, "03": grunt03, "04": grunt04, "05": grunt05, "06": grunt06, "07": grunt07, "08": grunt08, "09": grunt09, "10": grunt10, "11": grunt11, "12": grunt12, "13": grunt13, "14": grunt14, "15": grunt15, "16": grunt16, "17": grunt17, "18": grunt18, "19": grunt19, "20": grunt20, "21": grunt21, "22": grunt22, "23": grunt23, "24": grunt24, f01: gruntF01, f02: gruntF02, f03: gruntF03, f04: gruntF04, f05: gruntF05, f06: gruntF06, f07: gruntF07 };
// who grunts when hit: fighter id -> grunt clips (one is picked at random per hit). The first clip for each
// male is the original best guess (deepest clip to the biggest fighter); the second batch is spread across
// the males round-robin. Change the names here to reassign. The Dummy has no entry, so it stays silent.
const VOICES = {
  Halvorsen: ["09", "11", "21"],
  "Stan Lee": ["10", "12", "22"],
  Hew: ["06", "13", "23"],
  Donny: ["04", "14", "24"],
  JT: ["03", "15"],
  Jackson: ["05", "16"],
  Greg: ["02", "17"],
  Johnny: ["08", "18"],
  Bird: ["01", "19"],
  Zach: ["07", "20"],
  Amber: ["f01", "f02", "f03", "f04", "f05", "f06", "f07"],
  // Phil: the two short, bright male clips (0.37 and 0.41 s, about 300 Hz), a young punk voice. They are shared with Jackson and Greg.
  Phil: ["16", "17"],
  // Buddy Harley: the two short, bright male clips (0.33 to 0.35 s, 260 to 300 Hz) for a quick, light fighter. They are shared with Stan and Hew.
  "Buddy Harley": ["12", "13"],
  // J.E.D.: a gruff heavy voice, the two deepest male clips after the boss's (06 at 76 Hz, 05 at 122 Hz). Shared with Hew and Jackson.
  "J.E.D.": ["06", "05"],
  // Trent: a mid-weight male voice, the two clips Johnny uses (08 and 18). All the male clips are taken, so this is shared.
  Trent: ["08", "18"],
  // Don Yeti: Donny's three clips (04, 14, 24), the same voice as the fighter whose Spin Kick he shares.
  "Don Yeti": ["04", "14", "24"],
};
// ultimate sounds, one per fighter, played when they unleash their ultimate. "bell" is Stan's: it rings on
// every bounce and every hit of Rolling Ruin (sfxBell), so he has no sound on unleashing.
const ULTS = { dummy: ultDummy, zach: ultZach, hew: ultHew, donny: ultDonny, jt: ultJt, jackson: ultJackson, greg: ultGreg, johnny: ultJohnny, amber: ultAmber, bird: ultBird, halvorsen: ultHalvorsen, bell: ultBell, jed: ultJed };
// Buddy Harley's ultimate uses Jackson's echo-pedal clip, the most digital sound in the pack (shared with Jackson)
// Phil's Arrow Retreat uses Zach's ultimate shout, the young, happy one (shared with Zach)
const ULT_BY_FIGHTER = { Dummy: "dummy", Zach: "zach", Hew: "hew", Donny: "donny", JT: "jt", Jackson: "jackson", Greg: "greg", Johnny: "johnny", Amber: "amber", Bird: "bird", Halvorsen: "halvorsen", "Buddy Harley": "jackson", Phil: "zach", "J.E.D.": "jed", Trent: "hew", "Don Yeti": "donny" };
// fighting sound effects (synthesised, see scratchpad/sfx/make_sfx.py): swings as an attack starts, impacts when it lands,
// plus jumps, landings, grabs, throws, specials, supers and blocks. Each keeps its synth as the fallback
const FX = { "swing-light": fxSwingLight, "swing-heavy": fxSwingHeavy, "swing-kick": fxSwingKick, "punch-light": fxPunchLight, "punch-heavy": fxPunchHeavy, kick: fxKick, grab: fxGrab, throw: fxThrow, special: fxSpecial, super: fxSuper, jump: fxJump, land: fxLand, block: fxBlock, "door-break": fxDoorBreak, giggle: fxGiggle, "jed-special": fxJedSpecial, "bass-whip": fxBassWhip };
// recorded clips: name -> [url, gain]
const CLIPS = { ko: [koSample, 1.4], ...Object.fromEntries(Object.entries(ROUND).map(([n, u]) => ["round" + n, [u, 1.3]])), ...Object.fromEntries(Object.entries(ANNOUNCER).map(([n, u]) => ["ann:" + n, [u, 1.6]])), ...Object.fromEntries(Object.entries(GRUNTS).map(([n, u]) => ["grunt:" + n, [u, 1]])), ...Object.fromEntries(Object.entries(ULTS).map(([n, u]) => ["ult:" + n, [u, 1]])), ...Object.fromEntries(Object.entries(FX).map(([n, u]) => ["fx:" + n, [u, 1]])) };

let ctx = null;
let master = null;
let muted = false;
// the spoken lines (fighter grunts, announcer calls, round calls): the options and title "VOICE" switch turns them off
let voiceOn = true;
let sfxVol = 0.8;
let noiseBuffer = null;

const AC = () => (typeof window > "u" ? null : window.AudioContext || window.webkitAudioContext || null);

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

// the sound effects as a live audio track (for streaming a fight to an online guest)
let streamDest = null;
export function sfxStreamTrack() {
  const c = ensure();
  if (!c || !master || !c.createMediaStreamDestination) {
    return null;
  }
  if (!streamDest) {
    streamDest = c.createMediaStreamDestination();
    master.connect(streamDest);
  }
  return streamDest.stream.getAudioTracks()[0] || null;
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

// ---------- what the game calls ----------
function play(name) {
  const c = ensure();
  if (c) {
    SYNTH[name][1](c.currentTime);
  }
}
// spoken lines are the announcer and round calls; the fighter grunts go through sfxGrunt
const isVoiceClip = (name) => name.startsWith("ann:") || name.startsWith("round");

function playClip(name, fallback) {
  if (!voiceOn && isVoiceClip(name)) {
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
export const sfxSpecial = () => playClip("fx:special", "special");
export const sfxSuper = () => playClip("fx:super", "super");
export const sfxTag = () => play("tag");
export const sfxMeterFull = () => play("meterFull");
export const sfxJump = () => playClip("fx:jump", "jump");
export const sfxLand = () => playClip("fx:land", "land");
// an attack starting: the swing for its kind (light, heavy or kick)
// "special" is the electric charge (Format C's wind-up), the same clip as a special
export const sfxSwing = (kind) => (kind === "special" ? playClip("fx:special") : playClip("fx:swing-" + kind));
// an attack landing: by what it was (kind: kick, grab, throw, special, ult, or a plain punch) and how hard (weight);
// a blocked hit clacks instead
export function sfxImpact(e) {
  if (e.blocked) {
    playClip("fx:block");
  } else if (e.weight === "super") {
    sfxSuper();
  } else if (e.weight === "special" || e.kind === "special") {
    // J.E.D.'s specials squeal like a feedback loop; every other fighter keeps the generic special
    if (e.attacker === "J.E.D.") {
      playClip("fx:jed-special", "special");
    } else {
      sfxSpecial();
    }
  } else if (e.kind === "kick") {
    playClip("fx:kick", "jab");
  } else if (e.kind === "grab") {
    playClip("fx:grab", "jab");
  } else if (e.kind === "throw") {
    playClip("fx:throw", "jab");
  } else if (e.weight === "heavy" || e.kind === "heavy" || e.kind === "ult") {
    playClip("fx:punch-heavy", "jab");
  } else {
    playClip("fx:punch-light", "jab");
  }
}
export const sfxKO = () => playClip("ko", "koSynth");
// one announcer line by name ("player-one", "prepare-yourself", "three", "winner", ...)
export const sfxAnnounce = (name) => playClip("ann:" + name);
// a studio door splintering (the wood break)
export const sfxDoorBreak = () => playClip("fx:door-break");
// Phil's giggle (a synthesized "heh heh heh", assets/audio/fx/giggle.mp3): played when he taunts and when his win line comes up
export const sfxGiggle = () => playClip("fx:giggle");
// Trent's Bassline Dominance: the whip crack, the bass boom, then the two slam thumps (bass-whip.mp3, about 1.9 s)
export const sfxBassWhip = () => playClip("fx:bass-whip");
// round number 1..3; round 3 doubles as the final round until a "final round" clip exists
export const sfxRoundCall = (n) => playClip("round" + Math.min(3, n));

// the grunt of the fighter who took a hit; ko hits keep the knockout sound alone
const gruntNow = {};
export function sfxGrunt(fighterId, weight) {
  const pool = VOICES[fighterId];
  if (!voiceOn || !pool || weight === "ko") {
    return;
  }
  const c = ensure();
  const name = "grunt:" + pool[Math.floor(Math.random() * pool.length)];
  const buf = buffers[name];
  const now = performance.now();
  const prev = gruntNow[fighterId];
  // one grunt per fighter at a time: the newest hit cuts the last grunt short, and two hits in the same instant play once
  if (!c || !master || !buf || (prev && now - prev.t < 60)) {
    return;
  }
  if (prev) {
    try {
      prev.src.stop();
    } catch {
    }
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = CLIPS[name][1] * (weight === "jab" ? 0.7 : 1);
  src.connect(g);
  g.connect(master);
  src.start();
  gruntNow[fighterId] = { src, t: now };
}

// a fighter's ultimate sound, as they unleash it (no entry = silent)
export function sfxUltimate(fighterId) {
  const key = ULT_BY_FIGHTER[fighterId];
  if (key) {
    playClip("ult:" + key);
  }
}

// Stan's Rolling Ruin: the bell on every bounce and every hit
export const sfxBell = () => playClip("ult:bell");

// the voice switch from the title or options menu: off silences grunts, announcer and round calls
export function setVoiceOn(on) {
  voiceOn = on;
}

// player's sound-effect volume from the options menu, 0..1
export function setSfxVolume(v) {
  sfxVol = v;
  if (master && !muted) {
    master.gain.value = 0.5 * sfxVol;
  }
}
