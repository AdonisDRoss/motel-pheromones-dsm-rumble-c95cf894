// Downtown Des Moines from the roof of a train: one run six screens long, over a river. It starts at dusk, the city goes dark across
// a short blend, and the rest of the run is night. The fighters stand on the roof of the car they ride in, high on the screen. Behind
// the cars is the river, calm water down to the track bed, which is gravel with the ties and rails across it. Each car is its own roof,
// with a gap between cars where there is no roof: a fighter who walks off or jumps short falls through and comes back on the nearest
// car. About a minute into the fight the water turns to storm water and it starts to rain. The hazard is the WESTCATE sign that rises
// above the roof every couple of screens (trainHazards.js).
import { STAGE_H, STAGE_W } from "../types";
import duskBgUrl from "../../assets/stages/train-bg-dusk.webp";
import nightBgUrl from "../../assets/stages/train-bg-night.webp";
import passengerUrl from "../../assets/stages/train-car-passenger.webp";
// the freight car with the "RC" spray tag on its side (the plain car is train-car-freight.webp)
import freightUrl from "../../assets/stages/train-car-freight-graffiti.webp";
import calmUrl from "../../assets/stages/train-water-calm.jpg";
import stormUrl from "../../assets/stages/train-water-storm.jpg";
import gravelUrl from "../../assets/stages/train-gravel.jpg";
import skyUrl from "../../assets/stages/train-sky.jpg";

// the run is six screens wide
const TRAIN_W = 6144;
// one screen of dusk at the start (the dusk painting shows once, not tiled again), the city fades to night across BLEND_W,
// and it is night from BLEND_END on
const DUSK_END = 1024;
const BLEND_W = 512;
const BLEND_END = DUSK_END + BLEND_W;

// the roof of the car we ride on: the fighters stand here. The car body runs from the roof to CAR_BOTTOM, and the track bed is below.
export const ROOF_Y = 392;
const FLOOR_TOP = ROOF_Y;
// the visible body of a car, from its roof to the bottom of its wheels, and the track bed and rails below it
const CAR_BODY = 152;
const CAR_BOTTOM = ROOF_Y + CAR_BODY;
const TRACK_TOP = CAR_BOTTOM;
// the ties and rails sit in the top RAIL_BAND rows of the track; the gravel texture starts under them so they cover its top edge
const RAIL_BAND = 14;
const GRAVEL_TOP = TRACK_TOP + RAIL_BAND;
// the river's surface is level with the tops of the train's wheels: it shows below the wheels
const WHEEL_TOP = CAR_BOTTOM - 34;
const WATER_H = TRACK_TOP - WHEEL_TOP;

// each city painting is 2172 wide. Its top 300 rows are the city (the painted track strip is cut off), drawn one screen-tile
// (TILE_W) wide and sitting on the roof line.
const TILE_W = 1024;
const CITY_S = TILE_W / 2172;
const CITY_H = 300 * CITY_S;
const CITY_Y = FLOOR_TOP - CITY_H;

// the cars are 800 x 198 files. Each one is scaled so its visible body (roof to the bottom of its wheels, CAR_BODY) is the same
// height: that puts every car's roof on ROOF_Y and its wheels on the rails, and a standing fighter (about 110 px) reads small against
// them. CAR_LAYOUT gives, from the art, the file row where each car's roof starts (top) and how many rows its body runs (rows).
const CAR_LAYOUT = { passenger: { top: 22, rows: 169 }, freight: { top: 8, rows: 187 } };
// the margins either side of each car's upper body (its side walls, above the wheels) in its 800-px file, from the art. The cars are
// placed by these edges, with CAR_GAP between the side walls.
const CAR_EDGE = { passenger: { l: 27, r: 22 }, freight: { l: 46, r: 32 } };
const carScale = (name) => CAR_BODY / CAR_LAYOUT[name].rows;
// our train: one car after another along the roof, repeating
const OUR_CARS = ["passenger", "passenger", "freight", "passenger"];
// a gap between cars has no roof: a fighter who walks off a car or jumps short falls through to the track, and comes back on the
// nearest car (respawn below). A running jump clears it.
const CAR_GAP = 80;
// every car along the run, left to right: x0 to x1 is its visible roof; dx and dw are where its image is drawn
export const CARS = [];
const bodyW = (name) => (800 - CAR_EDGE[name].l - CAR_EDGE[name].r) * carScale(name);
const CONSIST_W = OUR_CARS.reduce((sum, name) => sum + bodyW(name) + CAR_GAP, 0);
for (let n = 0; n * CONSIST_W < TRAIN_W; n++) {
  let x = n * CONSIST_W;
  for (const name of OUR_CARS) {
    const s = carScale(name);
    const w = bodyW(name);
    CARS.push({ name, x0: x, x1: x + w, dx: x - CAR_EDGE[name].l * s, dw: 800 * s });
    x += w + CAR_GAP;
  }
}
const carCentre = (c) => (c.x0 + c.x1) / 2;
// the WESTCATE sign's poles: the middle of three cars, so each pole stands on a roof and not in a gap
export const SIGN_XS = [1, 4, 7].map((i) => carCentre(CARS[i]));
// the roofs, then the track bed as ground under the whole run: a fighter who falls through a gap lands on it and bounces (fighter.js)
const PLATFORMS_LIST = [
  ...CARS.map((c) => ({ x: c.x0, y: FLOOR_TOP, w: c.x1 - c.x0, h: STAGE_H - FLOOR_TOP, passThrough: false })),
  { x: 0, y: TRACK_TOP, w: TRAIN_W, h: STAGE_H - TRACK_TOP, passThrough: false, ground: true },
];
// a fighter who fell through a gap comes back on the roof of the car nearest to where they fell
function respawn(f) {
  const mid = f.x + f.w / 2;
  let best = CARS[0];
  for (const c of CARS) {
    if (Math.abs(carCentre(c) - mid) < Math.abs(carCentre(best) - mid)) {
      best = c;
    }
  }
  return { x: carCentre(best) - f.w / 2, feet: FLOOR_TOP };
}

// world px per second: the city is far off, the water drifts slowly and storm water faster, and the ties are closest
const SPEED = { city: 16, water: 24, stormWater: 80, ties: 320 };
const TIE_GAP = 40;
const TIE_W = 14;

// the storm: a minute into the fight the water turns to storm water over STORM_RAMP seconds, and the rain comes on over RAIN_RAMP
export const STORM_AT = 60;
const STORM_RAMP = 8;
const RAIN_RAMP = 6;

// the gravel photo is 704 x 384: a band of it, scaled down, makes the track bed
const GRAVEL_TILE_W = 352;

// the sky painting is 1600 x 560 and its edges meet, so it repeats across the run with no seam. It is drawn from the top of the
// stage down to the roof line (so its dark ground strip sits under the river), and scrolls slowly: the far sky moves less than the city.
const SKY_H = ROOF_Y;
const SKY_TILE_W = Math.round((1600 * SKY_H) / 560);
const SKY_SPEED = 6;

// a seeded random, so the rain drops are the same every fight
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DROPS = Array.from({ length: 160 }, () => ({ bx: rnd(), by: rnd(), len: 10 + rnd() * 9, speed: 0.8 + rnd() * 0.5 }));

function loadImage(url) {
  const entry = { img: null, ready: false };
  if (typeof Image !== "undefined") {
    entry.img = new Image();
    entry.img.onload = () => {
      entry.ready = true;
    };
    entry.img.src = url;
  }
  return entry;
}

const cars = {
  passenger: loadImage(passengerUrl),
  freight: loadImage(freightUrl),
};
const WATER = { calm: loadImage(calmUrl), storm: loadImage(stormUrl) };
const GRAVEL = loadImage(gravelUrl);
const SKY = loadImage(skyUrl);

// sky: the top colour and the colour at the city's base. The night layer gets a dark tint over the river, and a dark tint over the sky picture.
const DUSK = { city: loadImage(duskBgUrl), sky: ["#0b1030", "#03050f"], tint: null, skyTint: null };
const NIGHT = { city: loadImage(nightBgUrl), sky: ["#030511", "#010206"], tint: "rgba(2,6,20,0.5)", skyTint: "rgba(2,4,12,0.8)" };

// a picture repeated across x0..x1 in tiles of width tileW (and height h at y), every other tile mirrored so the edges meet
// without a seam. off scrolls it.
function drawTiled(ctx, img, tileW, x0, x1, y, h, off) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  // the picture scrolls right (the train runs left), so each tile sits off px to the right of its place
  for (let k = Math.floor((x0 - off) / tileW) - 1; k * tileW + off < x1; k++) {
    const x = k * tileW + off;
    if (x + tileW < x0) {
      continue;
    }
    if (((k % 2) + 2) % 2 === 0) {
      ctx.drawImage(img, 0, 0, iw, ih, x, y, tileW, h);
    } else {
      ctx.save();
      ctx.translate(x + tileW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, iw, ih, 0, y, tileW, h);
      ctx.restore();
    }
  }
}

function drawCity(ctx, city, off, x0, x1) {
  drawTiled(ctx, city.img, TILE_W, x0, x1, CITY_Y, CITY_H, off);
}

// the river behind the cars: calm water, and the storm water faded in over it
function drawWater(ctx, t, x0, x1, storm) {
  ctx.fillStyle = "#1c4453";
  ctx.fillRect(x0, WHEEL_TOP, x1 - x0, WATER_H);
  if (WATER.calm.ready) {
    drawTiled(ctx, WATER.calm.img, WATER_H, x0, x1, WHEEL_TOP, WATER_H, (t * SPEED.water) % WATER_H);
  }
  if (storm > 0 && WATER.storm.ready) {
    ctx.globalAlpha = storm;
    drawTiled(ctx, WATER.storm.img, WATER_H, x0, x1, WHEEL_TOP, WATER_H, (t * SPEED.stormWater) % WATER_H);
    ctx.globalAlpha = 1;
  }
}

// our own cars along the roof, static: the car bodies under the fighters, with the gaps between them left open
function drawOurCars(ctx, x0, x1) {
  for (const c of CARS) {
    if (c.x1 < x0 || c.x0 > x1) {
      continue;
    }
    const s = carScale(c.name);
    const car = cars[c.name];
    if (car.ready) {
      ctx.drawImage(car.img, c.dx, ROOF_Y - CAR_LAYOUT[c.name].top * s, c.dw, 198 * s);
    }
  }
}

// the track bed: gravel from the rail line down to the bottom of the screen
function drawGravel(ctx, x0, x1, off) {
  ctx.fillStyle = "#2a2521";
  ctx.fillRect(x0, TRACK_TOP, x1 - x0, STAGE_H - TRACK_TOP);
  if (!GRAVEL.ready) {
    return;
  }
  const img = GRAVEL.img;
  const h = STAGE_H - GRAVEL_TOP;
  // the middle band of the photo, 64 rows, scaled to the bed's height with the same proportions
  const sy = 160;
  const sh = 64;
  for (let k = Math.floor((x0 - off) / GRAVEL_TILE_W) - 1; k * GRAVEL_TILE_W + off < x1; k++) {
    const x = k * GRAVEL_TILE_W + off;
    if (x + GRAVEL_TILE_W < x0) {
      continue;
    }
    if (((k % 2) + 2) % 2 === 0) {
      ctx.drawImage(img, 0, sy, img.naturalWidth, sh, x, GRAVEL_TOP, GRAVEL_TILE_W, h);
    } else {
      ctx.save();
      ctx.translate(x + GRAVEL_TILE_W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, sy, img.naturalWidth, sh, 0, GRAVEL_TOP, GRAVEL_TILE_W, h);
      ctx.restore();
    }
  }
}

// the ties and rails, over the gravel
function drawTrack(ctx, t, x0, x1) {
  // the ties and rails sit at fixed offsets below the car bottom
  const tieY = TRACK_TOP + 2;
  const travel = t * SPEED.ties;
  const tieOff = travel % TIE_GAP;
  ctx.fillStyle = "#4a3a2c";
  for (let x = tieOff - TIE_GAP; x < TRAIN_W; x += TIE_GAP) {
    if (x + TIE_W >= x0 && x <= x1) {
      ctx.fillRect(x, tieY, TIE_W, 12);
    }
  }
  ctx.fillStyle = "#6a5440";
  for (let x = tieOff - TIE_GAP; x < TRAIN_W; x += TIE_GAP) {
    if (x + TIE_W >= x0 && x <= x1) {
      ctx.fillRect(x, tieY, TIE_W, 2);
    }
  }

  // the far rail, then the near one a little lower and brighter
  ctx.fillStyle = "#6c747d";
  ctx.fillRect(x0, TRACK_TOP + 4, x1 - x0, 2);
  ctx.fillStyle = "#c9d1d9";
  ctx.fillRect(x0, TRACK_TOP + 10, x1 - x0, 3);
  ctx.fillStyle = "#15181d";
  ctx.fillRect(x0, TRACK_TOP + 13, x1 - x0, 1);
}

// the roof edge runs along each car's roof only, so the gap between two cars stays open
function drawRoofEdge(ctx, x0, x1) {
  for (const c of CARS) {
    const a = Math.max(c.x0, x0);
    const b = Math.min(c.x1, x1);
    if (b <= a) {
      continue;
    }
    ctx.fillStyle = "#3b414c";
    ctx.fillRect(a, FLOOR_TOP, b - a, 3);
    ctx.fillStyle = "#596170";
    ctx.fillRect(a, FLOOR_TOP, b - a, 1);
    ctx.fillStyle = "#1b1e25";
    ctx.fillRect(a, FLOOR_TOP + 3, b - a, 5);
  }
}

// the connection between cars: a bellows under each open roof gap and a coupler at the wheels. The roof gap itself stays open,
// so a fighter can still fall through it.
function drawCouplers(ctx, x0, x1) {
  const top = ROOF_Y + 14;
  const bottom = CAR_BOTTOM - 22;
  for (let i = 0; i + 1 < CARS.length; i++) {
    const gx0 = CARS[i].x1;
    const gx1 = CARS[i + 1].x0;
    if (gx1 <= x0 || gx0 >= x1) {
      continue;
    }
    ctx.fillStyle = "#2a2e38";
    ctx.fillRect(gx0, top, gx1 - gx0, bottom - top);
    ctx.fillStyle = "#1b1e25";
    for (let x = gx0 + 5; x < gx1 - 4; x += 10) {
      ctx.fillRect(x, top, 3, bottom - top);
    }
    ctx.fillStyle = "#3c424d";
    ctx.fillRect(gx0 - 4, CAR_BOTTOM - 22, gx1 - gx0 + 8, 8);
    ctx.fillStyle = "#585f6c";
    ctx.fillRect((gx0 + gx1) / 2 - 6, CAR_BOTTOM - 18, 12, 6);
  }
}

// "#rrggbb" to "rgba(r,g,b,a)"
function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// the sky painting repeated across x0..x1 with no mirroring: its edges meet, so the tiles join without a seam. Only the rows from
// y0 to y1 are drawn (the whole sky by default).
function drawSkyImage(ctx, img, x0, x1, off, y0 = 0, y1 = SKY_H) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const sy = (y0 / SKY_H) * ih;
  const sh = ((y1 - y0) / SKY_H) * ih;
  for (let k = Math.floor((x0 - off) / SKY_TILE_W) - 1; k * SKY_TILE_W + off < x1; k++) {
    const x = k * SKY_TILE_W + off;
    if (x + SKY_TILE_W < x0) {
      continue;
    }
    // one pixel of overlap so the tiles never leave a hairline between them
    ctx.drawImage(img, 0, sy, iw, sh, x, y0, SKY_TILE_W + 1, y1 - y0);
  }
}

// the top of the city painting feathers into the sky picture: the sky is drawn again over the first FEATHER rows of the city, fading
// out towards the city. It is built on a separate canvas with one gradient mask, so there are no bands between steps.
const FEATHER = 40;
let featherCanvas = null;
let featherCtx = null;
function featherSkyOverCity(ctx, layer, off, x0, x1) {
  const main = ctx.canvas;
  if (!featherCanvas) {
    featherCanvas = document.createElement("canvas");
    featherCtx = featherCanvas.getContext("2d");
  }
  if (featherCanvas.width !== main.width || featherCanvas.height !== main.height) {
    featherCanvas.width = main.width;
    featherCanvas.height = main.height;
  }
  const f = featherCtx;
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.clearRect(0, 0, featherCanvas.width, featherCanvas.height);
  f.setTransform(ctx.getTransform());
  f.save();
  f.beginPath();
  f.rect(x0, CITY_Y, x1 - x0, FEATHER);
  f.clip();
  drawSkyImage(f, SKY.img, x0, x1, off, CITY_Y, CITY_Y + FEATHER);
  if (layer.skyTint) {
    f.fillStyle = layer.skyTint;
    f.fillRect(x0, CITY_Y, x1 - x0, FEATHER);
  }
  // keep the sky where the feather starts and fade it to nothing at the bottom of the band
  f.globalCompositeOperation = "destination-in";
  const mask = f.createLinearGradient(0, CITY_Y, 0, CITY_Y + FEATHER);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  f.fillStyle = mask;
  f.fillRect(x0, CITY_Y, x1 - x0, FEATHER);
  f.restore();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(featherCanvas, 0, 0);
  ctx.restore();
}

// one sky, city and river layer (dusk or night) over the visible x range. storm is 0 to 1: how much storm water is over the calm.
function paintLayer(ctx, layer, t, x0, x1, storm) {
  const sky = layer.sky;
  // the sky fills the screen from the top, fading into the dark blue at the city's base; that blue holds down to the
  // river's surface (the wheel tops), and the river takes over below
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WHEEL_TOP);
  skyGrad.addColorStop(0, sky[0]);
  skyGrad.addColorStop(CITY_Y / WHEEL_TOP, sky[1]);
  skyGrad.addColorStop(1, sky[1]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x0, -400, x1 - x0, WHEEL_TOP + 400);

  // the sky painting goes over the colour gradient, with the layer's dark tint for night
  const skyOff = (t * SKY_SPEED) % SKY_TILE_W;
  if (SKY.ready) {
    drawSkyImage(ctx, SKY.img, x0, x1, skyOff);
    if (layer.skyTint) {
      ctx.fillStyle = layer.skyTint;
      ctx.fillRect(x0, 0, x1 - x0, SKY_H);
    }
  }

  if (layer.city.ready) {
    drawCity(ctx, layer.city, t * SPEED.city, x0, x1);
    if (SKY.ready) {
      featherSkyOverCity(ctx, layer, skyOff, x0, x1);
    } else {
      // the painting's top rows are not quite the sky colour: fade them into it so there is no seam
      const fade = ctx.createLinearGradient(0, CITY_Y, 0, CITY_Y + 24);
      fade.addColorStop(0, sky[1]);
      fade.addColorStop(1, withAlpha(sky[1], 0));
      ctx.fillStyle = fade;
      ctx.fillRect(x0, CITY_Y, x1 - x0, 24);
    }
  }

  drawWater(ctx, t, x0, x1, storm);
  if (layer.tint) {
    ctx.fillStyle = layer.tint;
    ctx.fillRect(x0, WHEEL_TOP, x1 - x0, WATER_H);
  }
}

// the night layer is painted into an offscreen canvas, faded in across the blend and composited over the dusk layer
let blendCanvas = null;
let blendCtx = null;

function blendNight(ctx, t, x0, x1, storm) {
  const main = ctx.canvas;
  if (!blendCanvas) {
    blendCanvas = document.createElement("canvas");
    blendCtx = blendCanvas.getContext("2d");
  }
  if (blendCanvas.width !== main.width || blendCanvas.height !== main.height) {
    blendCanvas.width = main.width;
    blendCanvas.height = main.height;
  }
  const b = blendCtx;
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, blendCanvas.width, blendCanvas.height);
  b.setTransform(ctx.getTransform());

  const nx0 = Math.max(x0, DUSK_END);
  b.save();
  b.beginPath();
  b.rect(nx0, -400, x1 - nx0, STAGE_H + 800);
  b.clip();
  paintLayer(b, NIGHT, t, nx0, x1, storm);
  b.restore();

  // transparent where the blend starts, solid where it ends
  b.globalCompositeOperation = "destination-in";
  const fade = b.createLinearGradient(DUSK_END, 0, BLEND_END, 0);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  b.fillStyle = fade;
  b.fillRect(nx0, -400, x1 - nx0, STAGE_H + 800);
  b.globalCompositeOperation = "source-over";

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(blendCanvas, 0, 0);
  ctx.restore();
}

// the fight's clock: it restarts each time a round's fighting starts (onFightStart), so the storm comes a minute into each round.
// Before the first fight starts it reads 0, so the sky stays clear through the intro.
let fightT0 = null;
const nowSec = () => (typeof performance !== "undefined" ? performance.now() : 0) / 1000;
function fightSeconds() {
  return fightT0 === null ? 0 : nowSec() - fightT0;
}

// the storm clock, for the hazards that come with the storm (the lightning in trainHazards.js): the seconds into this fight, and a
// stamp that changes each fight so a new fight can roll afresh
export function stormClock() {
  return { sec: fightSeconds(), stamp: fightT0 };
}

const ramp = (v) => Math.max(0, Math.min(1, v));
// how much storm water is over the calm water, 0 to 1
const stormAmount = (sec) => ramp((sec - STORM_AT) / STORM_RAMP);
// how much rain is falling, 0 to 1
const rainAmount = (sec) => ramp((sec - STORM_AT) / RAIN_RAMP);

// the part of the run the camera can see, with a margin
function viewRange(camera) {
  const zoom = camera?.zoom ?? 1;
  const cx = camera?.cx ?? TRAIN_W / 2;
  const half = STAGE_W / (2 * zoom);
  return { x0: Math.max(-400, cx - half - 80), x1: Math.min(TRAIN_W + 400, cx + half + 80) };
}

// the stage is drawn in world coordinates, over only the part the camera can see
function makeDraw() {
  return function draw(ctx, camera) {
    const t = (typeof performance !== "undefined" ? performance.now() : 0) / 1000;
    const storm = stormAmount(fightSeconds());
    const { x0, x1 } = viewRange(camera);

    if (x1 <= DUSK_END) {
      paintLayer(ctx, DUSK, t, x0, x1, storm);
    } else if (x0 >= BLEND_END) {
      paintLayer(ctx, NIGHT, t, x0, x1, storm);
    } else {
      paintLayer(ctx, DUSK, t, x0, x1, storm);
      blendNight(ctx, t, x0, x1, storm);
    }
    drawOurCars(ctx, x0, x1);
    drawCouplers(ctx, x0, x1);
    drawRoofEdge(ctx, x0, x1);
    drawGravel(ctx, x0, x1, t * SPEED.ties);
    drawTrack(ctx, t, x0, x1);
  };
}

// the rain: thin streaks falling slightly left, drawn over the fighters
function drawRain(ctx, camera) {
  const amount = rainAmount(fightSeconds());
  if (amount <= 0) {
    return;
  }
  const { x0, x1 } = viewRange(camera);
  const sec = fightSeconds();
  const w = x1 - x0;
  const h = STAGE_H + 40;
  const count = Math.round(DROPS.length * amount);
  ctx.save();
  ctx.strokeStyle = `rgba(190,206,226,${0.42 * amount})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const d = DROPS[i];
    const x = x0 + (((d.bx * w + sec * 40) % w) + w) % w;
    const y = -20 + (((d.by * h + sec * 620 * d.speed) % h) + h) % h;
    ctx.moveTo(x, y);
    ctx.lineTo(x - d.len * 0.35, y + d.len);
  }
  ctx.stroke();
  ctx.restore();
}

export const TRAIN_STAGE = {
  id: "train",
  name: "DOWNTOWN TRAIN",
  worldW: TRAIN_W,
  // the fighters start together on the roof, and the camera follows them along the run
  spawn: [220, 760],
  spawnFeet: FLOOR_TOP,
  // one roof per car, with a gap between each: nothing stands in the gaps
  platforms: PLATFORMS_LIST,
  platformIndex: { floor: 0 },
  respawn,
  // each round's fighting starts the storm clock over
  onFightStart: () => {
    fightT0 = nowSec();
  },
  draw: makeDraw(),
  drawFront: drawRain,
  music: "trainDowntown",
};
