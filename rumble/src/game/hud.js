import { FIGHTER_COLORS } from "./fighter";
import { activeFighter } from "./team";
import { METER_MAX, STAGE_W } from "./types";
import { PORTRAIT_ART } from "./sprites/manifest";

// face photos, loaded once; fighters without one keep their initials tile
const faceCache = {};
function faceFor(id) {
  const url = PORTRAIT_ART[id];
  if (!url || typeof Image === "undefined") {
    return null;
  }
  if (!faceCache[id]) {
    faceCache[id] = new Image();
    faceCache[id].src = url;
  }
  const img = faceCache[id];
  return img.complete && img.naturalWidth ? img : null;
}

// photo (or initials) clipped to a square; greyed out when KO'd
function drawFace(ctx, f, x, y, size, fontPx) {
  const img = faceFor(f.id);
  if (img) {
    ctx.drawImage(img, x, y, size, size);
    if (f.ko) {
      ctx.fillStyle = "hsla(0, 0%, 10%, 0.65)";
      ctx.fillRect(x, y, size, size);
    }
    return;
  }
  ctx.fillStyle = f.ko ? "hsl(0,0%,22%)" : FIGHTER_COLORS[f.id] ?? f.color;
  ctx.fillRect(x, y, size, size);
  const g = ctx.createLinearGradient(x, y, x, y + size);
  g.addColorStop(0, "hsla(0, 0%, 100%, 0.25)");
  g.addColorStop(1, "hsla(0,0%,0%,0.25)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.font = `bold ${fontPx}px Bangers, Impact, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initialsFor(f.id), x + size / 2, y + size / 2 + 1);
}

export function drawHud(ctx, p1, p2, timeSec = null, round = 1, wins = null) {
  const rightBarsX = STAGE_W - 14 - 64 - 10;
  const barsAreaW = (STAGE_W - 96) / 2 - 88 - 8;
  ctx.save();
  const stripH = 82;
  const grad = ctx.createLinearGradient(0, 0, 0, stripH);
  grad.addColorStop(0, "hsla(0,0%,0%,0.85)");
  grad.addColorStop(1, "hsla(0,0%,0%,0.55)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, stripH);
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, stripH);
  ctx.lineTo(STAGE_W, stripH);
  ctx.stroke();
  ctx.restore();
  drawPortrait(ctx, activeFighter(p1), 14, 10, 64, "left");
  drawPortrait(ctx, activeFighter(p2), STAGE_W - 14 - 64, 10, 64, "right");
  drawSideBars(ctx, p1, "left", 88, 16, barsAreaW, 22, 12, 4, 14);
  drawSideBars(ctx, p2, "right", rightBarsX - barsAreaW, 16, barsAreaW, 22, 12, 4, 14);
  drawCenterPlate(ctx, STAGE_W / 2, 10, 96, 64, timeSec, round);
  drawTeammateChips(ctx, p1, 14, 78, 64, "left");
  drawTeammateChips(ctx, p2, STAGE_W - 14 - 64, 78, 64, "right");
  if (wins) {
    drawRoundDots(ctx, wins.P1, "left", 88 + 7, 76);
    drawRoundDots(ctx, wins.P2, "right", rightBarsX - 7, 76);
  }
}

// three small dots under each side's bars: grey = round not won yet, pink = round won
function drawRoundDots(ctx, won, side, x, y) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const cx = side === "left" ? x + i * 15 : x - i * 15;
    ctx.beginPath();
    ctx.arc(cx, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? "hsl(330, 95%, 62%)" : "hsl(0, 0%, 42%)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = i < won ? "hsl(330, 100%, 82%)" : "hsl(0, 0%, 18%)";
    ctx.stroke();
    if (i < won) {
      ctx.fillStyle = "hsla(0, 0%, 100%, 0.55)";
      ctx.beginPath();
      ctx.arc(cx - 1.5, y - 1.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPortrait(ctx, f, x, y, size, side) {
  ctx.save();
  if (f.meterFull && !f.ko) {
    const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
    ctx.fillStyle = f.meterKind === "rage" ? `hsla(0, 95%, 60%, ${0.3 + 0.4 * pulse})` : `hsla(195, 90%, 60%, ${0.3 + 0.4 * pulse})`;
    ctx.fillRect(x - 3, y - 3, size + 6, size + 6);
  }
  drawFace(ctx, f, x, y, size, 28);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, size, size);
  ctx.restore();
}

function drawSideBars(ctx, team, side, x, y, w, hpH, grooveH, gap, nameH) {
  const f = activeFighter(team);
  ctx.save();
  ctx.font = "bold 14px Bangers, Impact, sans-serif";
  ctx.fillStyle = side === "left" ? "hsl(330, 95%, 65%)" : "hsl(200, 90%, 70%)";
  ctx.textAlign = side;
  const nameX = side === "left" ? x : x + w;
  ctx.fillText(`${team.side} \xB7 ${(f.displayName ?? f.id).toUpperCase()}`, nameX, y + 10);
  ctx.font = "bold 12px 'Special Elite', monospace";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.textAlign = side === "left" ? "right" : "left";
  const dmgX = side === "left" ? x + w : x;
  ctx.fillText(`${Math.floor(f.damage)}%`, dmgX, y + 10);
  ctx.restore();
  const hpY = y + nameH + 2;
  drawHpBar(ctx, f, side, x, hpY, w, hpH);
  const grooveY = hpY + hpH + gap;
  drawMeterBar(ctx, f, side, x, grooveY, w, grooveH);
}

// the health layers, bottom to top: red, yellow, green, and blue for a fighter with a fourth layer (Halvorsen)
export const HP_LAYER_COLORS = ["hsl(0, 85%, 45%)", "hsl(50, 100%, 52%)", "hsl(120, 80%, 45%)", "hsl(225, 90%, 58%)"];

// which layer the health is in (0 is the bottom one), and how full that layer is, 0 to 1. Each layer is an equal share of the bar.
export function hpLayerFill(pct, layers) {
  const scaled = Math.max(0, Math.min(1, pct)) * layers;
  const layer = Math.min(layers - 1, Math.max(0, Math.ceil(scaled) - 1));
  return { layer, top: scaled - layer };
}

export function drawHpBar(ctx, f, side, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.fillRect(x, y, w, h);
  const pct = Math.max(0, f.hp / f.maxHp);
  const fillW = w * pct;
  const fillX = side === "left" ? x + (w - fillW) : x;
  // layered bar: blue (Halvorsen only) drains to green, green to yellow, yellow to red, red to empty; empty = KO
  const { layer, top } = hpLayerFill(pct, f.hpLayers ?? 3);
  ctx.fillStyle = layer > 0 ? HP_LAYER_COLORS[layer - 1] : "hsl(0,0%,8%)";
  ctx.fillRect(x, y, w, h);
  const fillColor = f.ko ? "hsl(0,0%,30%)" : HP_LAYER_COLORS[layer];
  const fillW2 = w * top;
  const fillX2 = side === "left" ? x + (w - fillW2) : x;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, fillColor);
  g.addColorStop(0.5, lighten(fillColor, 18));
  g.addColorStop(1, fillColor);
  ctx.fillStyle = g;
  ctx.fillRect(fillX2, y, fillW2, h);
  ctx.fillStyle = "hsla(0, 0%, 100%, 0.25)";
  ctx.fillRect(fillX2, y + 1, fillW2, Math.max(2, h * 0.25));
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = "hsla(0,0%,0%,0.55)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const nx = x + w * i / 4;
    ctx.beginPath();
    ctx.moveTo(nx, y + 2);
    ctx.lineTo(nx, y + h - 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMeterBar(ctx, f, side, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "hsl(0,0%,10%)";
  ctx.fillRect(x, y, w, h);
  const pct = Math.max(0, Math.min(1, f.meter / METER_MAX));
  const fillW = w * pct;
  const fillX = side === "left" ? x : x + (w - fillW);
  const isRage = f.meterKind === "rage";
  const base = isRage ? "hsl(0, 90%, 55%)" : "hsl(195, 95%, 55%)";
  const top = isRage ? "hsl(15, 100%, 70%)" : "hsl(195, 100%, 75%)";
  if (!f.ko && fillW > 0) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top);
    g.addColorStop(1, base);
    ctx.fillStyle = g;
    ctx.fillRect(fillX, y, fillW, h);
  }
  if (f.meterFull && !f.ko) {
    const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
    ctx.fillStyle = isRage ? `hsla(0, 100%, 80%, ${0.2 + 0.3 * pulse})` : `hsla(195, 100%, 80%, ${0.2 + 0.3 * pulse})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.font = "bold 9px Bangers, Impact, sans-serif";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.textAlign = side === "left" ? "left" : "right";
  ctx.textBaseline = "middle";
  ctx.fillText(isRage ? "RAGE" : "GROOVE", side === "left" ? x + 4 : x + w - 4, y + h / 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawCenterPlate(ctx, cx, top, w, h, timeSec, round = 1) {
  const x = cx - w / 2;
  const y = top;
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "hsl(0,0%,12%)");
  g.addColorStop(1, "hsl(0,0%,4%)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 38px Bangers, Impact, sans-serif";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "hsl(0,0%,8%)";
  const a = timeSec === null ? "\u221E" : `${Math.floor(timeSec / 60)}:${String(timeSec % 60).padStart(2, "0")}`;
  ctx.strokeText(a, cx, y + h / 2 - 2);
  ctx.fillStyle = timeSec !== null && timeSec <= 10 ? "hsl(0, 95%, 62%)" : "hsl(52, 100%, 60%)";
  ctx.fillText(a, cx, y + h / 2 - 2);
  ctx.font = "bold 10px 'Special Elite', monospace";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.fillText(`ROUND ${round}`, cx, y + h - 10);
  ctx.restore();
}

function drawTeammateChips(ctx, team, x, y, portraitSize, side) {
  ctx.save();
  const chip = 20;
  const gap = 4;
  team.fighters.map((f, i) => ({ f, i })).filter((r) => r.i !== team.activeIndex).forEach((r, idx) => {
    const cx = side === "left" ? x + idx * (chip + gap) : x + portraitSize - chip - idx * (chip + gap);
    drawFace(ctx, r.f, cx, y, chip, 8);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "hsl(52,100%,55%)";
    ctx.strokeRect(cx, y, chip, chip);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const hpPct = Math.max(0, r.f.hp / r.f.maxHp);
    ctx.fillStyle = "hsla(0,0%,0%,0.6)";
    const ct = hpPct > 2 / 3 ? 2 : hpPct > 1 / 3 ? 1 : 0;
    const CT = ["hsl(0,85%,45%)", "hsl(50,100%,52%)", "hsl(120,80%,45%)"];
    ctx.fillStyle = ct > 0 ? CT[ct - 1] : "hsl(0,0%,8%)";
    ctx.fillRect(cx, y + chip + 1, chip, 3);
    ctx.fillStyle = r.f.ko ? "hsl(0,0%,30%)" : CT[ct];
    ctx.fillRect(cx, y + chip + 1, chip * (hpPct - ct / 3) * 3, 3);
    if (r.f.ko) {
      ctx.font = "bold 7px Bangers, Impact, sans-serif";
      ctx.fillStyle = "hsl(0,95%,65%)";
      ctx.fillText("KO", cx + chip / 2, y + chip / 2);
    }
  });
  ctx.restore();
}

function initialsFor(id) {
  return id === "Stan Lee" ? "SL" : id[0]?.toUpperCase() ?? "?";
}

function lighten(hsl, dl) {
  const m = hsl.match(/hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)%\s*,\s*(-?\d+(?:\.\d+)?)%\s*\)/);
  if (!m) {
    return hsl;
  }
  const h = parseFloat(m[1]);
  const s = parseFloat(m[2]);
  const l = Math.min(95, Math.max(0, parseFloat(m[3]) + dl));
  return `hsl(${h}, ${s}%, ${l}%)`;
}
