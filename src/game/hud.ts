import { activeFighter } from "./team";
import { Fighter, METER_MAX, STAGE_W, Team } from "./types";
import { FIGHTER_COLORS } from "./fighter";

/** Street-Fighter style HUD pinned to the top edge. */
export function drawHud(ctx: CanvasRenderingContext2D, p1: Team, p2: Team) {
  const pad = 14;
  const top = 10;
  const portraitSize = 64;
  const centerW = 96;          // round timer / VS plate
  const innerGap = 10;
  const barsTop = top + 6;
  const hpH = 22;
  const grooveH = 12;
  const stackGap = 4;
  const nameH = 14;

  // Compute bar regions
  const leftBarsX = pad + portraitSize + innerGap;
  const rightBarsX = STAGE_W - pad - portraitSize - innerGap;
  const barsAreaW = (STAGE_W - centerW) / 2 - (pad + portraitSize + innerGap) - 8;

  // Backdrop strip across the top
  ctx.save();
  const stripH = portraitSize + 18;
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

  // Portraits
  drawPortrait(ctx, activeFighter(p1), pad, top, portraitSize, "left");
  drawPortrait(ctx, activeFighter(p2), STAGE_W - pad - portraitSize, top, portraitSize, "right");

  // Bars
  drawSideBars(ctx, p1, "left", leftBarsX, barsTop, barsAreaW, hpH, grooveH, stackGap, nameH);
  drawSideBars(ctx, p2, "right", rightBarsX - barsAreaW, barsTop, barsAreaW, hpH, grooveH, stackGap, nameH);

  // Center timer / VS plate
  drawCenterPlate(ctx, STAGE_W / 2, top, centerW, portraitSize);

  // Inactive teammate markers under each portrait
  drawTeammateChips(ctx, p1, pad, top + portraitSize + 4, portraitSize, "left");
  drawTeammateChips(ctx, p2, STAGE_W - pad - portraitSize, top + portraitSize + 4, portraitSize, "right");
}

function drawPortrait(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  x: number, y: number, size: number,
  side: "left" | "right",
) {
  ctx.save();
  // Glow halo when meter full
  if (f.meterFull && !f.ko) {
    const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
    ctx.fillStyle = f.meterKind === "rage"
      ? `hsla(0, 95%, 60%, ${0.3 + 0.4 * pulse})`
      : `hsla(195, 90%, 60%, ${0.3 + 0.4 * pulse})`;
    ctx.fillRect(x - 3, y - 3, size + 6, size + 6);
  }

  ctx.fillStyle = f.ko ? "hsl(0,0%,22%)" : (FIGHTER_COLORS[f.id] ?? f.color);
  ctx.fillRect(x, y, size, size);

  // Inner highlight
  const g = ctx.createLinearGradient(x, y, x, y + size);
  g.addColorStop(0, "hsla(0, 0%, 100%, 0.25)");
  g.addColorStop(1, "hsla(0,0%,0%,0.25)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, size, size);

  // Initials
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.font = "bold 28px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initialsFor(f.id), x + size / 2, y + size / 2);

  // Bold border (yellow arcade frame)
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, size, size);
  ctx.restore();
}

function drawSideBars(
  ctx: CanvasRenderingContext2D,
  team: Team,
  side: "left" | "right",
  x: number, y: number, w: number,
  hpH: number, grooveH: number, gap: number, nameH: number,
) {
  const f = activeFighter(team);

  // Name + side label row
  ctx.save();
  ctx.font = "bold 14px Bangers, Impact, sans-serif";
  ctx.fillStyle = side === "left" ? "hsl(330, 95%, 65%)" : "hsl(200, 90%, 70%)";
  ctx.textAlign = side;
  const nameX = side === "left" ? x : x + w;
  ctx.fillText(`${team.side} · ${f.id.toUpperCase()}`, nameX, y + 10);
  // damage % readout opposite side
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

function drawHpBar(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  side: "left" | "right",
  x: number, y: number, w: number, h: number,
) {
  ctx.save();
  // Track
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.fillRect(x, y, w, h);

  const pct = Math.max(0, f.hp / f.maxHp);
  const fillW = w * pct;
  const fillX = side === "left" ? x + (w - fillW) : x; // both deplete toward center

  // Yellow base (lost-but-recoverable feel)
  ctx.fillStyle = "hsl(48, 95%, 55%)";
  ctx.fillRect(side === "left" ? x : x, y, w, h);

  // Active HP fill
  const fillColor = f.ko
    ? "hsl(0,0%,30%)"
    : pct > 0.5 ? "hsl(120, 80%, 50%)"
    : pct > 0.25 ? "hsl(40, 100%, 55%)"
    : "hsl(0, 95%, 55%)";

  // Gradient for arcade shine
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, fillColor);
  g.addColorStop(0.5, lighten(fillColor, 18));
  g.addColorStop(1, fillColor);
  ctx.fillStyle = g;
  ctx.fillRect(fillX, y, fillW, h);

  // Top gloss strip
  ctx.fillStyle = "hsla(0, 0%, 100%, 0.25)";
  ctx.fillRect(fillX, y + 1, fillW, Math.max(2, h * 0.25));

  // Bold outline
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);

  // Inner divider notches
  ctx.strokeStyle = "hsla(0,0%,0%,0.55)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const nx = x + (w * i) / 4;
    ctx.beginPath();
    ctx.moveTo(nx, y + 2);
    ctx.lineTo(nx, y + h - 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMeterBar(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  side: "left" | "right",
  x: number, y: number, w: number, h: number,
) {
  ctx.save();
  // Track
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

  // Pulse when full
  if (f.meterFull && !f.ko) {
    const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
    ctx.fillStyle = isRage
      ? `hsla(0, 100%, 80%, ${0.2 + 0.3 * pulse})`
      : `hsla(195, 100%, 80%, ${0.2 + 0.3 * pulse})`;
    ctx.fillRect(x, y, w, h);
  }

  // Label
  ctx.font = "bold 9px Bangers, Impact, sans-serif";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.textAlign = side === "left" ? "left" : "right";
  ctx.textBaseline = "middle";
  ctx.fillText(
    isRage ? "RAGE" : "GROOVE",
    side === "left" ? x + 4 : x + w - 4,
    y + h / 2,
  );

  // Outline
  ctx.lineWidth = 2;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawCenterPlate(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, w: number, h: number,
) {
  const x = cx - w / 2;
  const y = top;
  ctx.save();
  // Plate
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "hsl(0,0%,12%)");
  g.addColorStop(1, "hsl(0,0%,4%)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52,100%,55%)";
  ctx.strokeRect(x, y, w, h);

  // VS / round indicator
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 38px Bangers, Impact, sans-serif";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "hsl(0,0%,8%)";
  ctx.strokeText("VS", cx, y + h / 2 - 2);
  ctx.fillStyle = "hsl(52, 100%, 60%)";
  ctx.fillText("VS", cx, y + h / 2 - 2);

  ctx.font = "bold 10px 'Special Elite', monospace";
  ctx.fillStyle = "hsl(45,25%,94%)";
  ctx.fillText("ROUND 1", cx, y + h - 10);
  ctx.restore();
}

function drawTeammateChips(
  ctx: CanvasRenderingContext2D,
  team: Team,
  x: number, y: number, portraitSize: number,
  side: "left" | "right",
) {
  ctx.save();
  const chip = 14;
  const gap = 4;
  const reserves = team.fighters
    .map((f, i) => ({ f, i }))
    .filter((r) => r.i !== team.activeIndex);

  reserves.forEach((r, idx) => {
    const cx = side === "left"
      ? x + idx * (chip + gap)
      : x + portraitSize - chip - idx * (chip + gap);
    ctx.fillStyle = r.f.ko ? "hsl(0,0%,22%)" : (FIGHTER_COLORS[r.f.id] ?? r.f.color);
    ctx.fillRect(cx, y, chip, chip);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "hsl(52,100%,55%)";
    ctx.strokeRect(cx, y, chip, chip);
    ctx.font = "bold 8px Bangers, Impact, sans-serif";
    ctx.fillStyle = "hsl(0,0%,8%)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initialsFor(r.f.id), cx + chip / 2, cx ? y + chip / 2 + 1 : y + chip / 2);

    // tiny HP under chip
    const hpPct = Math.max(0, r.f.hp / r.f.maxHp);
    ctx.fillStyle = "hsla(0,0%,0%,0.6)";
    ctx.fillRect(cx, y + chip + 1, chip, 3);
    ctx.fillStyle = r.f.ko ? "hsl(0,0%,30%)"
      : hpPct > 0.5 ? "hsl(120,80%,50%)"
      : hpPct > 0.25 ? "hsl(40,100%,55%)"
      : "hsl(0,95%,55%)";
    ctx.fillRect(cx, y + chip + 1, chip * hpPct, 3);

    if (r.f.ko) {
      ctx.font = "bold 7px Bangers, Impact, sans-serif";
      ctx.fillStyle = "hsl(0,95%,65%)";
      ctx.fillText("KO", cx + chip / 2, y + chip / 2);
    }
  });
  ctx.restore();
}

function initialsFor(id: string): string {
  if (id === "Stan Lee") return "SL";
  return id[0]?.toUpperCase() ?? "?";
}

/** Lighten an hsl string by N percentage points of L. */
function lighten(hsl: string, dl: number): string {
  const m = hsl.match(/hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)%\s*,\s*(-?\d+(?:\.\d+)?)%\s*\)/);
  if (!m) return hsl;
  const h = parseFloat(m[1]);
  const s = parseFloat(m[2]);
  const l = Math.min(95, Math.max(0, parseFloat(m[3]) + dl));
  return `hsl(${h}, ${s}%, ${l}%)`;
}
