// Lefty's inside: the bar with its stools, the back-bar shelves and the jukebox. A bar girl stands behind the counter,
// and party goers are along the back of the room. Hazards (beer bottles, the fridge door) are in barHazards.js.
import { STAGE_H, STAGE_W } from "../types";
import barBg from "../../assets/stages/indoor-bar-bg.webp";
import barGirlArt from "../../assets/stages/bar-girl.webp";
import crowdCups from "../../assets/stages/crowd-cups.webp";
import crowdSmokers from "../../assets/stages/crowd-smokers.webp";
import { ROOM_FLOOR_TOP, ROOM_W, ROOM_X0, drawRoom, drawRoomPart, roomPt } from "./roomPaint";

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

// the bar girl: her sprite is 354 x 543, drawn 53 px tall (a fighter's head is about a seventh of its height)
const GIRL_H = 53;
const GIRL_W = (354 / 543) * GIRL_H;
// the counter's top edge and front, in painting px
const COUNTER = { x: 300, y: 400, w: 720, h: 44 };
const GIRL_PT = { x: 660, y: 400 };
// the party goers: crowd groups, 128 px tall (fighter size), standing on the floor behind the fighters
const CROWD_H = 128;

function draw(ctx) {
  if (!bg.ready.ok) {
    ctx.fillStyle = "#120a06";
    ctx.fillRect(-200, -200, STAGE_W + 400, STAGE_H + 400);
    return;
  }
  drawRoom(ctx, bg.img, "#120a06");
  // party goers along the back of the room, on the floor line
  // the groups stand at the room's left and right edges, inside the room
  if (smokers.ready.ok) {
    const w = (smokers.img.naturalWidth / smokers.img.naturalHeight) * CROWD_H;
    ctx.drawImage(smokers.img, ROOM_X0 + 6, ROOM_FLOOR_TOP - CROWD_H, w, CROWD_H);
  }
  if (cups.ready.ok) {
    const w = (cups.img.naturalWidth / cups.img.naturalHeight) * CROWD_H;
    ctx.drawImage(cups.img, ROOM_X0 + ROOM_W - w - 6, ROOM_FLOOR_TOP - CROWD_H, w, CROWD_H);
  }
  // the bar girl stands behind the counter: her head shows above the counter top, the rest is hidden by the counter front
  if (girl.ready.ok) {
    const p = roomPt(GIRL_PT.x, GIRL_PT.y);
    const counterTop = p.y;
    ctx.drawImage(girl.img, p.x - GIRL_W / 2, counterTop - 34, GIRL_W, GIRL_H);
    drawRoomPart(ctx, bg.img, COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h);
  }
}

export const INDOOR_BAR_STAGE = {
  id: "indoor-bar",
  name: "LEFTY'S BAR",
  worldW: STAGE_W,
  spawn: [220, STAGE_W - 264],
  platforms: [{ x: 0, y: ROOM_FLOOR_TOP, w: STAGE_W, h: STAGE_H - ROOM_FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw,
  music: "leftys",
};
