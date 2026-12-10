// Background music, swapped per scene.
//
// Normal: one looping <audio> element.
// TV sound (Options): the song plays inside the same Web Audio engine as the sound
// effects (sfx.js hands us that engine with setMusicEngine), so the phone only ever has
// ONE audio stream open. iPhones sent to a TV over an HDMI adapter garble everything
// (slow, deep, choppy) the moment a second stream starts next to the music.
//
// Browsers only start audio after a tap/key press, so a wanted track that
// was blocked starts on the first input anywhere on the page.
import titleTheme from "../../assets/audio/title-theme.mp3";
import lastCoinStanding from "../../assets/audio/last-coin-standing.mp3";
import oneFinalHit from "../../assets/audio/one-final-hit.mp3";
import skateShedSlam from "../../assets/audio/skate-shed-slam.mp3";

const TRACKS = {
  title: { url: titleTheme, volume: 0.55 },
  // Lefty's stage
  leftys: { url: lastCoinStanding, volume: 0.42 },
  // LMNOP warehouse ("One Final Hit", count-in trimmed off)
  lmnop: { url: oneFinalHit, volume: 0.42 },
  coop: { url: skateShedSlam, volume: 0.42 },
};

let el = null;
let current = null;
let muted = false;
let duck = 1;
let rate = 1;
let userVol = 0.8;

// ---- engine mode (TV sound) ----
let engine = null; // () => AudioContext (creates / resumes it), set by sfx.js
const wa = { ctx: null, src: null, gain: null, track: null, buffers: {}, loading: {} };

function audio() {
  if (!el && typeof Audio !== "undefined") {
    el = new Audio();
    el.loop = true;
    el.preload = "auto";
    // slow-mo bends the pitch down like a tape deck instead of time-stretching
    el.preservesPitch = false;
    el.mozPreservesPitch = false;
    el.webkitPreservesPitch = false;
  }
  return el;
}

const level = () => (current ? Math.max(0, Math.min(1, TRACKS[current].volume * duck * userVol)) : 0);

function apply() {
  if (engine) {
    if (wa.gain) {
      wa.gain.gain.value = level();
    }
    if (wa.src) {
      wa.src.playbackRate.value = rate;
    }
    return;
  }
  const a = audio();
  if (!a || !current) {
    return;
  }
  a.volume = level();
  a.playbackRate = rate;
}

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

function stopEngineSong() {
  if (wa.src) {
    try {
      wa.src.stop();
    } catch {
    }
    wa.src.disconnect();
  }
  wa.src = null;
  wa.track = null;
}

function startEngineSong() {
  const c = engine?.();
  if (!c || !current || muted) {
    return;
  }
  if (wa.ctx !== c) {
    // new engine: decoded songs belong to the old one
    stopEngineSong();
    wa.ctx = c;
    wa.buffers = {};
    wa.loading = {};
    wa.gain = c.createGain();
    wa.gain.connect(c.destination);
  }
  if (wa.src && wa.track === current) {
    return;
  }
  const name = current;
  const buf = wa.buffers[name];
  if (!buf) {
    if (!wa.loading[name]) {
      wa.loading[name] = fetchBytes(TRACKS[name].url).then((ab) => decode(c, ab)).then((b) => {
        if (wa.ctx !== c) {
          return;
        }
        // keep the title theme and the song in use; drop others (a decoded song is big)
        for (const k of Object.keys(wa.buffers)) {
          if (k !== "title" && k !== name) {
            delete wa.buffers[k];
          }
        }
        wa.buffers[name] = b;
        delete wa.loading[name];
        if (current === name) {
          startEngineSong();
        }
      }).catch(() => {
        delete wa.loading[name];
      });
    }
    return;
  }
  stopEngineSong();
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.playbackRate.value = rate;
  src.connect(wa.gain);
  src.start();
  wa.src = src;
  wa.track = name;
  apply();
}

function tryPlay() {
  if (engine) {
    startEngineSong();
    return;
  }
  const a = audio();
  if (!a || !current || muted || !a.paused) {
    return;
  }
  a.play().catch(() => {
  });
}

// sfx.js switches the music into its engine (TV sound) or back to the <audio> element (null)
export function setMusicEngine(getCtx) {
  if (getCtx === engine) {
    return;
  }
  if (getCtx) {
    el?.pause();
  } else {
    stopEngineSong();
    wa.ctx = null;
    wa.gain = null;
    wa.buffers = {};
    wa.loading = {};
  }
  engine = getCtx;
  if (!engine && el && current) {
    // back to the element: pick the song up where it is
    if (el.src !== TRACKS[current].url) {
      el.src = TRACKS[current].url;
    }
  }
  apply();
  tryPlay();
}

export function playMusic(name) {
  if (!TRACKS[name]) {
    return;
  }
  if (engine) {
    if (current !== name) {
      current = name;
      stopEngineSong();
    }
    duck = 1;
    rate = 1;
    apply();
    tryPlay();
    return;
  }
  const a = audio();
  if (!a) {
    return;
  }
  if (current !== name) {
    current = name;
    a.src = TRACKS[name].url;
    a.currentTime = 0;
  }
  duck = 1;
  rate = 1;
  apply();
  tryPlay();
}

export function stopMusic() {
  if (el) {
    el.pause();
  }
  stopEngineSong();
  current = null;
}

// volume multiplier (replays and victory screens sit the music back a bit)
export function setMusicDuck(d) {
  duck = d;
  apply();
}

// playback speed (KO slow-motion drops this)
export function setMusicRate(r) {
  rate = r;
  apply();
}

export function setMusicMuted(m) {
  muted = m;
  if (engine) {
    if (m) {
      stopEngineSong();
    } else {
      tryPlay();
    }
    return;
  }
  if (!el) {
    return;
  }
  if (m) {
    el.pause();
  } else {
    tryPlay();
  }
}

if (typeof window !== "undefined") {
  // Phones only let audio start from a finished tap (touchend / click), not
  // from touchstart or pointerdown, so listen for all of them.
  const kick = () => tryPlay();
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
    window.addEventListener(type, kick, { capture: true, passive: true });
  }
  // test hook: is music actually playing?
  window.__mprMusic = () => ({ track: current, playing: engine ? !!wa.src && wa.track === current : !!el && !el.paused, engine: !!engine });
}

// player's music volume from the options menu, 0..1
export function setMusicVolume(v) {
  userVol = v;
  apply();
}
