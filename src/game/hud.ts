import { activeFighter } from "./team";
import { STAGE_W, Team } from "./types";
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
  const panelH = 86;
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
  const slotH = 18;
  const slotsTop = y + 26;
  const portraitW = 28;
  const barLeft = side === "left" ? x + 10 + portraitW + 8 : x + 10;
  const barRight = side === "left" ? x + panelW - 10 : x + panelW - 10 - portraitW - 8;
  const barW = barRight - barLeft;

  team.fighters.forEach((f, i) => {
    const rowY = slotsTop + i * (slotH + 2);
    const isActive = i === team.activeIndex;
    // Portrait chip
    const px = side === "left" ? x + 10 : x + panelW - 10 - portraitW;
    ctx.fillStyle = f.ko ? "hsl(0, 0%, 25%)" : (FIGHTER_COLORS[f.id] ?? f.color);
    ctx.fillRect(px, rowY, portraitW, slotH);
    ctx.lineWidth = isActive ? 2 : 1;
    ctx.strokeStyle = isActive ? "hsl(52, 100%, 60%)" : "hsl(0, 0%, 100%)";
    ctx.strokeRect(px, rowY, portraitW, slotH);
    ctx.font = "bold 10px Bangers, Impact, sans-serif";
    ctx.fillStyle = "hsl(0,0%,8%)";
    ctx.textAlign = "center";
    ctx.fillText(initialsFor(f.id), px + portraitW / 2, rowY + 12);

    // HP bar
    const hpPct = Math.max(0, f.hp / f.maxHp);
    ctx.fillStyle = "hsla(0,0%,100%,0.12)";
    ctx.fillRect(barLeft, rowY + 3, barW, slotH - 6);
    ctx.fillStyle = f.ko
      ? "hsl(0, 0%, 30%)"
      : hpPct > 0.5
      ? "hsl(90, 80%, 55%)"
      : hpPct > 0.25
      ? "hsl(52, 100%, 55%)"
      : "hsl(0, 95%, 55%)";
    ctx.fillRect(barLeft, rowY + 3, barW * hpPct, slotH - 6);
    ctx.lineWidth = 1;
    ctx.strokeStyle = isActive ? "hsl(52, 100%, 60%)" : "hsla(255,255,255,0.4)";
    ctx.strokeRect(barLeft, rowY + 3, barW, slotH - 6);

    if (f.ko) {
      ctx.font = "bold 10px Bangers, Impact, sans-serif";
      ctx.fillStyle = "hsl(0, 95%, 65%)";
      ctx.textAlign = "center";
      ctx.fillText("K.O.", barLeft + barW / 2, rowY + 14);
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