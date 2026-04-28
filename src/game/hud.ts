import { activeFighter } from "./team";
import { Fighter, METER_BARS, METER_MAX, STAGE_W, Team } from "./types";
import { FIGHTER_COLORS } from "./fighter";

/** Draw both teams' HUDs at the top of the canvas. */
export function drawHud(ctx: CanvasRenderingContext2D, p1: Team, p2: Team) {
  drawTeamHud(ctx, p1, "left");
  drawTeamHud(ctx, p2, "right");

  // Center "VS"
  ctx.save();
  ctx.font = "bold 28px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "hsl(0,0%,8%)";
  ctx.strokeText("VS", STAGE_W / 2, 42);
  ctx.fillStyle = "hsl(52, 100%, 60%)";
  ctx.fillText("VS", STAGE_W / 2, 42);
  ctx.restore();
}

function drawTeamHud(ctx: CanvasRenderingContext2D, team: Team, side: "left" | "right") {
  const margin = 18;
  const panelW = 380;
  const panelH = 110;
  const x = side === "left" ? margin : STAGE_W - margin - panelW;
  const y = 12;

  ctx.save();
  // Panel
  ctx.fillStyle = "hsla(0,0%,0%,0.78)";
  roundedFill(ctx, x, y, panelW, panelH, 8);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "hsl(52, 100%, 55%)";
  roundedStroke(ctx, x, y, panelW, panelH, 8);

  // Side label
  ctx.font = "bold 16px Bangers, Impact, sans-serif";
  ctx.fillStyle = side === "left" ? "hsl(330, 95%, 62%)" : "hsl(200, 90%, 65%)";
  ctx.textAlign = side === "left" ? "left" : "right";
  ctx.fillText(team.side, side === "left" ? x + 10 : x + panelW - 10, y + 18);

  // 3 portrait + HP bar rows
  const slotH = 26;
  const slotsTop = y + 26;
  const portraitW = 32;
  const barLeft = side === "left" ? x + 10 + portraitW + 8 : x + 10;
  const barRight = side === "left" ? x + panelW - 10 : x + panelW - 10 - portraitW - 8;
  const barW = barRight - barLeft;

  team.fighters.forEach((f, i) => {
    const rowY = slotsTop + i * (slotH + 2);
    const isActive = i === team.activeIndex;
    // Portrait chip
    const px = side === "left" ? x + 10 : x + panelW - 10 - portraitW;

    // Full-meter glow halo behind portrait
    if (f.meterFull && !f.ko) {
      const pulse = 0.6 + 0.4 * Math.sin(f.glowPhase);
      const halo = f.meterKind === "rage"
        ? `hsla(0, 95%, 60%, ${0.25 + 0.35 * pulse})`
        : `hsla(195, 90%, 60%, ${0.25 + 0.35 * pulse})`;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px + portraitW / 2, rowY + slotH / 2, portraitW * (0.85 + 0.15 * pulse), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = f.ko ? "hsl(0, 0%, 25%)" : (FIGHTER_COLORS[f.id] ?? f.color);
    ctx.fillRect(px, rowY, portraitW, slotH);
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.strokeStyle = isActive ? "hsl(52, 100%, 60%)" : "hsl(0, 0%, 100%)";
    ctx.strokeRect(px, rowY, portraitW, slotH);
    ctx.font = "bold 10px Bangers, Impact, sans-serif";
    ctx.fillStyle = "hsl(0,0%,8%)";
    ctx.textAlign = "center";
    ctx.fillText(initialsFor(f.id), px + portraitW / 2, rowY + 14);
    // tiny meter-kind tag under portrait initials
    ctx.font = "bold 8px 'Special Elite', monospace";
    ctx.fillStyle = f.meterKind === "rage" ? "hsl(0, 95%, 35%)" : "hsl(200, 90%, 28%)";
    ctx.fillText(f.meterKind === "rage" ? "RGE" : "GRV", px + portraitW / 2, rowY + 24);

    // HP bar
    const hpPct = Math.max(0, f.hp / f.maxHp);
    const hpY = rowY + 2;
    const hpH = 10;
    ctx.fillStyle = "hsla(0,0%,100%,0.12)";
    ctx.fillRect(barLeft, hpY, barW, hpH);
    ctx.fillStyle = f.ko
      ? "hsl(0, 0%, 30%)"
      : hpPct > 0.5
      ? "hsl(90, 80%, 55%)"
      : hpPct > 0.25
      ? "hsl(52, 100%, 55%)"
      : "hsl(0, 95%, 55%)";
    ctx.fillRect(barLeft, hpY, barW * hpPct, hpH);
    ctx.lineWidth = 1;
    ctx.strokeStyle = isActive ? "hsl(52, 100%, 60%)" : "hsla(255,255,255,0.4)";
    ctx.strokeRect(barLeft, hpY, barW, hpH);

    // Meter bar (under HP) — 4 segments
    drawMeterBar(ctx, f, isActive, barLeft, hpY + hpH + 2, barW, 10);

    if (f.ko) {
      ctx.font = "bold 10px Bangers, Impact, sans-serif";
      ctx.fillStyle = "hsl(0, 95%, 65%)";
      ctx.textAlign = "center";
      ctx.fillText("K.O.", barLeft + barW / 2, rowY + 18);
    }
  });

  // Active fighter damage % readout
  const af = activeFighter(team);
  ctx.font = "bold 14px Bangers, Impact, sans-serif";
  ctx.fillStyle = "hsl(45, 25%, 94%)";
  ctx.textAlign = side === "left" ? "right" : "left";
  const dmgX = side === "left" ? x + panelW - 10 : x + 10;
  ctx.fillText(
    `${af.id.toUpperCase()}  ${Math.floor(af.damage)}%`,
    dmgX,
    y + 18,
  );

  ctx.restore();
}

function drawMeterBar(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  isActive: boolean,
  x: number, y: number, w: number, h: number,
) {
  const pct = Math.max(0, Math.min(1, f.meter / METER_MAX));
  const filledBars = pct * METER_BARS;
  const segGap = 2;
  const segW = (w - segGap * (METER_BARS - 1)) / METER_BARS;

  const isRage = f.meterKind === "rage";
  const baseColor = isRage ? "hsl(0, 90%, 55%)" : "hsl(195, 95%, 55%)";
  const dimColor = isRage ? "hsla(0, 80%, 45%, 0.5)" : "hsla(195, 80%, 50%, 0.5)";
  const trackColor = "hsla(255,255,255,0.08)";
  const borderColor = isActive ? "hsla(255,255,255,0.85)" : "hsla(255,255,255,0.35)";

  for (let i = 0; i < METER_BARS; i++) {
    const sx = x + i * (segW + segGap);
    // track
    ctx.fillStyle = trackColor;
    ctx.fillRect(sx, y, segW, h);

    // fill (handle partial last segment)
    const fillAmt = Math.max(0, Math.min(1, filledBars - i));
    if (fillAmt > 0 && !f.ko) {
      ctx.fillStyle = isActive ? baseColor : dimColor;
      ctx.fillRect(sx, y, segW * fillAmt, h);
    }

    ctx.lineWidth = 1;
    ctx.strokeStyle = borderColor;
    ctx.strokeRect(sx, y, segW, h);
  }

  // Full-meter pulse stripe overlay
  if (f.meterFull && !f.ko) {
    const pulse = 0.5 + 0.5 * Math.sin(f.glowPhase);
    ctx.fillStyle = isRage
      ? `hsla(0, 100%, 75%, ${0.15 + 0.25 * pulse})`
      : `hsla(195, 100%, 75%, ${0.15 + 0.25 * pulse})`;
    ctx.fillRect(x, y, w, h);
    // "FULL" tag
    ctx.font = "bold 9px Bangers, Impact, sans-serif";
    ctx.fillStyle = isRage ? "hsl(0, 95%, 80%)" : "hsl(195, 95%, 80%)";
    ctx.textAlign = "center";
    ctx.fillText(isRage ? "MAX RAGE" : "MAX GROOVE", x + w / 2, y + h - 1);
  }
}

function initialsFor(id: string): string {
  if (id === "Stan Lee") return "SL";
  return id[0]?.toUpperCase() ?? "?";
}

function roundedFill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  pathRound(ctx, x, y, w, h, r);
  ctx.fill();
}
function roundedStroke(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  pathRound(ctx, x, y, w, h, r);
  ctx.stroke();
}
function pathRound(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}