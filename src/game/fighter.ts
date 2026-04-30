import { PLATFORMS } from "./stage";
import { emitJump, emitLand } from "./events";
import { getSpriteFrame, tickAnimator } from "./sprites/animator";
import {
  AIR_FRICTION,
  DEFAULT_HP,
  DOUBLE_JUMP_VY,
  Fighter,
  FighterId,
  FRICTION,
  GRAVITY,
  InputState,
  JUMP_VY,
  MAX_FALL,
  METER_KIND_BY_FIGHTER,
  STAGE_H,
  STAGE_W,
  WALK_ACCEL,
  WALK_MAX,
} from "./types";

export const FIGHTER_COLORS: Record<FighterId, string> = {
  JT: "hsl(330, 95%, 58%)",
  Bird: "hsl(200, 90%, 60%)",
  Hew: "hsl(90, 80%, 55%)",
  Amber: "hsl(35, 100%, 58%)",
  Donny: "hsl(280, 70%, 60%)",
  "Stan Lee": "hsl(0, 85%, 58%)",
};

export function makeFighter(id: FighterId, x: number, y: number, facing: 1 | -1 = 1): Fighter {
  return {
    id,
    color: FIGHTER_COLORS[id],
    x,
    y,
    vx: 0,
    vy: 0,
    w: 44,
    h: 72,
    facing,
    onGround: false,
    jumpsLeft: 2,
    damage: 0,
    hitstun: 0,
    attackCooldown: 0,
    attackActive: 0,
    dropThrough: 0,
    hp: DEFAULT_HP,
    maxHp: DEFAULT_HP,
    invuln: 0,
    ko: false,
    tagRush: 0,
    trail: [],
    meterKind: METER_KIND_BY_FIGHTER[id],
    meter: 0,
    meterFull: false,
    idleFrames: 0,
    comboCount: 0,
    comboTimer: 0,
    glowPhase: 0,
    attackKind: "none",
    blocking: false,
    dashTimer: 0,
    tauntTimer: 0,
    grooveActive: 0,
    damageOverlay: 0,
    flashTimer: 0,
    flashStage: "none",
    lightChain: 0,
    lightChainTimer: 0,
    landTimer: 0,
    tagOutTimer: 0,
  };
}

export function updateFighter(f: Fighter, input: InputState | null) {
  // Tick down timers
  if (f.hitstun > 0) f.hitstun--;
  if (f.attackCooldown > 0) f.attackCooldown--;
  if (f.attackActive > 0) f.attackActive--;
  if (f.attackActive === 0 && f.attackKind !== "none" && f.attackCooldown <= 4) {
    // Clear attack kind once cooldown is nearly done so animator falls back to idle.
    f.attackKind = "none";
  }
  if (f.dashTimer > 0) f.dashTimer--;
  if (f.tauntTimer > 0) f.tauntTimer--;
  if (f.grooveActive > 0) f.grooveActive--;
  if (f.dropThrough > 0) f.dropThrough--;
  if (f.invuln > 0) f.invuln--;
  if (f.tagRush > 0) f.tagRush--;
  if (f.landTimer > 0) f.landTimer--;
  if (f.tagOutTimer > 0) f.tagOutTimer--;
  if (f.lightChainTimer > 0) {
    f.lightChainTimer--;
    if (f.lightChainTimer === 0) f.lightChain = 0;
  }

  // Trail emission during the dash-in
  if (f.tagRush > 0) {
    f.trail.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, life: 12 });
    if (f.trail.length > 14) f.trail.shift();
  }
  for (const t of f.trail) t.life--;
  f.trail = f.trail.filter((t) => t.life > 0);

  const canAct = f.hitstun === 0 && !f.isDummy && input !== null;

  // BLOCK: back-direction held + Y held. Reduces but doesn't fully prevent
  // damage (handled in applyHit via target.blocking flag).
  f.blocking = false;
  if (canAct && input && f.onGround) {
    const backHeld = (f.facing === 1 && input.left) || (f.facing === -1 && input.right);
    if (backHeld && input.grabHeld) {
      f.blocking = true;
    }
  }

  // Horizontal input
  if (canAct && input && !f.blocking && f.tauntTimer === 0) {
    if (input.left) {
      f.vx -= WALK_ACCEL;
      f.facing = -1;
    }
    if (input.right) {
      f.vx += WALK_ACCEL;
      f.facing = 1;
    }
    const cap = f.dashTimer > 0 ? WALK_MAX * 1.7 : WALK_MAX;
    f.vx = Math.max(-cap, Math.min(cap, f.vx));

    // Jump (edge-triggered)
    if (input.upPressed && f.jumpsLeft > 0) {
      f.vy = f.onGround ? JUMP_VY : DOUBLE_JUMP_VY;
      f.jumpsLeft--;
      f.onGround = false;
      emitJump();
    }

    // Drop-through pass-through platforms
    if (input.down && f.onGround) {
      f.dropThrough = 12;
    }

    // ----- Attacks (A/B/X/Y) -----
    const canStartAttack = f.attackCooldown === 0 && f.attackActive === 0 && f.tauntTimer === 0;

    // GROOVE activation (all four buttons) — pure FX for now, gives a meter pop.
    if (input.groovePressed) {
      f.grooveActive = 90;
      f.meter = Math.min(100, f.meter + 35);
    }

    if (canStartAttack) {
      // SPECIAL (Y+B) takes priority — only fires when meter is full.
      if (input.specialPressed && f.meterFull) {
        f.attackKind = "heavy";
        f.attackActive = 14;
        f.attackCooldown = 36;
        f.meterFull = false;
        f.meter = 0;
      } else if (input.heavyPressed) {
        f.attackKind = "heavy";
        f.attackActive = 12;
        f.attackCooldown = 34;
      } else if (input.kickPressed) {
        f.attackKind = "kick";
        f.attackActive = 10;
        f.attackCooldown = 26;
      } else if (input.grabPressed && !f.blocking) {
        f.attackKind = "grab";
        f.attackActive = 8;
        f.attackCooldown = 30;
      } else if (input.lightPressed || input.attackPressed) {
        f.attackKind = "light";
        f.attackActive = 8;
        f.attackCooldown = 22;
        // Step the visual light-attack chain (1 → 2 → 3 → 1 …). Resets via
        // `lightChainTimer` in the timer-decay block above when the player
        // pauses between presses.
        f.lightChain = (((f.lightChain % 3) + 1) as 1 | 2 | 3);
        f.lightChainTimer = 30; // ~0.5s window to keep the chain alive
      }
    }

    // DASH: forward-direction + kick (X) starts a forward burst.
    if (input.kickPressed && f.onGround && f.dashTimer === 0) {
      const fwdHeld = (f.facing === 1 && input.right) || (f.facing === -1 && input.left);
      if (fwdHeld && f.attackKind !== "kick") {
        f.dashTimer = 14;
        f.vx += f.facing * 4;
      }
    }
  }

  // Friction
  if (f.onGround) {
    if (!input || (!input.left && !input.right) || !canAct || f.blocking) f.vx *= FRICTION;
  } else {
    f.vx *= AIR_FRICTION;
  }
  if (Math.abs(f.vx) < 0.05) f.vx = 0;

  // Gravity
  f.vy += GRAVITY;
  if (f.vy > MAX_FALL) f.vy = MAX_FALL;

  // Move + collide
  f.x += f.vx;
  // Stage bounds (no ring-out yet — soft walls)
  if (f.x < 0) {
    f.x = 0;
    f.vx = 0;
  }
  if (f.x + f.w > STAGE_W) {
    f.x = STAGE_W - f.w;
    f.vx = 0;
  }

  const prevY = f.y;
  f.y += f.vy;

  // Platform collisions
  let landed = false;
  for (const p of PLATFORMS) {
    if (p.passThrough && (f.dropThrough > 0 || f.vy < 0)) continue;
    const horizOverlap = f.x + f.w > p.x + 2 && f.x < p.x + p.w - 2;
    if (!horizOverlap) continue;
    const wasAbove = prevY + f.h <= p.y + 0.5;
    const nowBelow = f.y + f.h >= p.y;
    if (wasAbove && nowBelow && f.vy >= 0) {
      f.y = p.y - f.h;
      f.vy = 0;
      landed = true;
    }
  }

  if (landed) {
    if (!f.onGround) {
      f.jumpsLeft = 2;
      // Brief landing recovery so the jumpLand strip plays after touchdown.
      f.landTimer = 12;
      emitLand();
    }
    f.onGround = true;
  } else {
    f.onGround = false;
  }

  // Floor safety net: if a fighter ever escapes the stage, place them back on the floor
  // (matches the main solid platform in stage.ts) instead of dropping them at y=0
  // which would just start the fall-through cycle again.
  if (f.y > STAGE_H + 200) {
    const FLOOR_TOP = STAGE_H - 80;
    f.x = STAGE_W / 2 - f.w / 2;
    f.y = FLOOR_TOP - f.h;
    f.vx = 0;
    f.vy = 0;
    f.onGround = true;
    f.jumpsLeft = 2;
  }
}

export interface Hitbox {
  x: number;
  y: number;
  w: number;
  h: number;
  damage: number;
  knockback: number;
  angle: number; // radians
  owner: Fighter;
}

export function getActiveHitbox(f: Fighter): Hitbox | null {
  if (f.attackActive === 0) return null;
  // Per-attack hitbox tuning — heavy hits harder/farther, kick is mid-reach
  // with horizontal knockback, grab pulls the target close, light is the
  // baseline jab.
  let reach = 46, h = 36, yOff = 18, damage = 6, knockback = 4.2;
  let angle = f.facing === 1 ? -0.45 : Math.PI + 0.45;
  switch (f.attackKind) {
    case "heavy":
      reach = 64; h = 44; yOff = 14; damage = 14; knockback = 7.8;
      angle = f.facing === 1 ? -0.55 : Math.PI + 0.55;
      break;
    case "kick":
      reach = 56; h = 28; yOff = 30; damage = 9; knockback = 5.4;
      angle = f.facing === 1 ? -0.15 : Math.PI + 0.15;
      break;
    case "grab":
      reach = 32; h = 56; yOff = 8; damage = 4; knockback = 1.5;
      angle = f.facing === 1 ? Math.PI : 0; // pull toward grabber
      break;
    case "light":
    case "none":
    default:
      // defaults above
      break;
  }
  const hx = f.facing === 1 ? f.x + f.w - 6 : f.x - reach + 6;
  return {
    x: hx,
    y: f.y + yOff,
    w: reach,
    h,
    damage,
    knockback,
    angle,
    owner: f,
  };
}

/**
 * Hurtbox = vulnerable region. Slightly inset from the gameplay rect so the
 * silhouette/hit detection feels fairer than "any pixel of the bounding box".
 * Returns null while the fighter is invulnerable or KO'd, which makes hit
 * resolution trivial: `if (hurtbox) check overlap`.
 */
export function getHurtbox(f: Fighter): { x: number; y: number; w: number; h: number } | null {
  if (f.ko) return null;
  if (f.invuln > 0) return null;
  const inset = 4;
  return { x: f.x + inset, y: f.y + 6, w: f.w - inset * 2, h: f.h - 8 };
}

export function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function applyHit(target: Fighter, hb: Hitbox) {
  if (target.invuln > 0 || target.ko) return;
  // Block: only valid when target is facing the attacker. 70% damage reduction
  // and reduced knockback. Grab attacks bypass blocks.
  let dmg = hb.damage;
  let kb = hb.knockback;
  const facingAttacker =
    (hb.owner.x + hb.owner.w / 2 < target.x + target.w / 2 && target.facing === -1) ||
    (hb.owner.x + hb.owner.w / 2 > target.x + target.w / 2 && target.facing === 1);
  const isGrab = hb.owner.attackKind === "grab";
  if (target.blocking && facingAttacker && !isGrab) {
    dmg *= 0.3;
    kb *= 0.4;
  }
  target.damage += dmg;
  target.hp = Math.max(0, target.hp - dmg);
  if (target.hp <= 0) {
    target.ko = true;
  }
  // Knockback scales with accumulated damage (platform-fighter feel)
  const scale = 1 + target.damage / 40;
  const power = kb * scale;
  target.vx = Math.cos(hb.angle) * power;
  target.vy = Math.sin(hb.angle) * power - 2.2;
  target.hitstun = Math.min(40, 10 + Math.floor(target.damage / 6));
  target.onGround = false;
  // Brief "flinch invuln" right after a hit so the next overlapping hitbox
  // frame can't immediately re-hit before knockback separates the fighters.
  target.invuln = Math.max(target.invuln, 8);

  // ----- Damage overlay & impact flash -----
  // Heavier attacks scuff the fighter up faster. Cap at 1 so we don't go
  // fully opaque and lose the underlying sprite.
  const wear =
    hb.owner.attackKind === "heavy" ? 0.14
      : hb.owner.attackKind === "kick" ? 0.10
      : hb.owner.attackKind === "grab" ? 0.05
      : 0.07; // light / default
  target.damageOverlay = Math.min(1, target.damageOverlay + wear);

  // Two-stage flash: white for ~3 frames (≈0.05s @60fps), then red for ~3.
  // Total 6 frames; drawFighter inspects flashTimer to pick the color.
  target.flashTimer = 6;
  target.flashStage = "white";
}

export function drawFighter(ctx: CanvasRenderingContext2D, f: Fighter) {
  if (f.ko) return;
  // Advance animation state once per render — cheap and keeps timing tied to draw,
  // which is fine because pickAnim is driven by physics state already updated this frame.
  tickAnimator(f);
  ctx.save();

  // Motion trail (drawn under the body)
  for (const t of f.trail) {
    const a = t.life / 12;
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(t.x, t.y, 14 * a + 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Shadow
  ctx.fillStyle = "hsla(0,0%,0%,0.35)";
  ctx.beginPath();
  ctx.ellipse(f.x + f.w / 2, f.y + f.h + 4, f.w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const hitFlash = f.hitstun > 0 && f.hitstun % 4 < 2;
  const invulnFlash = f.invuln > 0 && f.invuln % 6 < 3;
  ctx.globalAlpha = f.invuln > 0 ? 0.7 : 1;

  // Tick the impact-flash timer (rendered every frame, so this is the right place).
  if (f.flashTimer > 0) {
    f.flashTimer--;
    if (f.flashTimer > 3) f.flashStage = "white";
    else if (f.flashTimer > 0) f.flashStage = "red";
    else f.flashStage = "none";
  }

  // Groove activation aura (pink lightning ring)
  if (f.grooveActive > 0) {
    const a = (f.grooveActive % 12) / 12;
    ctx.save();
    ctx.globalAlpha = 0.55 * (f.grooveActive / 90);
    ctx.strokeStyle = "hsl(320, 100%, 65%)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 38 + a * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Block shield indicator
  if (f.blocking) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "hsl(200, 95%, 70%)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const frame = getSpriteFrame(f);
  // Compute the sprite draw box up front so the label block below can anchor
  // to the visible top of the sprite, not the (smaller) gameplay hitbox.
  let dy = f.y;
  if (frame) {
    const drawH = f.h + 28;
    const drawW = drawH * (frame.sw / frame.sh);
    const dx = f.x + f.w / 2 - drawW / 2;
    dy = f.y + f.h - drawH;
    ctx.save();
    if (f.facing === -1) {
      ctx.translate(dx + drawW, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, drawW, drawH);
    } else {
      ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, dx, dy, drawW, drawH);
    }
    ctx.restore();
    if (hitFlash) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "hsla(0,0%,100%,0.6)";
      ctx.fillRect(dx, dy, drawW, drawH);
      ctx.globalCompositeOperation = "source-over";
    }

    // ----- Damage overlay (procedural scratches/dirt) -----
    // Optional HP-tied intensity boost: if hp drops below 50%, ramp the
    // overlay's *visual* intensity an extra 0–35% without permanently
    // bumping damageOverlay (which is reserved for cumulative wear).
    const hpFrac = Math.max(0, Math.min(1, f.hp / Math.max(1, f.maxHp)));
    const hpBoost = (1 - hpFrac) * 0.35;
    const overlayAlpha = Math.min(0.85, f.damageOverlay + hpBoost);
    if (overlayAlpha > 0.02) {
      drawDamageOverlay(ctx, dx, dy, drawW, drawH, overlayAlpha, f);
    }

    // ----- Impact flash (white → red) drawn on top of overlay -----
    if (f.flashStage !== "none") {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle =
        f.flashStage === "white"
          ? "hsla(0,0%,100%,0.85)"
          : "hsla(0,90%,55%,0.7)";
      ctx.fillRect(dx, dy, drawW, drawH);
      ctx.globalCompositeOperation = "source-over";
    }

    // Attack telegraph (still useful while we don't have attack frames)
    if (f.attackActive > 0) {
      const armX = f.facing === 1 ? f.x + f.w : f.x - 30;
      ctx.fillStyle = "hsl(52, 100%, 55%)";
      ctx.fillRect(armX, f.y + 28, 30, 14);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "hsl(0, 0%, 8%)";
      ctx.strokeRect(armX, f.y + 28, 30, 14);
    }
  } else {
    // Capsule fallback (sprite not loaded yet)
    ctx.fillStyle = hitFlash
      ? "hsl(0, 0%, 100%)"
      : invulnFlash
      ? "hsl(200, 90%, 75%)"
      : f.color;
    roundedRect(ctx, f.x, f.y, f.w, f.h, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "hsl(0, 0%, 8%)";
    roundedRect(ctx, f.x, f.y, f.w, f.h, 14);
    ctx.stroke();
    const faceY = f.y + 14;
    ctx.fillStyle = "hsl(45, 25%, 94%)";
    ctx.fillRect(f.x + 8, faceY, f.w - 16, 18);
    ctx.strokeRect(f.x + 8, faceY, f.w - 16, 18);
    ctx.fillStyle = "hsl(0, 0%, 8%)";
    const eyeOffset = f.facing === 1 ? 4 : -4;
    ctx.fillRect(f.x + 14 + eyeOffset, faceY + 6, 4, 4);
    ctx.fillRect(f.x + 24 + eyeOffset, faceY + 6, 4, 4);
    if (f.attackActive > 0) {
      const armX = f.facing === 1 ? f.x + f.w : f.x - 30;
      ctx.fillStyle = "hsl(52, 100%, 55%)";
      ctx.fillRect(armX, f.y + 28, 30, 14);
      ctx.strokeRect(armX, f.y + 28, 30, 14);
    }
  }

  ctx.restore();

  // Label anchor: above the sprite top (dy) when sprite-rendered, else above the
  // capsule top (f.y). Clamped so it never crosses the canvas top edge.
  const spriteTop = frame ? dy : f.y;
  const labelBottom = Math.max(30, spriteTop - 6); // baseline of the damage row
  const nameRowY = labelBottom - 22;               // top of the name pill
  const dmgRowY = labelBottom;                     // top of the damage pill

  ctx.save();
  ctx.font = "bold 14px Bangers, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "hsl(0, 0%, 8%)";
  ctx.fillRect(f.x + f.w / 2 - 38, nameRowY, 76, 22);
  ctx.fillStyle = f.color;
  ctx.fillText(f.id.toUpperCase(), f.x + f.w / 2, nameRowY + 16);
  // Damage %
  ctx.fillStyle = "hsl(0, 0%, 8%)";
  ctx.fillRect(f.x + f.w / 2 - 28, dmgRowY, 56, 14);
  ctx.fillStyle = damageColor(f.damage);
  ctx.font = "bold 13px Bangers, Impact, sans-serif";
  ctx.fillText(`${Math.floor(f.damage)}%`, f.x + f.w / 2, dmgRowY + 11);
  ctx.restore();
}

function damageColor(d: number): string {
  if (d < 30) return "hsl(90, 80%, 65%)";
  if (d < 70) return "hsl(52, 100%, 60%)";
  if (d < 120) return "hsl(20, 100%, 60%)";
  return "hsl(0, 95%, 60%)";
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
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

/**
 * Procedural "damage" overlay — scratches, dirt smudges, and at high
 * intensity a few blood specks. Drawn with `source-atop` so it only
 * paints over the sprite's opaque pixels and leaves the background
 * untouched. Pattern is seeded per-fighter so it stays put across
 * frames instead of shimmering.
 */
function drawDamageOverlay(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  alpha: number,
  f: Fighter,
) {
  // Cheap deterministic seeded RNG so the marks are stable per-fighter.
  let seed = 0;
  for (const c of f.id) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed & 0xffffff) / 0xffffff;
  };

  ctx.save();
  ctx.globalCompositeOperation = "source-atop";

  // Layer 1: dirt smudges (low alpha, large soft rects).
  const smudges = Math.floor(3 + alpha * 6);
  ctx.fillStyle = `hsla(25, 30%, 18%, ${0.35 * alpha})`;
  for (let i = 0; i < smudges; i++) {
    const x = dx + rand() * dw;
    const y = dy + rand() * dh;
    const w = 6 + rand() * 14;
    const h = 4 + rand() * 10;
    ctx.fillRect(x, y, w, h);
  }

  // Layer 2: scratches (thin diagonal lines).
  ctx.strokeStyle = `hsla(0, 0%, 10%, ${0.55 * alpha})`;
  ctx.lineWidth = 1.2;
  const scratches = Math.floor(2 + alpha * 8);
  for (let i = 0; i < scratches; i++) {
    const x = dx + rand() * dw;
    const y = dy + dh * 0.2 + rand() * dh * 0.7;
    const len = 6 + rand() * 18;
    const ang = (rand() - 0.5) * 0.9; // mostly diagonal
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Layer 3: blood specks — only show once damage is significant.
  if (alpha > 0.35) {
    const drops = Math.floor((alpha - 0.35) * 14);
    ctx.fillStyle = `hsla(0, 80%, 40%, ${0.85 * alpha})`;
    for (let i = 0; i < drops; i++) {
      const x = dx + rand() * dw;
      const y = dy + dh * 0.15 + rand() * dh * 0.55;
      const r = 1 + rand() * 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}