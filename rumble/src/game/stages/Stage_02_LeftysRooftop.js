// Lefty's: the street outside Lefty's Live Music, drawn from one wide painting (2056x765)
// the same way as the Chicken Coop. Fighters stand on the sidewalk; the dumpster lid,
// fire escape, rooftop and the SUV roof are jump-through platforms.
// Hazards live in leftysHazards.js (falling sign, steam vent, live wire, electrified
// fire escape, and Big Earl the bouncer throwing people out of the door).
import { STAGE_H } from "../types";
import leftysBg from "../../assets/stages/leftys-bg.jpg";
// painted night sky that sits above the painting (2056x525, blended into its top edge)
import leftysSky from "../../assets/stages/leftys-sky.jpg";

const FLOOR_TOP = STAGE_H - 80;
export const LEFTYS_S = 0.44; // world px per painting px (door comfortably taller than a fighter)
const PAINT_W = 2056 * LEFTYS_S;
const PAINT_H = 765 * LEFTYS_S;
const FLOOR_PY = 612; // the sidewalk in the painting
export const LEFTYS_BG_Y = FLOOR_TOP - FLOOR_PY * LEFTYS_S;
export const LEFTYS_W = Math.round(PAINT_W);
// extra night sky above the painting so the camera can rise when both fighters are up top
const SKY_EXT = 150;
export const LEFTYS_FLOOR = FLOOR_TOP;
// painting coords -> world coords
export const leftysAt = (px, py) => ({ x: px * LEFTYS_S, y: LEFTYS_BG_Y + py * LEFTYS_S });

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = leftysBg;
}
const skyImg = typeof Image !== "undefined" ? new Image() : null;
if (skyImg) {
  skyImg.src = leftysSky;
}
const SKY_H = 525 * LEFTYS_S;

// [painting x0, x1, y] for each jump-through ledge
const LEDGE = { dumpster: [100, 275, 405], fireEscape: [345, 635, 192], roof: [640, 1455, 92], suv: [1785, 1960, 398] };
const ledge = ([x0, x1, py]) => {
  const a = leftysAt(x0, py);
  return { x: Math.round(a.x), y: Math.round(a.y), w: Math.round((x1 - x0) * LEFTYS_S), h: 12, passThrough: true };
};

export const PLATFORMS = [
  { x: 0, y: FLOOR_TOP, w: LEFTYS_W, h: STAGE_H - FLOOR_TOP, passThrough: false },
  ledge(LEDGE.dumpster),
  ledge(LEDGE.fireEscape),
  ledge(LEDGE.roof),
  ledge(LEDGE.suv),
];

export const PLATFORM_INDEX = { street: 0, floor: 0, dumpster: 1, fireEscape: 2, roof: 3, suv: 4 };

export function drawStage(ctx) {
  ctx.fillStyle = "#0a0a2a";
  ctx.fillRect(-200, LEFTYS_BG_Y - 200, LEFTYS_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  // above the painting: the painted night sky, so the camera can follow fighters up to the roof
  if (skyImg?.complete && skyImg.naturalWidth) {
    ctx.drawImage(skyImg, 0, LEFTYS_BG_Y - SKY_H + 1, PAINT_W, SKY_H);
  }
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, LEFTYS_BG_Y, PAINT_W, PAINT_H);
  // stretch the bottom of the street down past the painting in case the camera peeks below
  const strip = Math.round(ih * 0.04);
  ctx.drawImage(bgImg, 0, ih - strip, iw, strip, 0, LEFTYS_BG_Y + PAINT_H - 1, PAINT_W, STAGE_H - (LEFTYS_BG_Y + PAINT_H) + 40);
}

export const LEFTYS_STAGE = {
  id: "leftys",
  name: "LEFTY'S",
  worldW: LEFTYS_W,
  spawn: [Math.round(650 * LEFTYS_S), Math.round(1100 * LEFTYS_S)],
  platforms: PLATFORMS,
  platformIndex: PLATFORM_INDEX,
  cameraTop: Math.round(LEFTYS_BG_Y - SKY_EXT),
  cameraBottom: Math.round(LEFTYS_BG_Y + PAINT_H) - 2,
  // zoom limits scale with the painting so the framing stays the same
  minZoom: 1.9 * 0.4 / LEFTYS_S,
  maxZoom: 2.3 * 0.4 / LEFTYS_S,
  draw: drawStage,
  music: "leftys",
};
