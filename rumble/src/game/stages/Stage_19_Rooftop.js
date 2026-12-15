// Trent's level: the rooftop above downtown, drawn from one painting (1493x640) at 1:1 so the water tower
// is about a fighter's height. The roof deck is the floor (no ledges); the AC blower and the live wire are in rooftopHazards.js.
import { STAGE_H } from "../types";
import rooftopBg from "../../assets/stages/rooftop-bg.jpg";
import { PLATFORMS, PLATFORM_INDEX } from "./current";

const ROOF_W = 1493;
const ROOF_H = 640;
// painting y 540 is the roof deck; the default floor is STAGE_H - 80
const DECK_PY = 540;
const FLOOR_TOP = STAGE_H - 80;
const BG_Y = FLOOR_TOP - DECK_PY;
// the painting's top edge sits above the screen; the sky above it is filled dark navy so the camera can rise
const SKY_TOP = -200;

const bgImg = typeof Image !== "undefined" ? new Image() : null;
if (bgImg) {
  bgImg.src = rooftopBg;
}

function drawStage(ctx) {
  ctx.fillStyle = "#0b1426";
  ctx.fillRect(0, SKY_TOP, ROOF_W, BG_Y - SKY_TOP + 1);
  if (bgImg?.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, 0, BG_Y, ROOF_W, ROOF_H);
  }
}

export const ROOFTOP_STAGE = {
  id: "rooftop",
  name: "THE ROOFTOP",
  worldW: ROOF_W,
  spawn: [260, 1200],
  platforms: PLATFORMS,
  platformIndex: PLATFORM_INDEX,
  cameraTop: SKY_TOP,
  cameraBottom: BG_Y + ROOF_H - 2,
  draw: drawStage,
  music: "rooftop",
};
