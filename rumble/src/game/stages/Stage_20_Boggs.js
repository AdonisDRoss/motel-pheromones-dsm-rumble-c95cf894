// Boggs the Tavern: the back room with the little stage and the band on it, under the hanging lamps and the pool table. Sam's gig.
// The background (boggs-bg.webp, 1024 x 576) has the band already on the stage. The mosh pit is a hazard (boggsHazards.js), drawn
// after the background, so the fans run over the floor in front of the band and the fighters stand over them.
import { STAGE_H, STAGE_W } from "../types";
import boggsBg from "../../assets/stages/boggs-bg.webp";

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

export const BOGGS_STAGE = {
  id: "boggs-tavern",
  name: "BOGGS THE TAVERN",
  worldW: STAGE_W,
  spawn: [260, 760],
  platforms: [{ x: 0, y: FLOOR_TOP, w: STAGE_W, h: 80, passThrough: false }],
  platformIndex: { floor: 0 },
  draw: drawBack,
  // Sam's level: "Hurt Me Plenty" (music.js, boggs)
  music: "boggs",
};
