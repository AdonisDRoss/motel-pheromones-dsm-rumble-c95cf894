// Background music: one looping <audio> element, swapped per scene.
// Browsers only start audio after a tap/key press, so a wanted track that
// was blocked starts on the first input anywhere on the page.
import titleTheme from "../../assets/audio/title-theme.mp3";
import versusIntro from "../../assets/audio/versus-intro.mp3";
import lastCoinStanding from "../../assets/audio/last-coin-standing.mp3";
import leftysCecil from "../../assets/audio/leftys-cecil.mp3";
import rooftopChase from "../../assets/audio/rooftop-chase.mp3";
import donnySwagger from "../../assets/audio/donny-swagger.mp3";
import jacksonBossfight from "../../assets/audio/jackson-bossfight.mp3";
import oneFinalHit from "../../assets/audio/one-final-hit.mp3";
import skateShedSlam from "../../assets/audio/skate-shed-slam.mp3";
import victoryAtDaybreak from "../../assets/audio/victory-at-daybreak.mp3";
import bridgeTheme from "../../assets/audio/bridge-theme.mp3";
import streetLogic from "../../assets/audio/street-logic.mp3";
import chinatown from "../../assets/audio/chinatown.mp3";
import crestwoodDowntown from "../../assets/audio/crestwood-downtown.mp3";
import pawnChase from "../../assets/audio/pawn-chase.mp3";
import trainBravado from "../../assets/audio/train-bravado.mp3";
import cumAndStayTheme from "../../assets/audio/cum-and-stay.mp3";
import riverboatSunset from "../../assets/audio/riverboat-sunset.mp3";
import stadiumPower from "../../assets/audio/arena-power.mp3";
import boggsTavern from "../../assets/audio/boggs-tavern.mp3";
import gauntletRush from "../../assets/audio/gauntlet-rush.mp3";

const TRACKS = {
  title: { url: titleTheme, volume: 0.55 },
  // the gauntlet, while it is spectated: the "Rush" soundtrack
  gauntlet: { url: gauntletRush, volume: 0.42 },
  // versus intro (stage preview, VS, slams, taunts)
  intro: { url: versusIntro, volume: 0.5 },
  // Lefty's out front (the rooftop)
  leftys: { url: lastCoinStanding, volume: 0.42 },
  // Trent's rooftop (a 24 second loop)
  rooftop: { url: rooftopChase, volume: 0.42 },
  // Lefty's inside (the bar) and the alley: the Cecil master, with its spoken intro cut
  leftysInside: { url: leftysCecil, volume: 0.42 },
  // Donny's bar (Lefty's inside): "Swagger". Its master runs about 1 dB hotter than the Cecil one, so the volume is set lower to match
  donny: { url: donnySwagger, volume: 0.37 },
  // Jackson's stage (the Skywalk): "Bossfight". Its master runs about 4.5 dB hotter than the others, so the volume is set much lower to match
  jackson: { url: jacksonBossfight, volume: 0.22 },
  // boss fights (Halvorsen, the final boss, on the Rider Way Bridge): the same "Bossfight" track, at the same level
  boss: { url: jacksonBossfight, volume: 0.22 },
  // LMNOP warehouse ("One Final Hit", count-in trimmed off)
  lmnop: { url: oneFinalHit, volume: 0.42 },
  // Cum and Stay (the gas station forecourt): the upbeat punk loop, 150 BPM
  cumAndStay: { url: cumAndStayTheme, volume: 0.42 },
  coop: { url: skateShedSlam, volume: 0.42 },
  // Don Yeti's Stadium ("Power", an 83 s loop, about 7 dB hotter than the others so the volume is set lower to match)
  stadium: { url: stadiumPower, volume: 0.19 },
  // The Gym Ring
  arena: { url: victoryAtDaybreak, volume: 0.42 },
  // Rider Way Bridge
  bridge: { url: bridgeTheme, volume: 0.42 },
  // The Basement Party
  basement: { url: streetLogic, volume: 0.42 },
  // The Dojo (training and every mode that picks it)
  dojo: { url: chinatown, volume: 0.42 },
  // Crestwood Studios and the lot: "Downtown Pulse"
  crestwood: { url: crestwoodDowntown, volume: 0.42 },
  // the pawn shop and the apartment above it (the floor breaks between them): "Chase"
  pawnApartment: { url: pawnChase, volume: 0.42 },
  // the downtown train (Stage_16), the fight game loop "Bravado". Its master measures about 1 dB quieter than Downtown Pulse, so the volume is set a touch higher to match
  trainDowntown: { url: trainBravado, volume: 0.48 },
  // the riverboat (Stage_18, J.E.D.'s level): "Hiho Silver", the end of an old film, cut to a 45 s loop (five 9 s repeats, a crossfaded seam). Its master measures about 1 dB quieter than Downtown Pulse, so the volume is set a touch higher to match
  riverboat: { url: riverboatSunset, volume: 0.48 },
  // Boggs the Tavern (Sam's gig): "Hurt Me Plenty", the 50 s loop as uploaded. Its master measures about 14 LUFS, so the default level is used
  boggs: { url: boggsTavern, volume: 0.42 },
};

let el = null;
let current = null;
let muted = false;
let duck = 1;
let rate = 1;
let userVol = 0.8;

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
  a.volume = Math.max(0, Math.min(1, TRACKS[current].volume * duck * userVol));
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

const musicListeners = new Set();
export function onMusicChange(fn) {
  musicListeners.add(fn);
  return () => musicListeners.delete(fn);
}

export function playMusic(name) {
  musicListeners.forEach((fn) => fn(name));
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
  // Phones only let audio start from a finished tap (touchend / click), not
  // from touchstart or pointerdown, so listen for all of them.
  const kick = () => tryPlay();
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
    window.addEventListener(type, kick, { capture: true, passive: true });
  }
  // test hook: is music actually playing?
  window.__mprMusic = () => ({ track: current, playing: !!el && !el.paused });
}

// player's music volume from the options menu, 0..1
export function setMusicVolume(v) {
  userVol = v;
  apply();
}
