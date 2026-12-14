// Riverboat hazard: the paddle wheel at the right edge turns all the time and gives no warning. It sits behind the boat, its hub
// on the deck's top edge, so the deck covers the lower half of it. Its paddles reach down past the rail: a paddle that touches a
// standing fighter hits them, knocking them toward the middle of the deck. Each time a paddle reaches the bottom of the turn, a
// splash plays just left of the wheel, a little way off the paddle tip, its bottom hidden by the planks. The splash is only a
// picture: it does not hit. Every twenty seconds the water it throws forms a puddle on the fighter lane, a slip patch like the
// spilled tray.
// Every number here is a placeholder, to be tuned by feel.
import { applyHit, rectsOverlap } from "./fighter";
import wheelArt from "../assets/stages/riverboat-paddle-wheel.webp";
import splashArt from "../assets/stages/riverboat-splash.webp";
import doorArt from "../assets/stages/riverboat-door.webp";
import spillArt from "../assets/stages/riverboat-spill.webp";
import waiterWalkArt from "../assets/stages/riverboat-waiter-walk.webp";
import waiterFallArt from "../assets/stages/riverboat-waiter-fall.webp";
import { STAGE_W } from "./types";
import { markGround } from "./hazardZones";
import { DOOR_LEFT, DOOR_RIGHT, DOOR_TOP, DOOR_X, FLOOR_TOP, LANE_Y, WATER_Y, WHEEL_X, WHEEL_Y } from "./stages/riverboatLayout";

const load = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const img = new Image();
  img.src = src;
  return img;
};
const wheelImg = load(wheelArt);
const splashImg = load(splashArt);
const doorImg = load(doorArt);
const spillImg = load(spillArt);
const waiterWalkImg = load(waiterWalkArt);
const waiterFallImg = load(waiterFallArt);

const PADDLES = 6;
const WHEEL_R = 170; // the paddle tips reach this far from the hub: the wheel is 340 px across
const TURN_TICKS = 150; // one full turn, 2.5 seconds; each paddle reaches the bottom once per sixth of it
const WHEEL_FRAMES = 6; // the wheel strip: one frame per 10 degrees, six frames to a paddle spacing (60 degrees)
const TIP_HALF = 12; // a paddle's hit box half-size, placed at two points along its length
const PADDLE_DAMAGE = 8;
const PADDLE_KB = 6;
const UPWARD = 0.35;
// the water sheet (riverboat-splash.webp) has twelve cells: cells 1 to 8 are the spray the wheel throws, cells 9 to 12 are the
// ripple of a puddle
const SPLASH_CELLS = 12;
const SPLASH_SPRAY = 8;
const SPLASH_FRAME_TICKS = 4;
const SPLASH_LIFE = SPLASH_SPRAY * SPLASH_FRAME_TICKS;
const PUDDLE_FIRST = 8; // the first puddle cell in the sheet (cell 9)
const PUDDLE_TICKS = 8; // each puddle cell shows this many ticks
const PUDDLE_EVERY = 1200; // a puddle forms every twenty seconds of wheel turning
const PUDDLE_LIFE = 480; // it stays eight seconds, fading over the last one
const PUDDLE_FADE = 60;
const PUDDLE_W = 140; // the puddle's slip zone on the planks
// the cut (tools/sprites/riverboat/cut.py) leaves SPLASH_PAD px around each splash frame, so the frames' bottom row is
// SPLASH_PAD + 1 px above the strip's bottom edge
const SPLASH_PAD = 2;
const SPLASH_GAP = 12; // the splash's right edge sits this far left of the paddle tip at the wheel's left reach
// where the wheel's water lands: the middle of the splash cell (264 px wide), on the fighter lane
const PUDDLE_X = WHEEL_X - WHEEL_R - SPLASH_GAP + SPLASH_PAD - 132;

// The waiter comes out of the cabin door with a tray and walks across the deck. A standing fighter who bumps him makes him
// stumble, and the tray falls: the spilled food is a slip patch on the planks. Every number here is a placeholder.
const WAITER_W = 44; // his box: 44 by 72, feet on the floor
const WAITER_H = 72;
const WAITER_SPEED = 1.3; // px a tick: about 78 px a second
const WAITER_EXIT_X = STAGE_W + 80; // past the right edge by more than his width, so he is fully off the stage
const WAITER_AWAY = 600; // ten seconds before the next one comes out of the door
const WAITER_STUMBLE = 40; // ticks he stumbles after a bump; the tray falls in the first 20
const WAITER_DROP = 10; // he stands this far below the fighter lane, a bit nearer the viewer
const WAITER_LAND = 18; // the tray lands this many ticks into the stumble, when he hits the planks: the spill starts then
const WAITER_WALK_TICKS = 8; // each walk frame shows this many ticks
const FALL_TICKS = [6, 12, 18, 26, 33]; // the fall art's frames change at these ticks of the stumble
const DOOR_FRAMES_OPEN = 5; // the door art's frames 1 to 5 swing it from shut to open; frame 6 is the swing back, not used
const SPILL_W = 110; // the spill's width on the planks
const SPILL_LIFE = 480; // eight seconds, fading over the last one
const SPILL_FADE = 60;
const SPILL_DAMAGE = 3;
const SPILL_KB = 7; // a slip knocks the fighter along the way it was moving: a slide, and a fall
const DOOR_SWING = (75 * Math.PI) / 180; // the kitchen door turns 75 degrees toward the viewer when it is open
const DOOR_SPEED = 0.07; // a fraction of the swing a tick: fully open in about fifteen ticks
const DOOR_LEAD = 30; // the door starts to open this many ticks before a waiter who has been away comes out
const WAITER_FIRST = 60; // the first waiter waits this long, so the door is open before he is in the doorway

// who a paddle hit is credited to: a stand-in owner for applyHit, like the fire's owner in cumAndStayHazards.js
const PADDLE_OWNER = { x: WHEEL_X, y: WHEEL_Y, w: 40, h: 40, facing: -1, attackKind: "heavy", move: null };
// the same for the slip: the spill is nobody's attack
const SPILL_OWNER = { x: DOOR_X, y: FLOOR_TOP, w: 40, h: 40, facing: 1, attackKind: "light", move: null };

export function makeRiverboatHazards() {
  return [
    { kind: "wheel", stage: "riverboat", x: WHEEL_X, y: WHEEL_Y, t: 0, step: -1 },
    { kind: "waiter", stage: "riverboat", x: DOOR_X, state: "away", timer: WAITER_FIRST },
    { kind: "door", stage: "riverboat", p: 0 },
  ];
}

// which paddle step the wheel is on: it advances once each time a paddle passes the bottom of the turn
// (the bottom is at a quarter turn, which is half a step past the step boundaries, hence the 0.5)
function stepAt(t) {
  return Math.floor((PADDLES * t) / TURN_TICKS - 0.5);
}

function paddleHit(px, py, fighters, out) {
  for (const f of fighters) {
    // only a standing fighter is hit: a jump over the deck or a fall clears the paddle
    if (!f.onGround || f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (!rectsOverlap(px - TIP_HALF, py - TIP_HALF, TIP_HALF * 2, TIP_HALF * 2, f.x + 4, f.y + 6, f.w - 8, f.h - 8)) {
      continue;
    }
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: PADDLE_DAMAGE, knockback: PADDLE_KB, angle: Math.PI + UPWARD, owner: PADDLE_OWNER });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind: "paddle", weight: 1 });
  }
}

function tickWheel(hz, list, fighters, out) {
  hz.t++;
  // the CPU keeps out of the paddles' reach: the lower half of the wheel, over the deck
  markGround(hz.x - WHEEL_R, hz.y, WHEEL_R * 2, WHEEL_R);
  const step = stepAt(hz.t);
  if (step !== hz.step) {
    hz.step = step;
    list.push({ kind: "splash", stage: "riverboat", x: hz.x, age: 0 });
  }
  // every twenty seconds the water the wheel throws lands on the fighter lane and makes a puddle
  if (hz.t % PUDDLE_EVERY === 0) {
    addPuddle(list);
  }
  const phase = (2 * Math.PI * hz.t) / TURN_TICKS;
  for (let k = 0; k < PADDLES; k++) {
    const a = phase + (k * Math.PI) / 3;
    // only the paddles in the lower half of the turn sweep the deck
    if (Math.sin(a) <= 0) {
      continue;
    }
    for (const r of [WHEEL_R * 0.8, WHEEL_R]) {
      paddleHit(hz.x + r * Math.cos(a), hz.y + r * Math.sin(a), fighters, out);
    }
  }
}

// a puddle forms where the water lands. If one is still there, it is topped up rather than a second one added.
function addPuddle(list) {
  const old = list.find((h) => h.kind === "puddle");
  if (old) {
    old.age = 0;
  } else {
    list.push({ kind: "puddle", stage: "riverboat", x: PUDDLE_X, age: 0 });
  }
}

function tickSplash(hz, list) {
  hz.age++;
  if (hz.age >= SPLASH_LIFE) {
    list.splice(list.indexOf(hz), 1);
  }
}

// the waiter: walks from the door toward the right edge. A standing fighter he bumps makes him stumble and leaves a spill.
// After the stumble he walks off without stopping for anyone, then waits off the stage before the next one comes out.
function tickWaiter(hz, list, fighters) {
  if (hz.state === "away") {
    hz.timer--;
    if (hz.timer <= 0) {
      hz.x = DOOR_X;
      hz.state = "walk";
    }
    return;
  }
  if (hz.state === "stumble") {
    hz.timer--;
    // the tray lands on the planks when he does: that is when the spill starts
    if (!hz.dropped && WAITER_STUMBLE - hz.timer >= WAITER_LAND) {
      hz.dropped = true;
      list.push({ kind: "spill", stage: "riverboat", x: hz.x, age: 0 });
    }
    if (hz.timer <= 0) {
      hz.state = "exit";
    }
    return;
  }
  if (hz.state === "walk") {
    for (const f of fighters) {
      if (f.onGround && !f.ko && rectsOverlap(hz.x - WAITER_W / 2, FLOOR_TOP - WAITER_H, WAITER_W, WAITER_H, f.x, f.y, f.w, f.h)) {
        hz.state = "stumble";
        hz.timer = WAITER_STUMBLE;
        hz.dropped = false;
        return;
      }
    }
  }
  hz.x += WAITER_SPEED;
  hz.anim = (hz.anim ?? 0) + 1; // the walk cycle's clock
  if (hz.x > WAITER_EXIT_X) {
    hz.state = "away";
    hz.timer = WAITER_AWAY;
  }
}

// a slip patch on the planks: a standing fighter whose feet are in it slides along the way they were moving and falls
function slipOn(left, width, fighters, out, kind) {
  // the CPU keeps off the patch, the same as it keeps off the paddles
  markGround(left, FLOOR_TOP - 12, width, 20);
  for (const f of fighters) {
    if (!f.onGround || f.ko || f.invuln > 0 || f.hitstun > 0) {
      continue;
    }
    if (!rectsOverlap(left, FLOOR_TOP - 12, width, 20, f.x + 4, f.y + f.h - 10, f.w - 8, 10)) {
      continue;
    }
    const side = f.vx !== 0 ? Math.sign(f.vx) : f.facing;
    const angle = side > 0 ? -UPWARD : Math.PI + UPWARD; // the same lift as the paddles, so the fall reads
    applyHit(f, { x: f.x, y: f.y, w: f.w, h: f.h, damage: SPILL_DAMAGE, knockback: SPILL_KB, angle, owner: SPILL_OWNER });
    out.push({ x: f.x + f.w / 2, y: f.y + f.h / 2, fighter: f, kind, weight: 1 });
  }
}

// the spill: the tray's food on the planks, for eight seconds
function tickSpill(hz, list, fighters, out) {
  hz.age++;
  if (hz.age >= SPILL_LIFE) {
    list.splice(list.indexOf(hz), 1);
    return;
  }
  slipOn(hz.x - SPILL_W / 2, SPILL_W, fighters, out, "spill");
}

// the puddle: the water that lands on the fighter lane, the same slip for PUDDLE_LIFE ticks
function tickPuddle(hz, list, fighters, out) {
  hz.age++;
  if (hz.age >= PUDDLE_LIFE) {
    list.splice(list.indexOf(hz), 1);
    return;
  }
  slipOn(hz.x - PUDDLE_W / 2, PUDDLE_W, fighters, out, "puddle");
}

// the kitchen door: it opens DOOR_LEAD ticks before a waiter comes out, stays open while he is in the doorway or walking out
// of it, and shuts again once he is past
function doorOpenFor(w) {
  if (w.state === "away") {
    return w.timer <= DOOR_LEAD;
  }
  return (w.state === "walk" || w.state === "stumble" || w.state === "exit") && w.x < DOOR_X + 60;
}

function tickDoor(hz, list) {
  const open = list.some((h) => h.kind === "waiter" && doorOpenFor(h));
  hz.p = open ? Math.min(1, hz.p + DOOR_SPEED) : Math.max(0, hz.p - DOOR_SPEED);
}

export function tickRiverboatHazards(list, fighters) {
  const out = [];
  for (const hz of [...list]) {
    if (hz.kind === "wheel") {
      tickWheel(hz, list, fighters, out);
    } else if (hz.kind === "splash") {
      tickSplash(hz, list);
    } else if (hz.kind === "waiter") {
      tickWaiter(hz, list, fighters);
    } else if (hz.kind === "spill") {
      tickSpill(hz, list, fighters, out);
    } else if (hz.kind === "puddle") {
      tickPuddle(hz, list, fighters, out);
    } else if (hz.kind === "door") {
      tickDoor(hz, list);
    }
  }
  return out;
}

// which frame of the wheel to show. The art turns 10 degrees a frame and repeats every 60 (one paddle spacing), and its paddles
// sit at 30 degrees, 90, 150 and so on. The hits use the same angle (phase, plus 60 for each paddle), so the picture and the
// hits turn together: at 30 degrees the art is at frame 1.
function frameAt(t) {
  const deg = ((360 * t) / TURN_TICKS) % 60;
  const offset = (((deg - 30) % 60) + 60) % 60; // degrees past frame 1
  return Math.round(offset / 10) % WHEEL_FRAMES;
}

function drawWheel(ctx, hz) {
  if (!wheelImg || !wheelImg.complete || !wheelImg.naturalWidth) {
    return;
  }
  const cell = wheelImg.naturalWidth / WHEEL_FRAMES;
  const size = wheelImg.naturalHeight;
  const frame = frameAt(hz.t);
  // the cell's centre is the hub
  ctx.drawImage(wheelImg, frame * cell, 0, cell, size, hz.x - size / 2, hz.y - size / 2, size, size);
}

function drawSplash(ctx, hz) {
  if (!splashImg || !splashImg.complete || !splashImg.naturalWidth) {
    return;
  }
  const cell = splashImg.naturalWidth / SPLASH_CELLS;
  const ch = splashImg.naturalHeight;
  const frame = Math.min(SPLASH_SPRAY - 1, Math.floor(hz.age / SPLASH_FRAME_TICKS));
  // just left of the paddle tip at the wheel's left reach: the widest frame's right edge sits SPLASH_GAP left of the tip
  const x = hz.x - WHEEL_R - SPLASH_GAP + SPLASH_PAD - cell;
  // the frames' bottom row sits on WATER_Y, under the planks, so the boat covers the bottom of the spray
  const y = WATER_Y - (ch - SPLASH_PAD - 1);
  ctx.drawImage(splashImg, frame * cell, 0, cell, ch, x, y, cell, ch);
}

// the puddle: cells 9 to 12 of the sheet, a ripple on the fighter lane that cycles while it lasts and fades out at the end
function drawPuddle(ctx, hz) {
  if (!splashImg || !splashImg.complete || !splashImg.naturalWidth) {
    return;
  }
  const cell = splashImg.naturalWidth / SPLASH_CELLS;
  const ch = splashImg.naturalHeight;
  const frame = PUDDLE_FIRST + (Math.floor(hz.age / PUDDLE_TICKS) % (SPLASH_CELLS - PUDDLE_FIRST));
  const alpha = hz.age > PUDDLE_LIFE - PUDDLE_FADE ? (PUDDLE_LIFE - hz.age) / PUDDLE_FADE : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  // centred on the puddle's x, its bottom row on the fighter lane
  ctx.drawImage(splashImg, frame * cell, 0, cell, ch, hz.x - cell / 2, LANE_Y - (ch - SPLASH_PAD - 1), cell, ch);
  ctx.restore();
}

// the back layer: the wheel and its splash, drawn before the deck so the boat covers them
export function drawRiverboatHazards(ctx, list) {
  for (const hz of list) {
    if (hz.kind === "wheel") {
      drawWheel(ctx, hz);
    } else if (hz.kind === "splash") {
      drawSplash(ctx, hz);
    }
  }
}

function drawSpill(ctx, hz) {
  const alpha = hz.age > SPILL_LIFE - SPILL_FADE ? (SPILL_LIFE - hz.age) / SPILL_FADE : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (spillImg && spillImg.complete && spillImg.naturalWidth) {
    // the cut tray: centred on the spill's x, its bottom on the fighter lane
    ctx.drawImage(spillImg, hz.x - spillImg.naturalWidth / 2, LANE_Y - spillImg.naturalHeight);
    ctx.restore();
    return;
  }
  // placeholder art, drawn in code until the spill is cut (PROMPTS.md): a pale puddle with a few bits of food
  ctx.fillStyle = "rgba(255,236,190,0.8)";
  ctx.beginPath();
  // drawn on the fighter lane. The slip zone in tickSpill stays on the hit-box floor, which is the lane minus the art's drop
  ctx.ellipse(hz.x, LANE_Y + 2, SPILL_W / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8742a";
  for (const [dx, dy] of [[-30, 0], [10, -1], [32, 1]]) {
    ctx.fillRect(hz.x + dx, LANE_Y + dy, 6, 4);
  }
  ctx.restore();
}

// which cut waiter frame to show: the walk cycle while he walks out, the fall while he stumbles. Null until the art has loaded.
function waiterArt(hz) {
  if (hz.state === "stumble") {
    if (!waiterFallImg || !waiterFallImg.complete || !waiterFallImg.naturalWidth) {
      return null;
    }
    const elapsed = WAITER_STUMBLE - hz.timer;
    return { img: waiterFallImg, frame: FALL_TICKS.filter((t) => elapsed >= t).length, cw: waiterFallImg.naturalWidth / 6, ch: waiterFallImg.naturalHeight };
  }
  if (!waiterWalkImg || !waiterWalkImg.complete || !waiterWalkImg.naturalWidth) {
    return null;
  }
  return { img: waiterWalkImg, frame: Math.floor((hz.anim ?? 0) / WAITER_WALK_TICKS) % 6, cw: waiterWalkImg.naturalWidth / 6, ch: waiterWalkImg.naturalHeight };
}

// placeholder art, drawn in code until the waiter is cut (PROMPTS.md): a white-shirted waiter with a black vest, the tray up
// on his hand while he walks, falling to the planks over the first twenty ticks of a stumble, then gone
function drawWaiter(ctx, hz) {
  if (hz.state === "away") {
    return;
  }
  const x = hz.x;
  const feet = LANE_Y + WAITER_DROP;
  const art = waiterArt(hz);
  if (art) {
    // the cut frame, centred on his x with its feet on his line on the lane
    ctx.drawImage(art.img, art.frame * art.cw, 0, art.cw, art.ch, x - art.cw / 2, feet - art.ch, art.cw, art.ch);
    return;
  }
  const walking = hz.state === "walk" || hz.state === "exit";
  const swing = walking ? Math.sin(hz.x * 0.3) * 5 : 0;
  ctx.fillStyle = "#1e1e28";
  ctx.fillRect(x - 9 + swing, feet - 26, 7, 26);
  ctx.fillRect(x + 2 - swing, feet - 26, 7, 26);
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(x - 11, feet - 52, 22, 27);
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(x - 11, feet - 46, 22, 14);
  ctx.fillStyle = "#d9a27a";
  ctx.beginPath();
  ctx.arc(x, feet - 60, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8b5a2b";
  if (hz.state === "walk") {
    ctx.fillRect(x + 8, feet - 70, 26, 4);
  } else if (hz.state === "stumble") {
    const fall = Math.min(1, (WAITER_STUMBLE - hz.timer) / 20);
    ctx.fillRect(x + 8, feet - 70 + fall * 64, 26, 4);
  }
}

// placeholder art, drawn in code until the door is cut: a cream kitchen door on a left hinge, with a black round window. Closed,
// it covers the cabin's doorway. It swings toward the viewer as the waiter comes through, and the dark room shows behind it.
function drawDoor(ctx, p) {
  const w = DOOR_RIGHT - DOOR_LEFT;
  const h = FLOOR_TOP - DOOR_TOP;
  // the room behind the doorway, so the opening is never see-through to the deck art's old open door
  ctx.fillStyle = "#2a1a10";
  ctx.fillRect(DOOR_LEFT, DOOR_TOP, w, h);
  // the cut door: frames 1 to 5 swing it from shut to open, its bottom on the floor
  if (doorImg && doorImg.complete && doorImg.naturalWidth) {
    const cw = doorImg.naturalWidth / 6;
    const ch = doorImg.naturalHeight;
    const frame = Math.round(Math.max(0, Math.min(1, p)) * (DOOR_FRAMES_OPEN - 1));
    ctx.drawImage(doorImg, frame * cw, 0, cw, ch, DOOR_LEFT, FLOOR_TOP - ch, cw, ch);
    return;
  }
  // the panel swings on the left hinge: its width shrinks as it turns toward the viewer
  const open = Math.max(0, Math.min(1, p));
  const pw = Math.max(4, w * Math.cos(open * DOOR_SWING));
  ctx.fillStyle = "#efe6d0";
  ctx.fillRect(DOOR_LEFT, DOOR_TOP, pw, h);
  // the kick plate along the bottom, a little darker
  ctx.fillStyle = "#c9bfa6";
  ctx.fillRect(DOOR_LEFT, FLOOR_TOP - 24, pw, 24);
  // the round window: a black circle with a light ring
  if (pw > 14) {
    const cx = DOOR_LEFT + pw / 2;
    const cy = DOOR_TOP + 34;
    const r = Math.min(9, pw * 0.3);
    ctx.fillStyle = "#c9bfa6";
    ctx.beginPath();
    ctx.ellipse(cx, cy, r + 2, r + 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// the front layer: the kitchen door, the puddle, the spill and the waiter, drawn over the deck and under the fighters (the stage
// draws this after the deck). With hazards off the list is empty, and the door stays shut.
export function drawRiverboatFront(ctx, list) {
  const door = list ? list.find((h) => h.kind === "door") : null;
  drawDoor(ctx, door ? door.p : 0);
  if (!list) {
    return;
  }
  for (const hz of list) {
    if (hz.kind === "puddle") {
      drawPuddle(ctx, hz);
    }
  }
  for (const hz of list) {
    if (hz.kind === "spill") {
      drawSpill(ctx, hz);
    }
  }
  for (const hz of list) {
    if (hz.kind === "waiter") {
      drawWaiter(ctx, hz);
    }
  }
}
