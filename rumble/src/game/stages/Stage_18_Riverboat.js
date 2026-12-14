// Riverboat: a steamboat deck on the Des Moines River at night, under the downtown skyline. J.E.D.'s home ground.
// The background (riverboat-bg.webp, 1344 px wide) is drawn centred, so the 1024 px stage shows its middle. The deck and cabin
// (riverboat-deck.webp) sit over it, with the planks starting on the floor line. The paddle wheel and its splash are hazards
// (riverboatHazards.js); the hub and the waterline below are set here, and the hazard code reads them.
import { STAGE_H, STAGE_W } from "../types";
import riverboatBg from "../../assets/stages/riverboat-bg.webp";
import riverboatDeck from "../../assets/stages/riverboat-deck.webp";

const FLOOR_TOP = STAGE_H - 80;

// the paddle wheel's hub: above the rail, at the right edge (the wheel is 240 px across, so it reaches x 756 to 996)
export const WHEEL_X = 876;
export const WHEEL_Y = 392;
// the river surface behind the rail: the splash's baseline. It is above the deck, so the splash never sits on the planks.
export const WATER_Y = 440;

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const bgImg = load(riverboatBg);
const deckImg = load(riverboatDeck);

function draw(ctx) {
  if (bgImg && bgImg.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, -160, 0, 1344, 576);
  }
  if (deckImg && deckImg.complete && deckImg.naturalWidth) {
    ctx.drawImage(deckImg, 0, 0, STAGE_W, STAGE_H);
  }
}

export const RIVERBOAT_STAGE = {
  id: "riverboat",
  name: "RIVERBOAT",
  worldW: STAGE_W,
  // the second fighter starts left of the wheel's reach (x 756 to 996), so nobody spawns under a paddle
  spawn: [220, 680],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: 80, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  // no riverboat track yet: this borrows the train's, to be swapped when the level has its own
  music: "trainDowntown",
};
