// A speech bubble over a fighter's head, drawn in world px (the camera is already on the context). The text wraps onto a few lines.
import { STAGE_W } from "./types";

const FONT = "24px Bangers, Impact, sans-serif";
const MAX_W = 300; // the widest the text may run before it wraps
const LINE_H = 28;
const PAD_X = 16;
const PAD_Y = 12;

function wrap(ctx, text, maxW) {
  const lines = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(next).width > maxW) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) {
    lines.push(cur);
  }
  return lines;
}

// the bubble sits above (x, y) with its tail pointing down to it; pop (0 to 1) scales it in
export function drawSpeechBubble(ctx, x, y, text, pop = 1) {
  ctx.save();
  ctx.font = FONT;
  const lines = wrap(ctx, text, MAX_W);
  const bw = Math.max(120, Math.max(...lines.map((l) => ctx.measureText(l).width)) + PAD_X * 2);
  const bh = lines.length * LINE_H + PAD_Y * 2;
  const bx = Math.max(12, Math.min(STAGE_W - bw - 12, x - bw / 2));
  const by = Math.max(24, y - bh - 18);
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.translate(-x, -y);
  ctx.fillStyle = "#fffdf2";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 16);
  ctx.fill();
  ctx.stroke();
  // the tail, down to the fighter's head
  const tx = Math.max(bx + 20, Math.min(bx + bw - 20, x));
  ctx.beginPath();
  ctx.moveTo(tx - 9, by + bh - 2);
  ctx.lineTo(x, y - 4);
  ctx.lineTo(tx + 9, by + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  lines.forEach((l, i) => {
    ctx.fillText(l, bx + bw / 2, by + PAD_Y + LINE_H * (i + 0.8));
  });
  ctx.restore();
}
