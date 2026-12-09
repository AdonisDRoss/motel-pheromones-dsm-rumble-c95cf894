import { FIGHTER_COLORS, applyHit } from "./fighter";
import { activeFighter, autoTagIfDown } from "./team";
import { METER_MAX, STAGE_W } from "./types";

let scene = null;

export function isSuperSceneActive() {
  return scene !== null;
}

export function getSuperScene() {
  return scene;
}

function canFireSuper(team) {
  const alive = team.fighters.filter((f) => !f.ko);
  const active = activeFighter(team);
  return active.ko || !active.meterFull ? null : alive.length === 3 && alive.every((f) => f.meterFull) ? "triple_super" : team.fighters.some((f, i) => i !== team.activeIndex && !f.ko && f.meterFull) ? "combo_blow" : null;
}

export function tryFireSuper(team, enemyTeam) {
  if (scene) {
    return null;
  }
  const kind = canFireSuper(team);
  if (!kind) {
    return null;
  }
  const active = activeFighter(team);
  const enemyActive = activeFighter(enemyTeam);
  if (enemyActive.ko) {
    return null;
  }
  if (kind === "combo_blow") {
    active.meter = 0;
    active.meterFull = false;
    const partner = team.fighters.find((f, i) => i !== team.activeIndex && !f.ko && f.meterFull);
    if (partner) {
      partner.meter = METER_MAX * 0.15;
      partner.meterFull = false;
    }
    scene = buildComboBlowScene(team.side, active, partner, enemyActive);
  } else {
    for (const f of team.fighters) {
      f.meter = 0;
      f.meterFull = false;
    }
    scene = buildTripleSuperScene(team.side, team.fighters, enemyActive);
  }
  return kind;
}

function buildComboBlowScene(side, active, partner, enemy) {
  const fromX = side === "P1" ? enemy.x - 620 : enemy.x + 620;
  const toX = side === "P1" ? enemy.x + 620 : enemy.x - 620;
  const y = enemy.y + enemy.h / 2 - 20;
  return { kind: "combo_blow", attackerSide: side, totalFrames: 60, frame: 0, splashShown: false, enemyActive: enemy, hitDamage: 22, assists: [{ fighter: active, startX: fromX, endX: toX, y, hitFrame: 18, applied: false }, { fighter: partner, startX: fromX, endX: toX, y: y - 24, hitFrame: 32, applied: false }] };
}

function buildTripleSuperScene(side, team, enemy) {
  const fromX = side === "P1" ? enemy.x - 640 : enemy.x + 640;
  const toX = side === "P1" ? enemy.x + 640 : enemy.x - 640;
  const y = enemy.y + enemy.h / 2 - 20;
  return { kind: "triple_super", attackerSide: side, totalFrames: 80, frame: 0, splashShown: false, enemyActive: enemy, hitDamage: 50, assists: team.map((f, i) => ({ fighter: f, startX: fromX, endX: toX, y: y - i * 22 + 22, hitFrame: 22 + i * 8, applied: false })) };
}

export function tickSuperScene() {
  if (!scene) {
    return null;
  }
  scene.frame++;
  let justHit = false;
  let hitX = 0;
  let hitY = 0;
  for (const a of scene.assists) {
    if (!a.applied && scene.frame >= a.hitFrame) {
      const enemy = scene.enemyActive;
      enemy.invuln = 0;
      const knockDir = scene.attackerSide === "P1" ? 1 : -1;
      applyHit(enemy, { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h, damage: scene.hitDamage, knockback: scene.kind === "triple_super" ? 9 : 6.5, angle: knockDir === 1 ? -0.6 : Math.PI + 0.6, owner: a.fighter });
      a.applied = true;
      justHit = true;
      hitX = enemy.x + enemy.w / 2;
      hitY = enemy.y + enemy.h / 2;
    }
  }
  return { finished: scene.frame >= scene.totalFrames, justHit, hitX, hitY };
}

export function endSuperScene(enemyTeam) {
  // null = the KO sequence will handle tagging the next fighter in
  if (enemyTeam) {
    autoTagIfDown(enemyTeam);
  }
  scene = null;
}

export const snapshotSuperScene = () => scene ? { ...scene, assists: scene.assists.map((a) => ({ ...a })) } : null;

const liveScene = () => scene;

export function drawSuperScene(ctx, scene = liveScene()) {
  if (!scene) {
    return;
  }
  const t = scene.frame / scene.totalFrames;
  ctx.save();
  const wash = scene.kind === "triple_super" ? `hsla(330, 95%, 30%, ${0.25 + 0.25 * Math.sin(scene.frame * 0.4)})` : `hsla(52, 100%, 30%, ${0.18 + 0.18 * Math.sin(scene.frame * 0.45)})`;
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, STAGE_W, ctx.canvas.height);
  ctx.restore();
  for (const a of scene.assists) {
    const localT = Math.max(0, Math.min(1, (scene.frame - (a.hitFrame - 18)) / 28));
    if (localT <= 0) {
      continue;
    }
    const x = a.startX + (a.endX - a.startX) * easeInOut(localT);
    const fade = localT < 0.85 ? 1 : 1 - (localT - 0.85) / 0.15;
    drawAssistGhost(ctx, a.fighter, x, a.y, fade);
  }
  for (const a of scene.assists) {
    if (!a.applied) {
      continue;
    }
    const since = scene.frame - a.hitFrame;
    if (since > 14) {
      continue;
    }
    const alpha = 1 - since / 14;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = scene.kind === "triple_super" ? "hsl(330, 95%, 75%)" : "hsl(52, 100%, 70%)";
    ctx.lineWidth = 6 + (1 - alpha) * 8;
    ctx.beginPath();
    const ex = scene.enemyActive.x + scene.enemyActive.w / 2;
    const ey = scene.enemyActive.y + scene.enemyActive.h / 2;
    ctx.moveTo(ex - 80, ey + 30);
    ctx.lineTo(ex + 80, ey - 30);
    ctx.stroke();
    ctx.restore();
  }
}

function easeInOut(x) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function drawAssistGhost(ctx, f, cx, cy, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 1; i <= 6; i++) {
    ctx.globalAlpha = alpha * (1 - i / 7) * 0.4;
    ctx.fillStyle = FIGHTER_COLORS[f.id] ?? f.color;
    ctx.beginPath();
    ctx.arc(cx - i * 12, cy, 18 - i * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = FIGHTER_COLORS[f.id] ?? f.color;
  ctx.strokeStyle = "hsl(0,0%,8%)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 28, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = "bold 16px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.fillText(initialsFor(f.id), cx, cy + 6);
  ctx.restore();
}

function initialsFor(id) {
  return id === "Stan Lee" ? "SL" : id[0]?.toUpperCase() ?? "?";
}

export function resetSupers() {
  scene = null;
}
