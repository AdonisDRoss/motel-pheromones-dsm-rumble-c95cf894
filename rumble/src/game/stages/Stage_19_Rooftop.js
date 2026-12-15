// Trent's level: the rooftop above downtown, drawn from one painting (1493x640) at 1:1 so the water tower
// is about a fighter's height. The roof deck is the floor (no ledges); the AC blower and the live wire are in rooftopHazards.js.
import { STAGE_H } from "../types";
import rooftopBg from "../../assets/stages/rooftop-bg.jpg";

const ROOF_W = 1493;
const ROOF_H = 640;
// painting y 540 is the roof deck; the default floor is STAGE_H - 80
const DECK_PY = 584; // the roof's front lip (the concrete edge in the painting): the floor line
const FLOOR_TOP = STAGE_H - 80;
const BG_Y = FLOOR_TOP - DECK_PY;
// the painting's top edge sits above the screen; the sky above it is filled dark navy so the camera can rise
const SKY_TOP = -200;
// the bottom of the screen below the painting is the lip stretched down
const FILL_BOTTOM = 600;
// the roof deck is the floor, from the left edge to the right wall. Its own array: setStage copies the list in place
const ROOF_PLATFORMS = [{ x: 0, y: STAGE_H - 80, w: ROOF_W, h: 80, passThrough: false }];
const ROOF_PLATFORM_INDEX = { floor: 0 };

const bgImg = typeof Image !== "undefined" ? new Image() : null;
if (bgImg) {
  bgImg.src = rooftopBg;
}

function drawStage(ctx) {
  ctx.fillStyle = "#0b1426";
  ctx.fillRect(0, SKY_TOP, ROOF_W, BG_Y - SKY_TOP + 1);
  if (bgImg?.complete && bgImg.naturalWidth) {
    ctx.drawImage(bgImg, 0, BG_Y, ROOF_W, ROOF_H);
    // the lip, stretched down past the painting
    ctx.drawImage(bgImg, 0, ROOF_H - 24, ROOF_W, 24, 0, BG_Y + ROOF_H, ROOF_W, FILL_BOTTOM - (BG_Y + ROOF_H));
  }
}

export const ROOFTOP_STAGE = {
  id: "rooftop",
  name: "THE ROOFTOP",
  worldW: ROOF_W,
  spawn: [260, 1200],
  platforms: ROOF_PLATFORMS,
  platformIndex: ROOF_PLATFORM_INDEX,
  cameraTop: SKY_TOP,
  cameraBottom: FILL_BOTTOM,
  // the left edge drops: a fighter the AC blows past it falls
  edgeDrop: true,
  // the fighters are a bit bigger on this roof (the hit boxes don't change)
  spriteScale: 1.2,
  draw: drawStage,
  music: "rooftop",
};
