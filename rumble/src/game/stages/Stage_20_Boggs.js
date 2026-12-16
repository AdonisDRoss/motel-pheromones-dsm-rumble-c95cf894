// Boggs the Tavern: the back room with the little stage and the band on it, under the hanging lamps and the pool table. Sam's gig.
// The background (boggs-bg.webp, 1024 x 576) has the band already on the stage. The mosher is a hazard (boggsHazards.js): he runs
// round the pit in front of the band, and he is drawn between the fighters, so the fighters standing lower on screen draw over him.
import { STAGE_H, STAGE_W } from "../types";
import boggsBg from "../../assets/stages/boggs-bg.webp";
import { boggsOverFront, drawBoggsMosher } from "../boggsHazards";

const FLOOR_TOP = STAGE_H - 80;

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const bgImg = load(boggsBg);

function drawBack(ctx) {
  if (bgImg && bgImg.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, 0, 0, STAGE_W, STAGE_H);
  }
}

// the mosher stands between the fighters: the stage front pass draws him after the fighters behind him and before the ones in front
function drawFront(ctx, camera, hz) {
  drawBoggsMosher(ctx, hz);
}

export const BOGGS_STAGE = {
  id: "boggs-tavern",
  name: "THE TAVERN",
  worldW: STAGE_W,
  // the two fighters start near the walls, so there is room between them (this stage only)
  spawn: [140, 884],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: 80, passThrough: false }],
  platformIndex: { floor: 0 },
  draw: drawBack,
  drawFront,
  // the fighters are drawn 20% bigger here, to match the booths and the room (the band and the mosher are sized to match, cut.py and boggsHazards.js)
  spriteScale: 1.2,
  // a fighter whose feet are lower on screen than the mosher's draws over him (boggsHazards.js)
  overFront: boggsOverFront,
  // Sam's level: "Hurt Me Plenty" (music.js, boggs)
  music: "boggs",
};
