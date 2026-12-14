// Riverboat: a steamboat deck on the Des Moines River at night, under the downtown skyline. J.E.D.'s home ground.
// The background (riverboat-bg.webp, 1344 px wide) is drawn centred, so the 1024 px stage shows its middle. The paddle wheel and
// its splash are hazards (riverboatHazards.js), drawn after the background and before the deck, so the boat covers the lower
// half of the wheel and the bottom of the splash. The deck and cabin (riverboat-deck.webp) are the front layer, with the planks
// starting on the floor line. The hub and the waterline below are set here, and the hazard code reads them.
import { STAGE_H, STAGE_W } from "../types";
import riverboatBg from "../../assets/stages/riverboat-bg.webp";
import riverboatDeck from "../../assets/stages/riverboat-deck.webp";
import { drawRiverboatFront } from "../riverboatHazards";
import { FIGHTER_DROP } from "./riverboatLayout";

// the wheel's hub, the splash's baseline and the cabin door live in riverboatLayout.js, which the hazards read too
export { DOOR_X, WATER_Y, WHEEL_X, WHEEL_Y } from "./riverboatLayout";

const FLOOR_TOP = STAGE_H - 80;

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

// the back layer: the river and the skyline. The wheel and the splash are drawn after it, then the deck (drawFront)
function drawBack(ctx) {
  if (bgImg && bgImg.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, -160, 0, 1344, 576);
  }
}

// the front layer: the deck and the rail, drawn over the wheel and the splash, then the waiter and the spilled tray on the planks
function drawFront(ctx, camera, hz) {
  if (deckImg && deckImg.complete && deckImg.naturalWidth) {
    ctx.drawImage(deckImg, 0, 0, STAGE_W, STAGE_H);
  }
  drawRiverboatFront(ctx, hz);
}

export const RIVERBOAT_STAGE = {
  id: "riverboat",
  name: "RIVERBOAT",
  worldW: STAGE_W,
  // the second fighter starts left of the wheel's reach (x 686 to 1026), so nobody spawns under a paddle
  spawn: [220, 640],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: 80, passThrough: false }],
  platformIndex: { floor: 0 },
  // the hit box stands on the rail's base, and the art is drawn this far lower, so the fighters stand on the planks in front of
  // the rail instead of on the rail's line (the same device the basement uses for its floor)
  spriteDrop: FIGHTER_DROP,
  // the fighters are drawn 15% bigger on this level; their hit boxes stay the same size
  spriteScale: 1.15,
  draw: drawBack,
  drawFront,
  // every fighter draws over the deck, so they stand in front of the rail while the wheel stays behind it
  overFront: () => true,
  // J.E.D.'s level: "Hiho Silver" (music.js, riverboat)
  music: "riverboat",
};
