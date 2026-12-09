// Background music: one looping <audio> element, swapped per scene.
// Browsers only start audio after a tap/key press, so a wanted track that
// was blocked starts on the first input anywhere on the page.
import titleTheme from "../../assets/audio/title-theme.mp3";
import lastCoinStanding from "../../assets/audio/last-coin-standing.mp3";

const TRACKS = {
  title: { url: titleTheme, volume: 0.55 },
  // Lefty's stage
  leftys: { url: lastCoinStanding, volume: 0.42 },
};

let el = null;
let current = null;
let muted = false;
let duck = 1;
let rate = 1;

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

function apply() {
  const a = audio();
  if (!a || !current) {
    return;
  }
  a.volume = Math.max(0, Math.min(1, TRACKS[current].volume * duck));
  a.playbackRate = rate;
}

function tryPlay() {
  const a = audio();
  if (!a || !current || muted || !a.paused) {
    return;
  }
  a.play().catch(() => {
  });
}

export function playMusic(name) {
  const a = audio();
  if (!a || !TRACKS[name]) {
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
  const kick = () => tryPlay();
  window.addEventListener("pointerdown", kick, { passive: true });
  window.addEventListener("keydown", kick);
  window.addEventListener("touchstart", kick, { passive: true });
}
