// Session 4 — meter-spending supers (Combo Blow + Triple Super "Faction Fury").
// Generic visuals: assist sprites swoop through the active enemy, deal damage,
// and exit. The whole sequence is a brief cinematic that pauses normal play.

import { applyHit, FIGHTER_COLORS } from "./fighter";
import { activeFighter, autoTagIfDown } from "./team";
import { emitHit, emitMeterFull, emitTag } from "./events";
import { Fighter, METER_MAX, STAGE_W, Team } from "./types";

export type SuperKind = "combo_blow" | "triple_super";

interface AssistSprite {
  fighter: Fighter; // a reference; we DO NOT move the real benched fighter
  startX: number;   // we render a clone at startX -> endX
  endX: number;
  y: number;
  hitFrame: number; // when to apply damage to enemy
  applied: boolean;
}

export interface SuperScene {
  kind: SuperKind;
  attackerSide: "P1" | "P2";
  totalFrames: number;
  frame: number;
  splashShown: boolean;
  assists: AssistSprite[];
  // The active enemy that gets clobbered
  enemyActive: Fighter;
  // Damage amount per scene
  hitDamage: number;
}

let scene: SuperScene | null = null;

export function isSuperSceneActive(): boolean {
  return scene !== null;
}

export function getSuperScene(): SuperScene | null {
  return scene;
}

/** Returns true if the team can fire any super right now. */
export function canFireSuper(team: Team): "triple_super" | "combo_blow" | null {
  const alive = team.fighters.filter((f) => !f.ko);
  const active = activeFighter(team);
  if (active.ko) return null;
  if (!active.meterFull) return null;

  // Triple Super: ALL alive fighters full (and at least 3 alive) AND only if 3 alive
  const allFull = alive.length === 3 && alive.every((f) => f.meterFull);
  if (allFull) return "triple_super";

  // Combo Blow: active full + at least one benched alive teammate full
  const benchedFull = team.fighters.some(
    (f, i) => i !== team.activeIndex && !f.ko && f.meterFull,
  );
  if (benchedFull) return "combo_blow";
  return null;
}

/** Try to fire a super for `team` against `enemyTeam`. Returns kind fired, or null. */
export function tryFireSuper(team: Team, enemyTeam: Team): SuperKind | null {
  if (scene) return null; // only one at a time
  const kind = canFireSuper(team);
  if (!kind) return null;

  const active = activeFighter(team);
  const enemyActive = activeFighter(enemyTeam);
  if (enemyActive.ko) return null;

  // Spend meters per the rules
  if (kind === "combo_blow") {
    active.meter = 0;
    active.meterFull = false;
    // Drop ONE benched-full teammate to 15% (the first one we find, not the third)
    const partner = team.fighters.find(
      (f, i) => i !== team.activeIndex && !f.ko && f.meterFull,
    );
    if (partner) {
      partner.meter = METER_MAX * 0.15;
      partner.meterFull = false;
    }

    scene = buildComboBlowScene(team.side, active, partner!, enemyActive);
  } else {
    // Triple super — drain all three to 0
    for (const f of team.fighters) {
      f.meter = 0;
      f.meterFull = false;
    }
    scene = buildTripleSuperScene(team.side, team.fighters, enemyActive);
  }
  return kind;
}

function buildComboBlowScene(
  side: "P1" | "P2",
  active: Fighter,
  partner: Fighter,
  enemy: Fighter,
): SuperScene {
  const fromX = side === "P1" ? -80 : STAGE_W + 80;
  const toX = side === "P1" ? STAGE_W + 80 : -80;
  const y = enemy.y + enemy.h / 2 - 20;
  return {
    kind: "combo_blow",
    attackerSide: side,
    totalFrames: 60,
    frame: 0,
    splashShown: false,
    enemyActive: enemy,
    hitDamage: 22,
    assists: [
      // Active rushes first
      { fighter: active, startX: fromX, endX: toX, y, hitFrame: 18, applied: false },
      // Partner rushes a beat later, slightly higher
      { fighter: partner, startX: fromX, endX: toX, y: y - 24, hitFrame: 32, applied: false },
    ],
  };
}

function buildTripleSuperScene(
  side: "P1" | "P2",
  team: Fighter[],
  enemy: Fighter,
): SuperScene {
  const fromX = side === "P1" ? -100 : STAGE_W + 100;
  const toX = side === "P1" ? STAGE_W + 100 : -100;
  const y = enemy.y + enemy.h / 2 - 20;
  return {
    kind: "triple_super",
    attackerSide: side,
    totalFrames: 80,
    frame: 0,
    splashShown: false,
    enemyActive: enemy,
    hitDamage: 50,
    assists: team.map((f, i) => ({
      fighter: f,
      startX: fromX,
      endX: toX,
      y: y - i * 22 + 22,
      hitFrame: 22 + i * 8,
      applied: false,
    })),
  };
}

/** Tick the super scene. Returns true if a hit was just applied (caller can play SFX/FX). */
export interface SuperTickResult {
  finished: boolean;
  justHit: boolean;
  hitX: number;
  hitY: number;
}

export function tickSuperScene(): SuperTickResult | null {
  if (!scene) return null;
  scene.frame++;

  let justHit = false;
  let hitX = 0;
  let hitY = 0;

  for (const a of scene.assists) {
    if (a.applied) continue;
    if (scene.frame >= a.hitFrame) {
      // Apply damage to the enemy active fighter
      // We bypass invuln to make the super reliably land.
      const enemy = scene.enemyActive;
      enemy.invuln = 0;
      const knockDir = scene.attackerSide === "P1" ? 1 : -1;
      applyHit(enemy, {
        x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h,
        damage: scene.hitDamage,
        knockback: scene.kind === "triple_super" ? 9 : 6.5,
        angle: knockDir === 1 ? -0.6 : Math.PI + 0.6,
        owner: a.fighter,
      });
      a.applied = true;
      justHit = true;
      hitX = enemy.x + enemy.w / 2;
      hitY = enemy.y + enemy.h / 2;
    }
  }

  const finished = scene.frame >= scene.totalFrames;
  return { finished, justHit, hitX, hitY };
}

export function endSuperScene(enemyTeam: Team) {
  // If the enemy active was KO'd by the super, auto-tag in their reserve.
  autoTagIfDown(enemyTeam);
  scene = null;
}

export function drawSuperScene(ctx: CanvasRenderingContext2D) {
  if (!scene) return;
  const t = scene.frame / scene.totalFrames;

  // Backdrop wash to make it cinematic
  ctx.save();
  const wash = scene.kind === "triple_super"
    ? `hsla(330, 95%, 30%, ${0.25 + 0.25 * Math.sin(scene.frame * 0.4)})`
    : `hsla(52, 100%, 30%, ${0.18 + 0.18 * Math.sin(scene.frame * 0.45)})`;
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, STAGE_W, ctx.canvas.height);
  ctx.restore();

  // Draw assist sprite clones rushing across
  for (const a of scene.assists) {
    const localT = Math.max(0, Math.min(1, (scene.frame - (a.hitFrame - 18)) / 28));
    if (localT <= 0) continue;
    const x = a.startX + (a.endX - a.startX) * easeInOut(localT);
    const fade = localT < 0.85 ? 1 : 1 - (localT - 0.85) / 0.15;
    drawAssistGhost(ctx, a.fighter, x, a.y, fade);
  }

  // Slash streak across the enemy at hit frames
  for (const a of scene.assists) {
    if (!a.applied) continue;
    const since = scene.frame - a.hitFrame;
    if (since > 14) continue;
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

  void t;
}

function easeInOut(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function drawAssistGhost(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  cx: number,
  cy: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Trail
  for (let i = 1; i <= 6; i++) {
    ctx.globalAlpha = alpha * (1 - i / 7) * 0.4;
    ctx.fillStyle = FIGHTER_COLORS[f.id] ?? f.color;
    ctx.beginPath();
    ctx.arc(cx - i * 12, cy, 18 - i * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
  // Body
  ctx.fillStyle = FIGHTER_COLORS[f.id] ?? f.color;
  ctx.strokeStyle = "hsl(0,0%,8%)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 28, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Initials
  ctx.font = "bold 16px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "hsl(0,0%,8%)";
  ctx.fillText(initialsFor(f.id), cx, cy + 6);
  ctx.restore();
}

function initialsFor(id: string): string {
  if (id === "Stan Lee") return "SL";
  return id[0]?.toUpperCase() ?? "?";
}

export function resetSupers() {
  scene = null;
}

// Re-export so callers can subscribe to meter-full chimes etc. without a circular import.
export { emitHit, emitMeterFull, emitTag };
