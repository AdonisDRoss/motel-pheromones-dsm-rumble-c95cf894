// The screen-change prompt: over a fighter standing at a two-part stage's outside edge, a flashing arrow and PRESS TAG.
// Drawn in world px (the camera is already on the context). breakout.js decides when it shows (currentScreenPrompt).
import { WORLD } from "./stages/current";

const FONT = "24px Bangers, Impact, sans-serif";
const YELLOW = "hsl(52 100% 55%)";
const INK = "#0b0b0e";
const FLASH_FRAMES = 8; // the arrow blinks on and off every this many frames
const GAP = 12; // the label keeps this far from the view's edges
const ARROW_W = 16; // the arrow's length
const ARROW_H = 14; // the arrow's height

export function drawScreenPrompt(ctx, f, t) {
  const label = "PRESS TAG";
  ctx.save();
  ctx.font = FONT;
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(label).width;
  // the arrow sits just left of the label, so both keep inside the stage's walls
  const left = WORLD.wallL + GAP + ARROW_W + 8 + tw / 2;
  const right = WORLD.wallR - GAP - tw / 2;
  const cx = Math.max(left, Math.min(right, f.x + f.w / 2));
  const cy = f.y - 60;
  ctx.textAlign = "center";
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.strokeText(label, cx, cy);
  ctx.fillStyle = YELLOW;
  ctx.fillText(label, cx, cy);
  if (Math.floor(t / FLASH_FRAMES) % 2 === 0) {
    // a left-pointing arrow: the way off the edge
    const tip = cx - tw / 2 - 8 - ARROW_W;
    const base = tip + ARROW_W;
    ctx.beginPath();
    ctx.moveTo(tip, cy);
    ctx.lineTo(base, cy - ARROW_H / 2);
    ctx.lineTo(base, cy + ARROW_H / 2);
    ctx.closePath();
    ctx.fillStyle = YELLOW;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();
  }
  ctx.restore();
}
