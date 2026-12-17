import { getKeyedSprite, loadKeyedSprite } from "./sprites/loader";
import { burstAt } from "./fx/particles";
import { addTrauma } from "./fx/shake";
import { FIGHTER_ANIMS } from "./sprites/manifest";
import { emitBounce } from "./events";
import { drawShuriken } from "./shuriken";
import drumstickArt from "../assets/sprites/jt/new/drumstick.webp";
import soundRingArt from "../assets/sprites/zach/soundRing.webp";
import trentBassPulseArt from "../assets/sprites/trent/projBassPulse.webp";
import trentBassPopArt from "../assets/sprites/trent/projBassPop.webp";
import samCymbalArt from "../assets/sprites/sam/samCymbal.webp";
import samStickArt from "../assets/sprites/sam/samStick.webp";
import samDustArt from "../assets/sprites/sam/samDust.webp";
import flameArt from "../assets/sprites/zach/flame.webp";
import pickArt from "../assets/sprites/jackson/pick.webp";
import hatArt from "../assets/sprites/donny/hat.webp";
import shirtArt from "../assets/sprites/greg/flamingShirt.webp";
import inkGlobArt from "../assets/sprites/greg/inkGlob.webp";
import riffWaveArt from "../assets/sprites/johnny/riffWaveFx.webp";
import cigFlyArt from "../assets/sprites/johnny/cigaretteFly.webp";
import cigBurstArt from "../assets/sprites/johnny/cigBurst.webp";
import philBurningLogArt from "../assets/sprites/phil/burningLog.webp";
import philBonfireFireArt from "../assets/sprites/phil/bonfireFire.webp";
import guitarTossArt from "../assets/sprites/hew/guitarToss.png";
import needlesArt from "../assets/sprites/amber/needlesFx.webp";
import trophyArt from "../assets/sprites/amber/trophyFx.webp";
import trophyBurstArt from "../assets/sprites/amber/trophyBurst.webp";
import hoopArt from "../assets/sprites/amber/hoopFx.webp";
import tomRingArt from "../assets/sprites/stan/stanRing.webp";
import stanCrashArt from "../assets/sprites/stan/stanCrash.webp";
import { STAGE_W } from "./types";
import { floorLineY } from "./stages/floorLine";

// Projectiles drawn in code (never looked up in the fighter's sprite sheet, so they can't pick up a character frame).
// Greg's projectile art: a spinning flaming shirt and a wobbling ink glob
const loadImg = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
const ART = { shirt: { img: loadImg(shirtArt), frames: 4, w: 58, every: 4 }, inkGlob: { img: loadImg(inkGlobArt), frames: 3, w: 74, every: 5 },
  // Johnny: a green sound wave, and a lit cigarette that blows up where it lands
  riffWave: { img: loadImg(riffWaveArt), frames: 4, w: 66, every: 4 },
  cigarette: { img: loadImg(cigFlyArt), frames: 4, w: 30, every: 3, burst: { img: loadImg(cigBurstArt), frames: 2, w: 58, every: 7 } },
  // Phil's Bonfire (↓→ + A): the burning log flies on its own sheet, and bursts into the bonfire fire where it hits (bonfireFire: a blast, then the fire settles)
  burningLog: { img: loadImg(philBurningLogArt), frames: 1, w: 84, every: 99, burst: { img: loadImg(philBonfireFireArt), frames: 2, w: 150, every: 8 } },
  // Amber: a fan of glowing sewing needles, a lobbed trophy that shatters, and a rolling embroidery hoop
  needles: { img: loadImg(needlesArt), frames: 1, w: 66, every: 99 },
  trophy: { img: loadImg(trophyArt), frames: 1, w: 40, every: 99, spin: 0.22, burst: { img: loadImg(trophyBurstArt), frames: 1, w: 70, every: 12 } },
  hoop: { img: loadImg(hoopArt), frames: 1, w: 40, every: 99, roll: true },
  // Trent: Bassline Pulse (↓↓→ + A) sends two blue sonic rings out along the floor; Bass Pop Shot (↓↘→ + X) a blue shockwave
  bassPulse: { img: loadImg(trentBassPulseArt), frames: 2, w: 80, every: 4 },
  bassPop: { img: loadImg(trentBassPopArt), frames: 3, w: 96, every: 4 },
  // Sam: Cymbal Toss (↓→ + A) spins a cymbal across; Stick Throw (↓→ + X) a spinning drumstick; the landing dust cloud (fx, no hit)
  samCymbal: { img: loadImg(samCymbalArt), frames: 4, w: 88, every: 4 },
  samStick: { img: loadImg(samStickArt), frames: 3, w: 64, every: 4 },
  dustCloud: { img: loadImg(samDustArt), frames: 4, w: 110, every: 6 },
  // Zach: Ego Drain sends a ring of sound out in front of him
  soundRing: { img: loadImg(soundRingArt), frames: 1, w: 96, every: 99 },
  // Zach: Flame of '94 (down-forward + A) throws a fireball forward; six frames flicker and swell as it flies
  flame: { img: loadImg(flameArt), frames: 6, w: 80, every: 4 },
  // Stan: Floor Tom sends a purple shockwave ring along the floor
  tomRing: { img: loadImg(tomRingArt), frames: 1, w: 74, every: 99, burst: { img: loadImg(stanCrashArt), frames: 1, w: 60, every: 12 } } };
// short hit effects left behind by projectiles (the cigarette's ember explosion)
const bursts = [];
// smoke puffs trailing a lit cigarette
const puffs = [];
// where the lit end sits in each spin frame (drawn units, facing right)
const CIG_TIP = [[12, -3], [-12, 4], [11, 6], [10, 6]];
// Hew's thrown guitar: pixel art made from the photo of his real guitar, spun in code
const guitarImg = loadImg(guitarTossArt);
const hatImg = typeof Image !== "undefined" ? new Image() : null;
if (hatImg) {
  hatImg.src = hatArt;
}
const pickImg = typeof Image !== "undefined" ? new Image() : null;
if (pickImg) {
  pickImg.src = pickArt;
}
const DRAWN = new Set(["goldNote", "donNote", "hairWhip", "tomRing", "needles", "trophy", "hoop", "bassToss", "drumstick", "shockwave", "hat", "pick", "echo", "shirt", "inkGlob", "riffWave", "cigarette", "fireSpit", "sprayJet", "needleRain", "needleFlash", "punkRing", "punkBurst", "ronnyInvoice", "ronnyCoin"]);
const drumstickImg = typeof Image !== "undefined" ? new Image() : null;
if (drumstickImg) {
  drumstickImg.src = drumstickArt;
}

const projectiles = [];

export const resetProjectiles = () => {
  projectiles.length = 0;
  bursts.length = 0;
  puffs.length = 0;
};

// true while this fighter has a projectile of this kind in the air (Hew's guitar, say)
export function hasProjectile(owner, anim) {
  return projectiles.some((p) => p.owner === owner && p.anim === anim);
}

// Don's hypnosis: the opponent is frozen for the whole volley, and each gold note flies at them on its own delay.
export function spawnNotes(owner, spec) {
  const foe = owner.foe;
  if (!foe || foe === owner) {
    return;
  }
  foe.hypnoT = spec.n * spec.gap + 50;
  foe.hypnoBy = owner;
  // the volley keeps Don busy too: he can walk, but starts no attack, grab or special until the notes are done (fighter.js volleyT)
  owner.volleyT = spec.n * spec.gap + 50;
  for (let i = 0; i < spec.n; i++) {
    projectiles.push({ x: owner.x + owner.w / 2 - 14, y: owner.y - 30, w: 28, h: 34, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: spec.dmg, knockback: spec.kb, life: 260, age: 0, owner, spec, anim: "goldNote", note: true, foe, speed: spec.speed, delay: i * spec.gap, wob: Math.random() * 6.28 });
  }
}

export function spawnProjectile(owner, spec) {
  if (spec.notes) {
    spawnNotes(owner, spec);
    return;
  }
  // solo: the fighter keeps at most one of this shot in the air (Don's note shot)
  if (spec.solo && hasProjectile(owner, spec.anim)) {
    return;
  }
  if (spec.echo) {
    spawnEchoVolley(owner, spec);
    return;
  }
  if (spec.coins) {
    // Round 11: Unemployed's coin volley. Each coin is its own projectile, released one after another (delay) across the screen, and hits once.
    const dir = owner.facing;
    const c = spec.coins;
    for (let i = 0; i < c.n; i++) {
      projectiles.push({ x: dir === 1 ? owner.x + owner.w : owner.x - c.w, y: owner.y + owner.h * 0.35, w: c.w, h: c.w, vx: dir * c.speed, vy: -c.lift, grav: c.grav, floorY: 1e9, damage: spec.dmg, knockback: spec.kb, life: c.life, age: 0, owner, spec: {}, anim: c.anim ?? "coin", delay: i * c.gap });
    }
    return;
  }
  if (spec.ball) {
    spawnBall(owner, spec);
    return;
  }
  if (spec.drop) {
    // Amber's needle volley: needles start above her and fall straight down through the opponent, fanned across their body
    const foe = owner.foe ?? owner;
    const cx = foe.x + foe.w / 2;
    const floorY = foe.y + foe.h;
    const n = spec.count ?? 1;
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : (i / (n - 1) - 0.5) * (spec.spread ?? 0) * 2;
      // released one after another, so each needle lands on its own (a hit makes the target briefly invulnerable)
      projectiles.push({ x: cx + off - spec.w / 2, y: owner.y - 24, w: spec.w, h: spec.h, vx: 0, vy: spec.vy ?? 10, grav: 0.001, floorY, damage: spec.dmg, knockback: spec.kb, life: spec.life, age: 0, owner, spec, anim: spec.anim ?? "needleRain", delay: i * (spec.gap ?? 10), foe, offX: off });
    }
    if (!spec.noFlash) projectiles.push({ x: cx - 75, y: foe.y + foe.h / 2 - 75, w: 150, h: 150, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: 0, knockback: 0, life: 26, age: 0, owner, spec: {}, anim: "needleFlash", fx: true });
    return;
  }
  const dir = owner.facing;
  const floorY = owner.y + owner.h;
  if (spec.push) {
    // Punk Rock 101's shove: a short burst centred on Buddy. Everyone whose body is inside it is pushed back, once each (pierce + radial in updateProjectiles)
    const r = spec.push.r;
    const cx = owner.x + owner.w / 2;
    const cy = owner.y + owner.h / 2;
    projectiles.push({ x: cx - r, y: cy - r, w: r * 2, h: r * 2, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: spec.push.dmg ?? 0, knockback: spec.push.kb, life: 5, age: 0, owner, spec, anim: "punkBurst", pierce: true, radial: true });
  }
  // spec.angle (radians, up from flat) aims the shot: speed splits into vx and vy (Phil's high arrow, arrowUlt.js)
  // a floor shot (Phil's Low arrow, the beer puddle) lands on the stage floor, not the owner's feet: a fighter hopping
  // as the move comes out (Muddy Rails has a little lift) would otherwise drop it in the air
  projectiles.push({ x: dir === 1 ? owner.x + owner.w : owner.x - spec.w, y: spec.floor ? floorLineY() - spec.h : owner.y + spec.yOff, w: spec.w, h: spec.h, vx: dir * spec.speed * Math.cos(spec.angle ?? 0), vy: spec.angle !== undefined ? -spec.speed * Math.sin(spec.angle) : (spec.vy ?? 0), letter: spec.pool ? spec.pool[Math.floor(Math.random() * spec.pool.length)] : undefined, grav: spec.grav ?? 0, floorY, damage: spec.dmg ?? 0, dmgFrac: spec.dmgFrac, knockback: spec.kb, life: spec.life, age: 0, owner, spec, anim: spec.anim, ink: spec.ink, stitch: spec.stitch, snare: spec.snare, hue: spec.hue, fx: spec.fx, pierce: spec.pierce, grow: spec.grow, ice: spec.ice });
}

// Hew's finale bike (moves.js FINALE_BIKE): it rides in from the far side at floor level, toward the edge `dir` points at.
// It runs each opponent over once and keeps going; it's gone once it has ridden off the far side.
export function spawnBike(owner, spec, dir) {
  projectiles.push({
    x: dir < 0 ? STAGE_W + 30 : -spec.w - 30,
    y: floorLineY() - spec.h,
    w: spec.w,
    h: spec.h,
    vx: dir * spec.speed,
    vy: 0,
    grav: 0,
    floorY: 1e9,
    damage: spec.dmg,
    dmgFrac: spec.dmgFrac,
    knockback: spec.kb,
    life: spec.life,
    age: 0,
    owner,
    spec: { ...spec, bike: true },
    anim: "hewBike",
    bike: true,
    hitFoes: new Set(),
  });
}

// Hew's finale bike: the art faces right, so it flips when it's riding left
function drawBike(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.hewBike;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y);
  if (p.vx < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, -p.w / 2, 0, p.w, p.h);
  ctx.restore();
}

// Jackson's Echo Pedal and Hew's merch toss.
// Sheet pixels to world pixels: the fighter sprite draws at 0.4766 world px per sheet px (drawH = (f.h+28)*1.22*sh/128*0.5).
const ECHO_WORLD = 0.4766;
const ECHO_BOARD_DX = 24;   // the pedalboard sits just in front of Jackson, where the case is in the windup sheet
const ECHO_GRAV = 0.6;      // ghost hop gravity
const BEER_SLOW_TICKS = 360; // Muddy Rails' beer puddle slows a foe for six seconds after they stand in it (the puddle itself lasts four)
const ECHO_SLOW = 0.3;      // speed while the ghosts pop out in slow time

function spawnEchoVolley(owner, spec) {
  const dir = owner.facing;
  const groundY = owner.y + owner.h;
  const bx = owner.x + owner.w / 2 + dir * ECHO_BOARD_DX;
  // the pedalboard in the case lights up as the ghosts pop out
  projectiles.push({ x: bx - 30, y: groundY - 18, w: 60, h: 18, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: 0, knockback: 0, life: 40, age: 0, owner, spec: {}, anim: "echoBoard", fx: true, dirSign: dir });
  for (let i = 0; i < spec.count; i++) {
    // released one after another; the first ones start slow, so the pop reads before they burst off
    projectiles.push({ x: bx - spec.w / 2, y: groundY - spec.h, w: spec.w, h: spec.h, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: spec.dmg, knockback: spec.kb, life: spec.life, age: 0, owner, spec, anim: "echoGhost", echo: true, delay: i * spec.gap + 1, speed: spec.speed * (0.9 + Math.random() * 0.2), hopV: spec.hop, slow: spec.slow, groundY, animT: 0, kickAge: 0, attacking: false, dirSign: dir });
  }
}

// a ghost runs and hops at the opponent (in slow time at first), and kicks once it's in range; the first hit removes it
function updateEcho(p) {
  const foe = p.owner.foe;
  const k = p.slow > 0 ? ECHO_SLOW : 1;
  if (p.slow > 0) {
    p.slow--;
  }
  p.animT += k;
  let dir = p.dirSign;
  if (foe && !foe.ko) {
    const dx = foe.x + foe.w / 2 - (p.x + p.w / 2);
    dir = dx >= 0 ? 1 : -1;
    p.attacking = Math.abs(dx) < 170;
  }
  p.dirSign = dir;
  if (p.attacking) {
    p.kickAge++;
  }
  p.vx = dir * p.speed * k * (p.attacking ? 1.35 : 1);
  p.vy += ECHO_GRAV * k;
  p.y += p.vy * k;
  if (p.y + p.h >= p.groundY) {
    p.y = p.groundY - p.h;
    p.vy = -p.hopV;
  }
}

function drawEchoGhost(ctx, p) {
  const airborne = p.y + p.h < p.groundY - 3;
  const sheet = p.attacking ? "echoKick" : airborne ? "echoHop" : "echoRun";
  const anim = FIGHTER_ANIMS[p.owner.id]?.[sheet];
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const fh = img.height;
  let frame;
  if (sheet === "echoRun") {
    frame = Math.floor(p.animT / 3) % anim.frames;
  } else if (sheet === "echoKick") {
    frame = Math.min(anim.frames - 1, Math.floor(p.kickAge / 4));
  } else {
    frame = p.vy < -3 ? 0 : p.vy > 3 ? 2 : 1; // takeoff, apex, landing
  }
  const dh = ECHO_WORLD * fh;
  const dw = dh * (fw / fh);
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  if (p.dirSign < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, fw * frame, 0, fw, fh, -dw / 2, -dh, dw, dh);
  ctx.restore();
}

// the pedalboard, lit (frame 1 of its sheet), on the floor where the case was; it fades after the pop
function drawEchoBoard(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.echoPedal;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const fh = img.height;
  const dh = ECHO_WORLD * fh;
  const dw = dh * (fw / fh);
  ctx.save();
  ctx.globalAlpha = p.age < 28 ? 1 : Math.max(0, 1 - (p.age - 28) / 12);
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  if (p.dirSign < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, fw, 0, fw, fh, -dw / 2, -dh, dw, dh);
  ctx.restore();
}

function drawEchoPop(ctx, p) {
  const t = p.age / p.life;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = "hsl(190, 100%, 72%)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 10 + 22 * t, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Hew's merch tee: his three-frame tee art (tumbling), tossed down; drawn at a fixed world width
const TEE_WORLD_W = 42;
function drawMerchTee(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.hewMerchTee;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const fh = img.height;
  const frame = Math.floor(p.age / 4) % anim.frames;
  const dw = TEE_WORLD_W;
  const dh = dw * (fh / fw);
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.drawImage(img, fw * frame, 0, fw, fh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

// Stan's Rolling Ruin: Stan is the ball. He bounces around the stage, steering loosely toward the opponent,
// and each hit is followed by a short cooldown so one bounce doesn't hit twice. The ball's life is Stan's roll.
const BALL_GRAV = 0.7;

function spawnBall(owner, spec) {
  const dir = owner.facing;
  const groundY = owner.y + owner.h;
  owner.ballT = spec.life + 2;     // Stan is the ball for this long (fighter.js)
  owner.ballStand = spec.standUp;
  owner.ballGround = groundY;
  owner.ballX = owner.x + owner.w / 2;
  owner.ballY = groundY - owner.h / 2;
  owner.invuln = spec.life + 2;
  projectiles.push({ x: owner.ballX - spec.w / 2, y: groundY - spec.h - 10, w: spec.w, h: spec.h, vx: dir * spec.speed, vy: -10, grav: 0, floorY: 1e9, damage: spec.dmg, knockback: spec.kb, life: spec.life, age: 0, owner, spec, anim: "rollingBall", ball: true, hits: 0, hitCd: 0, animT: 0, groundY, dirSign: dir });
}

// Rolling Ruin's steering: the left stick (or the arrows / WASD) rolls the ball the way you push, and holding up lifts it
// against gravity. With no input it drifts toward the opponent. It never stalls sideways.
const BALL_STEER_SPEED = 1;   // the stick's sideways pull, as a multiple of the ball's speed
const BALL_LIFT = 1.0;        // per frame, how hard holding up pushes the ball off the floor
const BALL_DIVE = 0.6;        // per frame, how hard holding down drives it down

function updateBall(p) {
  const foe = p.owner.foe;
  const pad = p.owner.ballIn;
  const S = p.spec.speed;
  p.animT++;
  p.hitCd = Math.max(0, p.hitCd - 1);
  const want = pad ? (pad.right ? 1 : 0) - (pad.left ? 1 : 0) : 0;
  let dirWant = 0;               // the way the ball is being pushed this frame (stick, or the drift toward the opponent)
  if (want !== 0) {
    dirWant = want;
    p.vx += (want * S * BALL_STEER_SPEED - p.vx) * 0.15;
  } else if (foe && !foe.ko) {
    // no input: it drifts toward the opponent, so the bounces keep coming back to them
    dirWant = foe.x + foe.w / 2 >= p.x + p.w / 2 ? 1 : -1;
    p.vx += (dirWant * S - p.vx) * 0.04;
  }
  // minimum roll speed, in the direction it is being pushed. This used to keep the current sign, so a reversal
  // that dipped under this speed was snapped back and the ball kept going the wrong way until it hit a wall.
  if (Math.abs(p.vx) < S * 0.4) {
    const sign = dirWant !== 0 ? dirWant : (p.vx < 0 ? -1 : 1);
    p.vx = sign * S * 0.4;
  }
  // bounce off the sides of the stage
  if (p.x + p.vx < 0) {
    p.vx = Math.abs(p.vx);
    emitBounce();
  }
  if (p.x + p.w + p.vx > STAGE_W) {
    p.vx = -Math.abs(p.vx);
    emitBounce();
  }
  if (pad?.up) {
    p.vy = Math.max(-14, p.vy - BALL_LIFT);
  } else if (pad?.down) {
    p.vy += BALL_DIVE;
  }
  p.vy += BALL_GRAV;
  p.y += p.vy;
  // bounce off the ceiling
  if (p.y < 0) {
    p.y = 0;
    p.vy = Math.abs(p.vy) * 0.6;
    emitBounce();
  }
  // bounce off the floor (holding up gives a bigger hop)
  if (p.y + p.h >= p.groundY) {
    p.y = p.groundY - p.h;
    p.vy = -p.spec.hop * (pad?.up ? 1.25 : 1);
    emitBounce();
  }
  p.owner.ballX = p.x + p.w / 2;
  p.owner.ballY = p.y + p.h / 2;
}

// the ball is gone (life, a clash): Stan's roll ends next tick and he stands up where it was
function endBallFor(p) {
  if (p.ball && p.owner.ballT > 1) {
    p.owner.ballT = 1;
  }
}

// Buddy's Rubik's cube (↓← + X): the grey cube tumbles through its four frames as it flies. The sheet is Buddy's.
function drawRubiksCube(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.rubiksCube;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const frame = Math.floor(p.age / 2) % anim.frames;
  const s = p.w * 0.75; // the cube is drawn smaller than its hitbox so it reads as a cube thrown from the hand, not a block
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.drawImage(img, fw * frame, 0, fw, img.height, -s / 2, -s / 2, s, s * img.height / fw);
  ctx.restore();
}

// The ice block around a frozen fighter (f.iceT ticks left, f.iceBy is the Buddy who froze them). The block's cell
// is drawn at the figure's scale: its base sits just under the feet, so the figure shows through the green-cut window.
// The three frames cycle (intact, glint, one more crack). Drawn after the figure, so the ice covers it.
export function drawIceBlock(ctx, f, drawX, dy, drawW, drawH) {
  const anim = f.iceBy && FIGHTER_ANIMS[f.iceBy.id]?.iceCube;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const frame = Math.floor(f.iceT / 10) % anim.frames;
  const k = drawH / 224; // the figure is 224 px tall in Buddy's art, the same scale as the other sheets
  const dw = fw * k;
  const dh = img.height * k;
  const bottom = dy + drawH + 8 * k; // the cell's base row is 8 px above its bottom edge
  ctx.drawImage(img, fw * frame, 0, fw, img.height, drawX + drawW / 2 - dw / 2, bottom - dh, dw, dh);
}

function drawRollingBall(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.rollingRuinBall;
  const img = anim && getKeyedSprite(anim.url);
  if (!img) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const fw = Math.floor(img.width / anim.frames);
  const fh = img.height;
  const frame = Math.floor(p.animT / 2) % anim.frames;
  const dh = ECHO_WORLD * fh;
  const dw = dh * (fw / fh);
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.drawImage(img, fw * frame, 0, fw, fh, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

// two projectiles from opposing fighters that touch cancel each other out
function clashProjectiles() {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const a = projectiles[i];
    for (let j = i - 1; j >= 0; j--) {
      const b = projectiles[j];
      if (a.owner === b.owner || a.owner.team && a.owner.team === b.owner.team || a.bike || b.bike) {
        continue;
      }
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) {
        burstAt((a.x + a.w / 2 + b.x + b.w / 2) / 2, (a.y + a.h / 2 + b.y + b.h / 2) / 2, 1.2);
        addTrauma(0.15);
        endBallFor(a);
        endBallFor(b);
        projectiles.splice(i, 1);
        projectiles.splice(j, 1);
        i--;
        break;
      }
    }
  }
}

// what a projectile does to the fighter it hits: a projectile with dmgFrac takes that share of the target's full health bar
// (Phil's arrow: 0.75); anything else does its flat damage
function hitDamage(p, f) {
  return p.dmgFrac !== undefined ? Math.round(f.maxHp * p.dmgFrac) : p.damage;
}

export function updateProjectiles(fighters, onHit, hurtboxOf) {
  clashProjectiles();
  for (let idx = projectiles.length - 1; idx >= 0; idx--) {
    const p = projectiles[idx];
    if (p.delay > 0) {
      p.delay--;
      if (p.delay === 0 && p.echo) {
        // a ghost pops out of the case: a quick ring where it appears
        projectiles.push({ x: p.x + p.w / 2 - 28, y: p.y + p.h / 2 - 28, w: 56, h: 56, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: 0, knockback: 0, life: 14, age: 0, owner: p.owner, spec: {}, anim: "echoPop", fx: true });
      }
      if (p.delay === 0 && p.foe && p.offX !== undefined) {
        // released: this needle drops on wherever the opponent is now (only needles have an offX; Don's delayed notes have a foe too)
        p.x = p.foe.x + p.foe.w / 2 + p.offX - p.w / 2;
      }
      continue;
    }
    if (p.echo) {
      updateEcho(p);
    }
    if (p.ball) {
      updateBall(p);
    }
    if (p.note) {
      // a gold note homes in on the opponent's middle, so a volley keeps finding them even as they move
      const fx = p.foe.x + p.foe.w / 2;
      const fy = p.foe.y + p.foe.h * 0.45;
      const dx = fx - (p.x + p.w / 2);
      const dy = fy - (p.y + p.h / 2);
      const d = Math.hypot(dx, dy) || 1;
      p.vx = (dx / d) * p.speed;
      p.vy = (dy / d) * p.speed;
      p.y += p.vy;
    }
    p.x += p.vx;
    p.age++;
    if (p.grow) {
      // Punk Rock 101's ring swells as it flies: the box grows from its middle, so the hitbox and the drawing grow together
      p.w += p.grow;
      p.h += p.grow;
      p.x -= p.grow / 2;
      p.y -= p.grow / 2;
    }
    if (p.grav) {
      // lobbed (Amber's trophy): arcs down and shatters on the floor
      p.y += p.vy;
      p.vy += p.grav;
    }
    if (p.anim === "cigarette" && p.age % 2 === 0) {
      const fr = Math.floor(p.age / ART.cigarette.every) % ART.cigarette.frames;
      const dir = p.vx < 0 ? -1 : 1;
      puffs.push({ x: p.x + p.w / 2 + CIG_TIP[fr][0] * dir, y: p.y + p.h / 2 + CIG_TIP[fr][1], age: 0, r: 0.8 + Math.random() * 0.7 });
    }
    if (p.anim === "bassToss" && !p.back && p.age >= p.life * 0.5) {
      p.back = true;
    }
    if (p.back && p.anim === "bassToss") {
      const gap = p.owner.x + p.owner.w / 2 - (p.x + p.w / 2);
      p.vx = (gap > 0 ? 1 : -1) * Math.max(7, Math.abs(p.vx) * 1.4);
      if (Math.abs(gap) < 26) {
        projectiles.splice(idx, 1);
        continue;
      }
    }
    let dead = p.age > p.life || p.x < -200 || p.x > 2600;
    if (p.grav && p.vy > 0 && p.y + p.h >= p.floorY) {
      dead = true;
      if (ART[p.anim]?.burst) {
        bursts.push({ x: p.x + p.w / 2, y: p.floorY - 20, age: 0, art: ART[p.anim].burst, flip: p.vx < 0 });
      }
    }
    // the beer puddle (Muddy Rails' hazard, moves.js): a foe standing on the ground in it is slowed for BEER_SLOW_TICKS, and each
    // step in it starts that count again. It does no damage (fx below), so it only slows
    if (!dead && p.spec?.puddle) {
      for (const f of fighters) {
        if (f !== p.owner && !f.ko && f.onGround && f.x + f.w > p.x && f.x < p.x + p.w) {
          f.beerSlowT = BEER_SLOW_TICKS;
        }
      }
    }
    // fx projectiles are seen, not felt (no hits); the ring itself is a normal damaging projectile
    if (!dead && !p.fx) {
      for (const f of fighters) {
        if (f === p.owner || f.ko) {
          continue;
        }
        const hb = hurtboxOf(f);
        if (hb && p.x < hb.x + hb.w && p.x + p.w > hb.x && p.y < hb.y + hb.h && p.y + p.h > hb.y) {
          if (p.bike) {
            if (!p.hitFoes.has(f)) {
              p.hitFoes.add(f);
              const angle = p.vx > 0 ? -0.35 : Math.PI + 0.35;
              onHit(p.owner, f, { x: p.x, y: p.y, w: p.w, h: p.h, damage: hitDamage(p, f), share: p.dmgFrac, knockback: p.knockback, angle, owner: p.owner, spec: p.spec });
            }
            continue;
          }
          if (p.pierce) {
            // Donny's fire stream burns through everyone in its path, once each, and keeps flowing.
            // (It used to die on the first touch, so a close opponent hid the whole stream.)
            p.hitFoes ??= new Set();
            if (!p.hitFoes.has(f)) {
              p.hitFoes.add(f);
              // a radial burst (Punk Rock 101's shove) pushes each body away from Buddy's middle; otherwise the push follows the projectile's direction
              const angle = p.radial ? (f.x + f.w / 2 >= p.owner.x + p.owner.w / 2 ? -0.35 : Math.PI + 0.35) : (p.vx > 0 ? -0.35 : Math.PI + 0.35);
              onHit(p.owner, f, { x: p.x, y: p.y, w: p.w, h: p.h, damage: hitDamage(p, f), share: p.dmgFrac, knockback: p.knockback, angle, owner: p.owner, spec: p.spec });
            }
            continue;
          }
          if (p.ball && p.hitCd > 0) {
            break;
          }
          // Stan's ball: every 4th hit is a stick hit that launches them upward
          const stick = !!p.ball && (p.hits + 1) % 4 === 0;
          // Stan's ball: its hits add up to the spec's budget (a share of max health); once that is spent it stops doing damage
          let shareHit = stick ? p.spec.stickShare : p.dmgFrac;
          if (p.ball && p.spec.budget !== undefined) {
            const left = Math.max(0, p.spec.budget - (p.dealt ?? 0));
            if (left <= 0) break;
            shareHit = Math.min(shareHit, left);
            p.dealt = (p.dealt ?? 0) + shareHit;
          }
          const angle = stick ? (p.vx > 0 ? -0.9 : Math.PI + 0.9) : (p.vx > 0 ? -0.35 : Math.PI + 0.35);
          onHit(p.owner, f, { x: p.x, y: p.y, w: p.w, h: p.h, damage: shareHit !== undefined ? Math.round(f.maxHp * shareHit) : (stick ? p.spec.stickDmg : hitDamage(p, f)), share: shareHit, knockback: stick ? p.spec.stickKb : p.knockback, angle, owner: p.owner, spec: p.spec, ball: !!p.ball, stick });
          if (p.ball) {
            p.hits++;
            p.hitCd = p.spec.hitCd;
            if (stick) {
              burstAt(p.x + p.w / 2, p.y + p.h / 2, 1.6);
              addTrauma(0.35);
            }
            break;
          }
          if (p.snare && !f.ko && !(f.blockstun > 0)) {
            // Amber's Thread the Needle: knocked flat and reeled in by the feet
            f.snaredBy = p.owner;
            f.snareT = p.snare;
            f.floorTimer = Math.max(f.floorTimer || 0, 40);
            f.vx = 0;
            f.vy = Math.max(f.vy, 0);
          }
          if (ART[p.anim]?.burst) {
            bursts.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, age: 0, art: ART[p.anim].burst, flip: p.vx < 0 });
          }
          if (p.stitch) {
            // Amber's hoop: stitches their feet to the floor for a moment
            f.stitched = p.stitch;
          }
          if (p.ink) {
            // Greg's plastisol: sticks for a few seconds and slows their walk
            f.gregInk = 150;
          }
          dead = true;
          break;
        }
      }
    }
    if (dead) {
      endBallFor(p);
      projectiles.splice(idx, 1);
    }
  }
}

// copy of the live projectiles for the KO replay recorder
export const snapshotProjectiles = () => projectiles.map((p) => ({ ...p }));

// a little cloud of smoke where a fighter vanishes or reappears (Johnny's Rampage)
export function smokePoof(x, y, n = 7, size = 1) {
  for (let i = 0; i < n; i++) {
    puffs.push({ x: x + (Math.random() - 0.5) * 40 * size, y: y + (Math.random() - 0.5) * 30 * size, age: 0, r: (4 + Math.random() * 4) * size });
  }
}

// the dust a landing kicks up under cx on the floor: a fx-only cloud (it does not hit), drawn with the dustCloud art
export function spawnDustCloud(cx, floorY, owner, scale = 1) {
  const w = 110 * scale;
  const h = 56 * scale;
  projectiles.push({ x: cx - w / 2, y: floorY - h + 6, w, h, vx: 0, vy: 0, grav: 0, floorY: 1e9, damage: 0, knockback: 0, life: 36, age: 0, owner, spec: {}, anim: "dustCloud", fx: true, drawScale: scale });
}

function drawPuffs(ctx) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const q = puffs[i];
    q.age++;
    if (q.age > 28) {
      puffs.splice(i, 1);
      continue;
    }
    q.y -= 0.35;
    q.x += Math.sin(q.age * 0.3) * 0.25;
    ctx.fillStyle = `rgba(215,215,220,${0.45 * (1 - q.age / 28)})`;
    ctx.beginPath();
    ctx.arc(q.x, q.y, q.r + q.age * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBursts(ctx) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age++;
    const fr = Math.floor(b.age / b.art.every);
    if (fr >= b.art.frames) {
      bursts.splice(i, 1);
      continue;
    }
    const img = b.art.img;
    if (!img || !img.complete || !img.naturalWidth) {
      continue;
    }
    const cw = img.naturalWidth / b.art.frames;
    const dh = b.art.w * img.naturalHeight / cw;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.flip) {
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, fr * cw, 0, cw, img.naturalHeight, -b.art.w / 2, -dh / 2, b.art.w, dh);
    ctx.restore();
  }
}

export function drawThread(ctx, x1, y1, x2, y2) {
  const sag = Math.min(18, Math.abs(x2 - x1) * 0.06);
  ctx.save();
  ctx.lineCap = "round";
  for (const [w, col] of [[3, "hsla(330,60%,20%,0.7)"], [1.6, "hsl(330,95%,72%)"]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

// Zach's hair whip is a mid-range melee move (no projectile). Like Amber's thread, a lash of blond hair
// is drawn in code from his head: it coils, snaps out to the move's reach over the first active frames,
// then whips back in during recovery.
// the head in each hair-whip frame, in sprite cell pixels (the cell is 119 px wide, 128 tall; the head is ~36 px tall)
const WHIP_HEAD = [[52, 34], [68, 38], [72, 32], [62, 36]];
const WHIP_CELL_W = 119;
const WHIP_CELL_H = 128;

// where the head is in the world for this fighter and whip frame; mirrors the sprite draw in fighter.js
function whipHeadAt(f, frameIdx) {
  const drawH = (f.h + 28) * 1.22;
  const k = drawH / WHIP_CELL_H;
  const dir = f.facing === 1 ? 1 : -1;
  const [hx, hy] = WHIP_HEAD[frameIdx];
  const cx = f.x + f.w / 2;
  return { x: cx + dir * (hx - WHIP_CELL_W / 2) * k, y: f.y + f.h - drawH + hy * k };
}

export function drawHairLashes(ctx, fighters) {
  for (const f of fighters) {
    const m = f.move;
    if (!m || m.anim !== "hairWhip" || f.attackKind === "none") {
      continue;
    }
    const total = m.startup + m.active + m.recovery;
    const t = total - f.attackCooldown;
    if (t < 0 || t >= total) {
      continue;
    }
    let ext;
    if (t < m.startup) {
      ext = 0.2 * (t / Math.max(1, m.startup));
    } else if (t < m.startup + m.active) {
      ext = 0.2 + 0.8 * Math.min(1, (t - m.startup + 1) / 3);
    } else {
      ext = Math.max(0, 1 - (t - m.startup - m.active) / Math.max(1, m.recovery * 0.8));
    }
    if (ext < 0.02) {
      continue;
    }
    const dir = f.facing === 1 ? 1 : -1;
    // the lash comes out of the back of the head: the sprite's head covers the root, and the lash is drawn behind the fighter
    const frameIdx = t < m.startup ? 0 : t < m.startup + m.active ? (t - m.startup < m.active / 2 ? 1 : 2) : 3;
    const head = whipHeadAt(f, frameIdx);
    const bx = head.x;
    const by = head.y;
    const tipX = bx + dir * m.reach * ext;
    const tipY = by + 4 + Math.sin(t * 0.7) * 5 * ext;
    const midX = (bx + tipX) / 2;
    const midY = (by + tipY) / 2 - 8 * ext;
    ctx.save();
    ctx.lineCap = "round";
    // five strands fanning from the head; the centre one is the main lash
    for (let k = -2; k <= 2; k++) {
      const ak = Math.abs(k);
      const ty = tipY + k * 2.5 * ext;
      const my = midY + k * 2 * ext;
      ctx.strokeStyle = "rgba(40,20,8,0.9)";
      ctx.lineWidth = 4 - ak * 0.5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(midX, my, tipX, ty);
      ctx.stroke();
      ctx.strokeStyle = `hsl(${40 + ak * 3},92%,${72 - ak * 5}%)`;
      ctx.lineWidth = 2.6 - ak * 0.4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(midX, my, tipX, ty);
      ctx.stroke();
    }
    ctx.fillStyle = "hsl(46,100%,88%)";
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Donny: Rock It Fuel. A stream of fire from his mouth: red outside, orange, yellow, and a white core, all flickering,
// with embers lifting off it. Drawn in code, facing right, mirrored when it flies left.
function drawFireSpit(ctx, p) {
  const t = p.age;
  const layers = [["hsl(6,92%,44%)", 1, 0], ["hsl(24,100%,54%)", 0.72, 1.7], ["hsl(46,100%,70%)", 0.45, 3.1], ["hsl(0,0%,100%)", 0.18, 4.4]];
  // the shape: a thin tail out of the mouth that swells into a round fireball head at the front (u ~ 0.78)
  const profile = (u) => (u < 0.78 ? 0.22 + 0.78 * Math.sin((u / 0.78) * Math.PI / 2) : Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)));
  const n = 14;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  if (p.vx < 0) {
    ctx.scale(-1, 1);
  }
  ctx.shadowColor = "hsl(28,100%,55%)";
  ctx.shadowBlur = 12;
  for (const [col, k, ph] of layers) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-p.w / 2, 0);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const hh = (p.h / 2) * k * profile(u) * (0.7 + 0.3 * Math.abs(Math.sin(t * 0.35 + i * 1.1 + ph)));
      ctx.lineTo(-p.w / 2 + u * p.w, -hh);
    }
    ctx.lineTo(p.w / 2, 0);
    for (let i = n; i >= 0; i--) {
      const u = i / n;
      const hh = (p.h / 2) * k * profile(u) * (0.7 + 0.3 * Math.abs(Math.cos(t * 0.35 + i * 1.3 + ph)));
      ctx.lineTo(-p.w / 2 + u * p.w, hh);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.07 + i / 6) % 1;
    const x = -p.w / 2 + u * p.w;
    const y = -p.h * 0.3 * Math.sin(i * 2.1 + t * 0.2) - u * 10;
    ctx.fillStyle = `hsla(${30 + i * 6},100%,62%,${0.9 - u * 0.7})`;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.restore();
}

// Greg: Spray and Pray. A pressure washer jet: a pale blue stream that starts at the nozzle (his hands) and slopes down
// to the hit box at the target's torso. It widens toward the target, with a white core and droplets along it. Drawn in code.
function drawSprayJet(ctx, p) {
  const t = p.age;
  const dir = p.vx < 0 ? -1 : 1;
  const front = dir > 0 ? p.x : p.x + p.w;
  // the stream starts at his hands, just inside his body, not at the edge of the hit box
  const near = p.owner ? (dir > 0 ? Math.min(front, p.owner.x + p.owner.w / 2 + 6) : Math.max(front, p.owner.x + p.owner.w / 2 - 6)) : front;
  const far = dir > 0 ? p.x + p.w : p.x;
  const midY = p.y + p.h / 2;
  const noseY = p.owner ? p.owner.y - 14 : midY;
  const yAt = (u) => noseY + (midY - noseY) * u;
  const layers = [["hsla(205,90%,70%,0.45)", 1, 0], ["hsla(195,100%,84%,0.7)", 0.55, 1.3], ["hsla(0,0%,100%,0.95)", 0.2, 2.6]];
  ctx.save();
  for (const [col, k, ph] of layers) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const hh = (p.h / 2) * k * (0.5 + 0.5 * u) * (0.75 + 0.25 * Math.sin(t * 0.6 + i * 0.9 + ph));
      const x = near + (far - near) * u;
      if (i === 0) {
        ctx.moveTo(x, yAt(u) - hh);
      } else {
        ctx.lineTo(x, yAt(u) - hh);
      }
    }
    for (let i = 6; i >= 0; i--) {
      const u = i / 6;
      const hh = (p.h / 2) * k * (0.5 + 0.5 * u) * (0.75 + 0.25 * Math.cos(t * 0.6 + i * 1.1 + ph));
      ctx.lineTo(near + (far - near) * u, yAt(u) + hh);
    }
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 10; i++) {
    const u = (t * 0.12 + i / 10) % 1;
    const x = near + (far - near) * u;
    const y = yAt(u) + Math.sin(i * 1.7 + t * 0.4) * p.h * 0.4 * (0.5 + u);
    ctx.fillStyle = `hsla(200,100%,88%,${0.9 - u * 0.6})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

// Amber's needle: a long pink-glowing needle with a bright eye and a short streak behind it
function drawNeedleRain(ctx, p) {
  const cx = p.x + p.w / 2;
  const top = p.y;
  const bot = p.y + p.h;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = 0.28 - i * 0.08;
    ctx.strokeStyle = "hsl(330,100%,86%)";
    ctx.lineWidth = 7 - i * 2;
    ctx.beginPath();
    ctx.moveTo(cx, top - 18 - i * 8);
    ctx.lineTo(cx, top + 4);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = "hsl(330,100%,78%)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, bot);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "#f7f9ff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, top + 4);
  ctx.lineTo(cx, bot);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, bot, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Amber's needle burst: a pink starburst with a white ring that swells and fades (seen, not felt)
function drawNeedleFlash(ctx, p) {
  const t = Math.min(1, p.age / p.life);
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const R = (p.w / 2) * Math.min(1, 0.4 + t * 0.8);
  ctx.save();
  ctx.globalAlpha = 1 - t * 0.85;
  ctx.strokeStyle = "hsl(330,100%,86%)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const r0 = R * 0.3;
    const r1 = R * (0.82 + 0.16 * Math.sin(i * 2.3));
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,240,250,${0.8 * (1 - t)})`;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Punk Rock 101: a purple sound ring. The flying ring swells (its w and h grow, see updateProjectiles); the burst at Buddy's body is the same
// ring, starting small and spreading out while it fades (the push area)
function drawPunkRing(ctx, p) {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const full = Math.min(p.w, p.h) / 2;
  const t = Math.min(1, p.age / p.life);
  const R = p.radial ? full * (0.3 + 0.7 * t) : full;
  const fade = Math.max(0, 1 - t);
  const hue = p.hue ?? 285;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  glow.addColorStop(0, `hsla(${hue},100%,80%,${0.35 * fade})`);
  glow.addColorStop(1, `hsla(${hue},100%,60%,0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `hsla(${hue - i * 8},100%,${74 - i * 12}%,${0.85 * fade})`;
    ctx.lineWidth = 5 - i * 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * (1 - i * 0.18), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// read-only view for tests and debugging (window.__mpr.arrows in GameCanvas)
export const getProjectiles = () => projectiles;

// Phil's Arrow Retreat arrow (arrowUlt.js): the arrow sheet at the figures' scale, turned to the way it is flying
// (a high shot's arc turns it as it falls). Flipped for a shot to the left, like the other sheet shots.
function drawArrowShot(ctx, p) {
  const anim = FIGHTER_ANIMS[p.owner.id]?.arrow;
  const img = anim ? getKeyedSprite(anim.url) : null;
  if (!img || !img.width) {
    if (anim) {
      loadKeyedSprite(anim.url).catch(() => {});
    }
    return;
  }
  const dir = p.vx < 0 ? -1 : 1;
  const dw = img.width * ECHO_WORLD;
  const dh = img.height * ECHO_WORLD;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
  ctx.scale(dir, 1);
  ctx.rotate(Math.atan2(p.vy, Math.abs(p.vx)));
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

// Ronny's Invoice Rain: a paper invoice, cream with a dark header, grey lines and a red PAST DUE box, tumbling as it falls.
function drawInvoice(ctx, p) {
  const w = p.w, h = p.h;
  ctx.save();
  ctx.translate(p.x + w / 2, p.y + h / 2);
  ctx.rotate(Math.sin(p.age * 0.2) * 0.6);
  ctx.fillStyle = "#f4f1e6";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.22);
  ctx.fillStyle = "#9aa3a0";
  for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.34, -h * 0.02 + i * h * 0.16, w * 0.68, 2);
  ctx.strokeStyle = "#c0262d";
  ctx.lineWidth = 2;
  ctx.strokeRect(-w * 0.36, h * 0.2, w * 0.72, h * 0.22);
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

// Ronny's coin toss: a green pay-token (his acid-green trim), spinning as it flies like the coins do.
function drawRonnyCoin(ctx, p) {
  const r = p.w / 2;
  ctx.save();
  ctx.translate(p.x + r, p.y + r);
  ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.age * 0.4))), 1);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "#8dff3a";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#1f3a10";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.35, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = "#e6ffd0";
  ctx.fill();
  ctx.restore();
}

// Round 11: a coin from Unemployed's volley. It spins as it flies (the width squashes). Drawn here: the coins on the coinPunch sheet are only a few pixels.
function drawCoin(ctx, p) {
  const r = p.w / 2;
  ctx.save();
  ctx.translate(p.x + r, p.y + r);
  ctx.scale(Math.max(0.25, Math.abs(Math.cos(p.age * 0.4))), 1);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "#e8b423";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#8a5a0b";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.35, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3b0";
  ctx.fill();
  ctx.restore();
}

// Round 11: Phil's air light fires a music note that bobs as it flies (a glyph with a dark outline).
function drawMusicNote(ctx, p) {
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + Math.sin(p.age * 0.3) * 3);
  ctx.font = "bold 30px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#1a0b2e";
  ctx.strokeText("♪", 0, 0);
  ctx.fillStyle = "#ff5fd2";
  ctx.fillText("♪", 0, 0);
  ctx.restore();
}

export function drawProjectiles(ctx, list = projectiles) {
  if (list === projectiles) {
    drawPuffs(ctx);
    drawBursts(ctx);
  }
  for (const p of list) {
    if (p.delay > 0) {
      continue;
    }
    if (p.anim === "arrow") {
      drawArrowShot(ctx, p);
      continue;
    }
    if (p.anim === "ninjaStar") {
      drawShuriken(ctx, p);
      continue;
    }
    if (p.anim === "ronnyInvoice") {
      drawInvoice(ctx, p);
      continue;
    }
    if (p.anim === "ronnyCoin") {
      drawRonnyCoin(ctx, p);
      continue;
    }
    if (p.anim === "coin") {
      drawCoin(ctx, p);
      continue;
    }
    if (p.anim === "goldNote") {
      drawGoldNote(ctx, p);
      continue;
    }
    if (p.anim === "donNote") {
      drawDonNote(ctx, p);
      continue;
    }
    if (p.anim === "musicNote") {
      drawMusicNote(ctx, p);
      continue;
    }
    if (p.snare) {
      // the thread trailing back to Amber's hand
      const o = p.owner;
      drawThread(ctx, o.x + o.w / 2 + o.facing * o.w * 0.55, o.y + o.h * 0.62, p.vx > 0 ? p.x + 4 : p.x + p.w - 4, p.y + p.h / 2);
    }
    if (p.ball) {
      drawRollingBall(ctx, p);
      continue;
    }
    if (p.anim === "rubiksCube") {
      drawRubiksCube(ctx, p);
      continue;
    }
    if (p.bike) {
      drawBike(ctx, p);
      continue;
    }
    if (p.echo) {
      drawEchoGhost(ctx, p);
      continue;
    }
    if (p.anim === "echoBoard") {
      drawEchoBoard(ctx, p);
      continue;
    }
    if (p.anim === "echoPop") {
      drawEchoPop(ctx, p);
      continue;
    }
    if (p.anim === "hewMerchTee") {
      drawMerchTee(ctx, p);
      continue;
    }
    if (p.anim === "punkRing" || p.anim === "punkBurst") {
      drawPunkRing(ctx, p);
      continue;
    }
    const anim = DRAWN.has(p.anim) ? null : FIGHTER_ANIMS[p.owner.id]?.[p.anim];
    if (!anim && ART[p.anim]) {
      const a = ART[p.anim];
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      if (p.vx < 0) {
        ctx.scale(-1, 1);
      }
      if (p.anim === "shirt") {
        ctx.shadowColor = "hsl(25,100%,55%)";
        ctx.shadowBlur = 14;
      }
      if (a.spin) {
        ctx.rotate(p.age * a.spin);
      } else if (a.roll) {
        // rolling hoop: lean it into the roll with a little wobble
        ctx.rotate(Math.sin(p.age * 0.5) * 0.12);
      }
      if (a.img && a.img.complete && a.img.naturalWidth) {
        const cw = a.img.naturalWidth / a.frames;
        const fr = Math.floor(p.age / a.every) % a.frames;
        const dw = a.w * (p.drawScale ?? 1);
        const dh = dw * a.img.naturalHeight / cw;
        ctx.drawImage(a.img, fr * cw, 0, cw, a.img.naturalHeight, -dw / 2, -dh / 2, dw, dh);
        if (p.anim === "cigarette") {
          // glowing ember on the lit end
          const [tx, ty] = CIG_TIP[fr % CIG_TIP.length];
          const pulse = 0.75 + 0.25 * Math.sin(p.age * 0.6);
          const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, 7);
          g.addColorStop(0, `rgba(255,240,170,${0.95 * pulse})`);
          g.addColorStop(0.35, `rgba(255,140,40,${0.7 * pulse})`);
          g.addColorStop(1, "rgba(255,80,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tx, ty, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "#111";
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "needleRain") {
      drawNeedleRain(ctx, p);
      continue;
    }
    if (!anim && p.anim === "needleFlash") {
      drawNeedleFlash(ctx, p);
      continue;
    }
    if (!anim && p.anim === "sprayJet") {
      drawSprayJet(ctx, p);
      continue;
    }
    if (!anim && p.anim === "fireSpit") {
      drawFireSpit(ctx, p);
      continue;
    }
    if (!anim && p.anim === "hat") {
      // Donny's hat: 6-frame spin from his art, with his purple energy outline
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      if (p.vx < 0) {
        ctx.scale(-1, 1);
      }
      ctx.shadowColor = "hsl(290,100%,65%)";
      ctx.shadowBlur = 16;
      if (hatImg && hatImg.complete && hatImg.naturalWidth) {
        const cw = hatImg.naturalWidth / 6;
        const fr = Math.floor(p.age / 4) % 6;
        const dw = 62;
        const dh = dw * hatImg.naturalHeight / cw;
        ctx.drawImage(hatImg, fr * cw, 0, cw, hatImg.naturalHeight, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.fillStyle = "#101010";
        ctx.beginPath();
        ctx.ellipse(0, 4, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "drumstick") {
      // JT's thrown drumstick, spinning end over end
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.vx < 0 ? -1 : 1, 1);
      ctx.rotate(p.age * 0.5);
      if (drumstickImg && drumstickImg.complete && drumstickImg.naturalWidth) {
        ctx.drawImage(drumstickImg, -24, -24, 48, 48);
      } else {
        ctx.fillStyle = "#e9d7a8";
        ctx.strokeStyle = "#1a1408";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-22, -4, 44, 8, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "pick") {
      // Jackson's Pick Shot: a flaming tortoiseshell pick (drawn art; flips with direction)
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      const dir = p.vx < 0 ? -1 : 1;
      if (pickImg && pickImg.complete && pickImg.naturalWidth) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(dir, 1);
        ctx.drawImage(pickImg, -40, -pickImg.naturalHeight / 2, 64, pickImg.naturalHeight);
        ctx.restore();
        continue;
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 1; i <= 4; i++) {
        ctx.fillStyle = `hsla(${8 + i * 6},100%,60%,${0.35 - i * 0.07})`;
        ctx.beginPath();
        ctx.arc(cx - dir * i * 9, cy, 9 - i * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(p.age * 0.5 * dir);
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.bezierCurveTo(-13, -2, -9, -11, 0, -11);
      ctx.bezierCurveTo(9, -11, 13, -2, 0, 11);
      ctx.fillStyle = "hsl(28,75%,42%)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#140a06";
      ctx.stroke();
      ctx.fillStyle = "hsla(40,90%,75%,0.8)";
      ctx.beginPath();
      ctx.ellipse(-3, -4, 3, 2, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "echo") {
      // Jackson's Slapback Echo: a sound ring, then a smaller echo ring trailing it
      const dir = p.vx < 0 ? -1 : 1;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      const fade = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const rings = [[0, 1], [-dir * 30, 0.6]];
      for (const [off, sc] of rings) {
        for (let i = 0; i < 3; i++) {
          const r = (26 + i * 9) * sc + Math.sin(p.age * 0.5 + i) * 2;
          ctx.strokeStyle = `hsla(${350 + i * 10},100%,${65 - i * 6}%,${0.9 * fade * sc})`;
          ctx.lineWidth = (6 - i * 1.6) * sc;
          ctx.beginPath();
          ctx.ellipse(cx + off - dir * i * 6, cy, r * 0.45, r, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI * 1.5);
          ctx.stroke();
        }
      }
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "shockwave") {
      // JT's Crash Slam: a golden shockwave rolling along the floor
      const t = p.age;
      const dir = p.vx < 0 ? -1 : 1;
      const baseX = p.x + p.w / 2;
      const baseY = p.y + p.h;
      const fade = Math.max(0, 1 - t / p.life);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const r = 18 + i * 10 + Math.sin(t * 0.6 + i) * 3;
        ctx.strokeStyle = `hsla(${(p.hue ?? 46) - i * 8},100%,${70 - i * 8}%,${0.85 * fade})`;
        ctx.lineWidth = 6 - i * 1.5;
        ctx.beginPath();
        ctx.ellipse(baseX - dir * i * 8, baseY, r * 0.7, r, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI * 1.5, false);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(baseX, baseY - 8, 0, baseX, baseY - 8, 34);
      glow.addColorStop(0, `hsla(${(p.hue ?? 46) + 4},100%,85%,${0.7 * fade})`);
      glow.addColorStop(1, `hsla(${p.hue ?? 46},100%,60%,0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(baseX, baseY - 8, 34, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const sx = baseX - dir * (i * 9 + (t * 3) % 9);
        const sy = baseY - ((t * 2 + i * 13) % 22);
        ctx.fillStyle = `hsla(${(p.hue ?? 46) - 6},100%,75%,${0.8 * fade})`;
        ctx.fillRect(sx, sy, 3, 3);
      }
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "bassToss" && guitarImg?.complete && guitarImg.naturalWidth) {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.vx < 0 ? -1 : 1, 1);
      ctx.rotate(p.age * 0.3);
      ctx.imageSmoothingEnabled = false;
      ctx.shadowColor = "hsla(85,100%,60%,0.8)";
      ctx.shadowBlur = 10;
      const gh = 80; // about as long as Hew is tall from waist up
      const gw = gh * (guitarImg.naturalWidth / guitarImg.naturalHeight);
      ctx.drawImage(guitarImg, -gw / 2, -gh / 2, gw, gh);
      ctx.restore();
      continue;
    }
    if (!anim && p.anim === "bassToss") {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.vx < 0 ? -1 : 1, 1);
      ctx.rotate(p.age * 0.3);
      ctx.shadowColor = "hsl(85,100%,60%)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#14110d";
      ctx.strokeStyle = "hsl(85,100%,65%)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(4, -3, 24, 6);
      ctx.restore();
      continue;
    }
    if (!anim) {
      continue;
    }
    const img = getKeyedSprite(anim.url);
    if (!img) {
      loadKeyedSprite(anim.url).catch(() => {
      });
      continue;
    }
    const fw = Math.floor(img.width / anim.frames);
    const fh = img.height;
    // a sheet marked loop cycles (the bottle, the feedback rings, the bolt); any other sheet holds its last frame
    // spec.frameTicks sets how long each frame shows (the beer puddle's four frames take a second each); the default is 4 ticks
    const perFrame = p.spec?.frameTicks ?? 4;
    const frame = anim.loop ? Math.floor(p.age / perFrame) % anim.frames : Math.min(anim.frames - 1, Math.floor(p.age / perFrame));
    // a spec can ask for its own on-screen width (drawW, the grasshopper swarm); the frame keeps its shape at that width
    const dhDefault = 150 * Math.max(1, fh / 128);
    const dw = p.spec?.drawW ?? dhDefault * (fw / fh);
    const dh = p.spec?.drawW ? dw * (fh / fw) : dhDefault;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    if (p.vx < 0) {
      ctx.scale(-1, 1);
    }
    // artDy moves the art within its box, for a sheet whose art sits low or high in its cell (the bottle sits low, the feedback rings a little low)
    ctx.drawImage(img, fw * frame, 0, fw, fh, -dw / 2, -dh / 2 + (p.spec?.artDy ?? 0), dw, dh);
    ctx.restore();
  }
}

// Don's note shot: a pink eighth note with its letter name on the head (the letter was picked from the pool at launch)
function drawDonNote(ctx, p) {
  const bob = Math.sin(p.age * 0.35) * 2;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + bob);
  ctx.rotate(Math.sin(p.age * 0.25) * 0.2);
  ctx.scale(1.3, 1.3);
  ctx.shadowColor = "hsla(330,100%,65%,0.95)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "hsl(330,100%,70%)";
  ctx.strokeStyle = "#2a0010";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-8, 10, 13, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, 8);
  ctx.lineTo(4, -16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -16);
  ctx.quadraticCurveTo(18, -10, 12, 4);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1a0010";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(p.letter ?? "A", -8, 10);
  ctx.restore();
}

// a gold music note (an eighth note), spinning a little as it flies
function drawGoldNote(ctx, p) {
  const bob = Math.sin(p.age * 0.3 + p.wob) * 2;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + bob);
  ctx.rotate(Math.sin(p.age * 0.2 + p.wob) * 0.25);
  ctx.shadowColor = "rgba(255,200,40,0.95)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffd21f";
  ctx.strokeStyle = "#2a1a00";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-5, 9, 8, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, 8);
  ctx.lineTo(2, -13);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, -13);
  ctx.quadraticCurveTo(15, -9, 10, 3);
  ctx.stroke();
  ctx.restore();
}

// a pink heart path, centred on (x, y) with size s
function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.1);
  ctx.bezierCurveTo(x - s, y + s * 0.6, x, y + s * 0.8, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.8, x + s, y + s * 0.6, x + s, y + s * 0.1);
  ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3);
  ctx.closePath();
}

// Don's hypnosis: hearts circle above a frozen fighter's head, with a spiral ring under them
export function drawHypnoHearts(ctx, f, drawX, dy, drawW, drawH) {
  const cx = drawX + drawW / 2;
  const cy = dy - drawH * 0.06;
  const clock = 900 - (f.hypnoT ?? 0);
  ctx.save();
  ctx.strokeStyle = "hsl(330, 95%, 65%)";
  ctx.lineWidth = 2;
  for (let r = 0; r < 2; r++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, drawW * (0.3 + r * 0.14), drawH * (0.04 + r * 0.02), 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.6 - r * 0.2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let k = 0; k < 5; k++) {
    const a = clock * 0.09 + (k * Math.PI * 2) / 5;
    const x = cx + Math.cos(a) * drawW * 0.36;
    const y = cy + Math.sin(a) * drawH * 0.055 - drawH * 0.02;
    const s = 6 + Math.sin(clock * 0.2 + k) * 1.2;
    heartPath(ctx, x, y, s);
    ctx.fillStyle = "hsl(330, 95%, 62%)";
    ctx.strokeStyle = "#2a0010";
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
