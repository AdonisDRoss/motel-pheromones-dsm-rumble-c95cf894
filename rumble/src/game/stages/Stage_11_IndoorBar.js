// Lefty's inside: the bar with its stools, the back-bar shelves and the jukebox. A bar girl stands behind the counter,
// and party goers stand at the room's two ends, in front of the bar. Hazards (beer bottles, the fridge door) are in barHazards.js.
import { STAGE_H, STAGE_W } from "../types";
import barBg from "../../assets/stages/indoor-bar-bg.webp";
import barGirlArt from "../../assets/stages/bar-girl.webp";
import crowdCups from "../../assets/stages/crowd-cups.webp";
import crowdSmokers from "../../assets/stages/crowd-smokers.webp";
import barDoorCracked from "../../assets/stages/bar-door-cracked.webp";
import barDoorOpen from "../../assets/stages/bar-door-open.webp";
import { drawDoorFx } from "../doorFx";
import { ROOM, ROOM_FLOOR_TOP, ROOM_S, artWalls, drawRoom, drawRoomPart, roomPt } from "./roomPaint";

const loadImage = (src) => {
  const img = typeof Image !== "undefined" ? new Image() : null;
  const ready = { ok: false };
  if (img) {
    img.onload = () => {
      ready.ok = true;
    };
    img.src = src;
  }
  return { img, ready };
};
const bg = loadImage(barBg);
const girl = loadImage(barGirlArt);
const cups = loadImage(crowdCups);
const smokers = loadImage(crowdSmokers);

// the room's walls: where the visible art ends, past the dark fade at each side (fighters can't walk out past them)
const WALLS = artWalls(ROOM);

// the bar girl: her sprite is 354 x 543, drawn 53 px tall (a fighter's head is about a seventh of its height)
const GIRL_H = 53;
const GIRL_W = (354 / 543) * GIRL_H;
// the counter's top edge and front, in painting px (the new bar art: the top edge at y 372, the front's base at y 478)
const COUNTER = { x: 322, y: 372, w: 590, h: 106 };
// the bar girl's spot behind the counter, in painting px (the middle of the counter)
const GIRL_PT = { x: 617, y: 372 };

// the left cage door: a breakout door in the left wall. The painting's own door is the shut state. The cracked and open
// frames (bar-door-*.webp, 864 x 1152) are drawn over it, scaled so the frame's posts sit on the painting's door (top y 195,
// base y 476). The sprite's content spans asset x 149..715 and y 51..1103; the painting door's centre is x 132.
export const barDoor = { frame: 0 }; // 0 shut, 1 cracked, 2 open (breakout.js changes it)
const BAR_DOOR = { x: 16.6, y: 181.4, s: 0.2671, w: 864, h: 1152 }; // painting px: the sprite's top-left, and px per asset px
const doorFrames = [null, loadImage(barDoorCracked), loadImage(barDoorOpen)];
// the door's right edge in world x (the breakout's trigger edge) and the point the smoke and sparks come from (the door's middle)
export const BAR_DOOR_EDGE_X = roomPt(16.6 + 715 * 0.2671, 0).x;
export const BAR_DOOR_BREAK = roomPt(132, 330);

// the painting without its cage door: once the door has broken, the gap behind the sprite is dark, not the painted bars.
// The painted frame around the door (the beam above the sprite's lintel, and the post right of the opening) is erased, and
// the gap is filled with wood cut from the open door sprite's own wood (the sprite is drawn over this, so only the gap shows).
// Made once, on an offscreen canvas, from the loaded painting (the shut door keeps the painting as it is).
const FRAME_FILL = {
  header: { x: 80, y: 166, w: 112, h: 40, src: { x: 300, y: 105, w: 200, h: 40 } },
  post: { x: 176, y: 200, w: 16, h: 276, src: { x: 185, y: 300, w: 60, h: 700 } },
};
let barBgNoDoor = null;
function noDoorBg() {
  if (barBgNoDoor) {
    return barBgNoDoor;
  }
  const open = doorFrames[2];
  if (!open.ready.ok) {
    return bg.img; // the sprite is not loaded yet: draw the painting as it is, and try again next frame
  }
  const c = document.createElement("canvas");
  c.width = bg.img.naturalWidth;
  c.height = bg.img.naturalHeight;
  const cx = c.getContext("2d");
  cx.drawImage(bg.img, 0, 0);
  // the cage door's opening in painting px: inside the sprite's frame, from its lintel down to the floor
  const g = cx.createLinearGradient(0, 200, 0, 476);
  g.addColorStop(0, "#120c09");
  g.addColorStop(1, "#050302");
  cx.fillStyle = g;
  cx.fillRect(82, 200, 100, 274);
  // the painted frame is erased and filled with wood from the sprite
  for (const f of [FRAME_FILL.header, FRAME_FILL.post]) {
    cx.clearRect(f.x, f.y, f.w, f.h);
    const s = f.src;
    cx.drawImage(open.img, s.x, s.y, s.w, s.h, f.x, f.y, f.w, f.h);
  }
  barBgNoDoor = c;
  return c;
}

function drawDoor(ctx, frame) {
  const d = doorFrames[frame];
  if (!d || !d.ready.ok) {
    return;
  }
  const p = roomPt(BAR_DOOR.x, BAR_DOOR.y);
  ctx.drawImage(d.img, p.x, p.y, BAR_DOOR.w * BAR_DOOR.s * ROOM_S, BAR_DOOR.h * BAR_DOOR.s * ROOM_S);
}

// the party goers: each group's sheet holds four frames side by side, and one frame is drawn at a time.
// The sheet is 128 px tall (fighter size); its feet sit on the floor line, 124 px down the cell.
export const CROWD_FRAMES = 4;
export const CROWD_FEET_ROW = 124;
export const CROWD_FRAME_MS = { smokers: 220, cups: 140 };
// both groups stand a little bigger than their sheets, and their feet sit a little up the floor, toward the bar
export const CROWD_K = 1.12;
// the smokers are drawn at the size of the party goers with cups at the other end: their figures come out about 104 px tall, the same as
// the cup crowd's (about 92 px in its sheet, at CROWD_K)
export const SMOKER_K = 1;
export const CROWD_LIFT = 10;

// the smoker sheet, with the fence post behind the smoker girl cut out. It is made once, from the loaded sheet, on an offscreen
// canvas (the basement's crowd uses the sheet as it is). Frame-local px: the top rail is right of her elbow and above y 76, the
// two posts run down from y 74 to 112 right of x 58, and the bottom rail sits above y 120 right of her boots.
let smokersCut = null;
export function cutRailing(img) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const cw = w / CROWD_FRAMES;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const cx = c.getContext("2d");
  cx.drawImage(img, 0, 0);
  const data = cx.getImageData(0, 0, w, h);
  const px = data.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lx = x % cw;
      const i = (y * w + x) * 4;
      const r = px[i];
      const b = px[i + 2];
      // the posts: from x 58 down the whole run, and from x 54 below her elbow (her legs are left of 52 in every frame)
      const post = (lx >= 58 && y >= 74 && y <= 121) || (lx >= 54 && y >= 84 && y <= 121);
      const top = lx >= 62 && y >= 66 && y <= 76;
      const bottom = lx >= 53 && y >= 104 && y <= 120;
      // the bottom rail left of the boots is warm brown; the jeans there are blue, so they stay
      const bottomWarm = lx >= 44 && lx < 53 && y >= 108 && y <= 117 && r - b > 14;
      if (post || top || bottom || bottomWarm) {
        px[i + 3] = 0;
      }
    }
  }
  cx.putImageData(data, 0, 0);
  return c;
}

// one party-goer group: its current frame, feet on the floor line, at world x
// floorY: where the floor line is for this room (the bar uses ROOM_FLOOR_TOP; the lot's sidewalk passes its own)
export function drawCrowd(ctx, src, ms, x, now, k = CROWD_K, floorY = ROOM_FLOOR_TOP) {
  const w = src.naturalWidth || src.width;
  const h = src.naturalHeight || src.height;
  const cw = w / CROWD_FRAMES;
  const frame = Math.floor(now / ms) % CROWD_FRAMES;
  const dw = cw * k;
  const dh = h * k;
  ctx.drawImage(src, frame * cw, 0, cw, h, x, floorY - CROWD_LIFT - CROWD_FEET_ROW * k, dw, dh);
}

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#120a06";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  // a broken door shows the dark gap behind it, with the painted cage erased
  drawRoom(ctx, barDoor.frame > 0 ? noDoorBg() : bg.img, "#120a06");
  drawDoor(ctx, barDoor.frame);
  const now = typeof performance !== "undefined" ? performance.now() : 0;
  // the bar girl stands behind the counter: her head shows above the counter top, the rest is hidden by the counter front
  if (girl.ready.ok) {
    const p = roomPt(GIRL_PT.x, GIRL_PT.y);
    ctx.drawImage(girl.img, p.x - GIRL_W / 2, p.y - 34, GIRL_W, GIRL_H);
  }
  drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h);
  // the party goers stand at the room's two ends, in front of the bar: drawn after the counter, so it never cuts across them
  if (smokers.ready.ok) {
    smokersCut = smokersCut || cutRailing(smokers.img);
    drawCrowd(ctx, smokersCut, CROWD_FRAME_MS.smokers, WALLS.l + 6, now, SMOKER_K);
  }
  if (cups.ready.ok) {
    const cw = (cups.img.naturalWidth / CROWD_FRAMES) * CROWD_K;
    drawCrowd(ctx, cups.img, CROWD_FRAME_MS.cups, WALLS.r - cw - 6, now);
  }
  // the smoke and sparks of a door that has just broken, over everything
  drawDoorFx(ctx);
}

export const INDOOR_BAR_STAGE = {
  id: "indoor-bar",
  name: "LEFTY'S BAR",
  worldW: STAGE_W,
  walls: WALLS,
  spawn: [WALLS.l + 24, WALLS.r - 96],
  platforms: [{ x: 0, y: ROOM_FLOOR_TOP, w: STAGE_W, h: STAGE_H - ROOM_FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  // Donny's bar: "Swagger" (the old Cecil master stays on the alley stage)
  music: "donny",
};
