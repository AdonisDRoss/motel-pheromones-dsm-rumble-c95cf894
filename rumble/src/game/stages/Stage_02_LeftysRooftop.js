// Lefty's: the street outside Lefty's Live Music, drawn from one wide painting (2056x765)
// the same way as the Chicken Coop. Fighters stand on the sidewalk; the dumpster lid,
// fire escape, rooftop and the SUV roof are jump-through platforms.
// Hazards live in leftysHazards.js (falling sign, steam vent, live wire, electrified
// fire escape, and Big Earl the bouncer throwing people out of the door).
import { STAGE_H } from "../types";
import leftysBg from "../../assets/stages/leftys-bg.jpg";

const FLOOR_TOP = STAGE_H - 80;
export const LEFTYS_S = 0.4; // world px per painting px (door is a bit taller than a fighter)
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
  ctx.fillStyle = "#120c1c";
  ctx.fillRect(-200, LEFTYS_BG_Y - 200, LEFTYS_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  // above the painting: its top rows stretched upward, fading into night sky
  const top = LEFTYS_BG_Y - SKY_EXT - 60;
  ctx.drawImage(bgImg, 0, 0, iw, Math.round(ih * 0.03), 0, top, PAINT_W, LEFTYS_BG_Y - top + 1);
  const sky = ctx.createLinearGradient(0, top, 0, LEFTYS_BG_Y);
  sky.addColorStop(0, "rgba(10,10,32,1)");
  sky.addColorStop(0.55, "rgba(12,12,36,0.85)");
  sky.addColorStop(1, "rgba(14,14,40,0)");
  ctx.fillStyle = sky;
  ctx.fillRect(-200, top, LEFTYS_W + 400, LEFTYS_BG_Y - top + 1);
  ctx.fillStyle = "rgba(255,255,230,0.55)";
  for (let i = 0; i < 40; i++) {
    // a few fixed stars
    const sx = (i * 197.3) % LEFTYS_W;
    const sy = top + ((i * 71.7) % (SKY_EXT * 0.8));
    ctx.fillRect(sx, sy, i % 5 === 0 ? 1.4 : 0.8, i % 5 === 0 ? 1.4 : 0.8);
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
  minZoom: 1.9,
  maxZoom: 2.3,
  draw: drawStage,
  music: "leftys",
};
