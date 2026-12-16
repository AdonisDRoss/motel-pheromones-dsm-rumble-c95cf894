// The Gym Ring: a boxing gym with a raised ring. Fighters start inside the ring and
// can be knocked off the edge, dropping to the gym floor. The ring ropes are drawn in code.
import { STAGE_H } from "../types";
import arenaBg from "../../assets/stages/arena-bg.webp";

// painting 2048 x 768 drawn at half scale so its width matches the 1024-wide world
export const ARENA_S = 0.5;
const PAINT_W = 2048 * ARENA_S;
const PAINT_H = 768 * ARENA_S;
const FLOOR_TOP = STAGE_H - 80;
// the gym floor in front of the ring sits at painting y 620 and lands on the fighters' floor
export const ARENA_BG_Y = FLOOR_TOP - 620 * ARENA_S;
export const ARENA_W = Math.round(PAINT_W);
// the ring's top surface: fighters stand on the front edge of the deck (painting y 510), not mid-deck, so they don't look like they float
export const RING_TOP = Math.round(ARENA_BG_Y + 510 * ARENA_S);
const RING_LEFT = 250;
const RING_RIGHT = 810;
// ropes run between the front posts (painting x 488 and 1630) at three heights above the canvas
const POST_L = Math.round(488 * ARENA_S);
const POST_R = Math.round(1630 * ARENA_S);
const ROPES = [
  { y: RING_TOP - 16, color: "#d7263d" },
  { y: RING_TOP - 30, color: "#f2f2f2" },
  { y: RING_TOP - 44, color: "#2a6fdb" },
];

const bgImg = typeof Image !== "undefined" ? new Image() : null;
let bgReady = false;
if (bgImg) {
  bgImg.onload = () => {
    bgReady = true;
  };
  bgImg.src = arenaBg;
}

const PLATFORMS = [
  // the gym floor, full width
  { x: 0, y: FLOOR_TOP, w: ARENA_W, h: STAGE_H - FLOOR_TOP, passThrough: false },
  // the ring canvas: fighters stand and fight on it; walking off the edge drops them to the floor, and hold down to drop through it
  { x: RING_LEFT, y: RING_TOP, w: RING_RIGHT - RING_LEFT, h: 16, passThrough: true },
];

function draw(ctx) {
  ctx.fillStyle = "#0b0810";
  ctx.fillRect(-200, -200, ARENA_W + 400, STAGE_H + 400);
  if (!bgReady) {
    return;
  }
  const iw = bgImg.naturalWidth;
  const ih = bgImg.naturalHeight;
  // the top and bottom rows of the painting stretch to fill the space above and below it
  ctx.drawImage(bgImg, 0, 0, iw, 1, 0, 0, ARENA_W, ARENA_BG_Y + 1);
  ctx.drawImage(bgImg, 0, 0, iw, ih, 0, ARENA_BG_Y, PAINT_W, PAINT_H);
  ctx.drawImage(bgImg, 0, ih - 1, iw, 1, 0, ARENA_BG_Y + PAINT_H - 1, ARENA_W, STAGE_H - (ARENA_BG_Y + PAINT_H) + 2);
}

// ropes sit in front of the fighters, so drawing them over the canvas hides nothing important
function drawRopes(ctx) {
  // three per side, drawn between the front posts, with a thin shadow under each
  ctx.lineCap = "round";
  for (const r of ROPES) {
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(POST_L, r.y + 2);
    ctx.lineTo(POST_R, r.y + 2);
    ctx.stroke();
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(POST_L, r.y);
    ctx.lineTo(POST_R, r.y);
    ctx.stroke();
  }
}

export const ARENA_STAGE = {
  id: "arena",
  name: "THE GYM RING",
  worldW: ARENA_W,
  // fighters start inside the ring: painting x 700 (P1) and 1420 (P2)
  spawn: [Math.round(700 * ARENA_S), Math.round(1420 * ARENA_S)],
  // feet line for spawning and round resets: on the ring canvas, not the floor
  spawnFeet: RING_TOP,
  platforms: PLATFORMS,
  platformIndex: { floor: 0, ring: 1 },
  draw,
  drawFront: drawRopes,
  // ropes sit in front of fighters inside the ring; anyone off the ring (or fallen below it) draws over the ropes
  overFront: (f) => f.x < RING_LEFT || f.x > RING_RIGHT || f.y + f.h > RING_TOP + 1,
  music: "arena",
};
