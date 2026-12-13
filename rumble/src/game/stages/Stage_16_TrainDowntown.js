// Downtown Des Moines from the roof of a train: one run six screens long. It starts at dusk, the city goes dark across a
// short blend, and the rest of the run is night. The fighters stand on the roof of the car they ride in, high on the screen,
// with the car's body running under them to the rails. A train on the next track runs behind, smaller and further off, and the
// ties and rails race by under the car. The hazard is the WESTCATE sign that rises above the roof every couple of screens
// (trainHazards.js).
import { STAGE_H, STAGE_W } from "../types";
import duskBgUrl from "../../assets/stages/train-bg-dusk.webp";
import nightBgUrl from "../../assets/stages/train-bg-night.webp";
import locoUrl from "../../assets/stages/train-car-loco.webp";
import passengerUrl from "../../assets/stages/train-car-passenger.webp";
// the freight car with the "RC" spray tag on its side (the plain car is train-car-freight.webp)
import freightUrl from "../../assets/stages/train-car-freight-graffiti.webp";

// the run is six screens wide
const TRAIN_W = 6144;
// one screen of dusk at the start (the dusk painting shows once, not tiled again), the city fades to night across BLEND_W,
// and it is night from BLEND_END on
const DUSK_END = 1024;
const BLEND_W = 512;
const BLEND_END = DUSK_END + BLEND_W;

// the roof of the car we ride on: the fighters stand here. The car body runs from the roof to CAR_BOTTOM, and the ballast and
// rails are below that.
export const ROOF_Y = 375;
const FLOOR_TOP = ROOF_Y;
const CAR_BOTTOM = 504;
const TRACK_TOP = CAR_BOTTOM;

// each city painting is 2172 wide. Its top 300 rows are the city (the painted track strip is cut off), drawn one screen-tile
// (TILE_W) wide and sitting on the roof line.
const TILE_W = 1024;
const CITY_S = TILE_W / 2172;
const CITY_H = 300 * CITY_S;
const CITY_Y = FLOOR_TOP - CITY_H;

// the cars are 800 x 198 files, drawn 520 x 129. Our car is at that size, its roof at ROOF_Y and its body down to CAR_BOTTOM.
const CAR_W = 520;
const CAR_H = 129;
const COUPLER = 8;
// our train: one car after another along the roof, repeating
const OUR_CARS = ["passenger", "passenger", "freight", "passenger"];
// the train on the next track: smaller, its base just behind our roof line, so it reads as further away
const FAR_S = 0.5;
const FAR_W = CAR_W * FAR_S;
const FAR_H = CAR_H * FAR_S;
const FAR_COUPLER = COUPLER * FAR_S;
const FAR_BOTTOM = ROOF_Y + 3;
const FAR_CONSIST = ["loco", "passenger", "freight", "passenger"];
const FAR_LEN = FAR_CONSIST.length * FAR_W + (FAR_CONSIST.length - 1) * FAR_COUPLER;
// a gap between passing trains, so one doesn't follow straight on from the last
const FAR_PERIOD = FAR_LEN + 400;

// world px per second: the city is far off, the far train is far, and the ties are closest
const SPEED = { city: 12, far: 90, ties: 240 };
const TIE_GAP = 40;
const TIE_W = 14;

// fixed ballast stones, scrolling with the ties (the same density as the first one-screen version)
const PEBBLES = [];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < Math.round((90 * TRAIN_W) / TILE_W); i++) {
  PEBBLES.push({
    x: rnd() * TRAIN_W,
    y: TRACK_TOP + 6 + rnd() * (STAGE_H - TRACK_TOP - 10),
    s: 1 + Math.floor(rnd() * 2),
    dark: rnd() < 0.5,
  });
}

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
  loco: loadImage(locoUrl),
  passenger: loadImage(passengerUrl),
  freight: loadImage(freightUrl),
};

const DUSK = { city: loadImage(duskBgUrl), sky: ["#0b1030", "#283a7d"] };
const NIGHT = { city: loadImage(nightBgUrl), sky: ["#030511", "#040d44"] };

// the city tiles are drawn mirrored every other tile, so the painting's two edges meet and the scroll never shows a seam
function drawCity(ctx, city, off, x0, x1) {
  const img = city.img;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  // tile k sits at k * TILE_W - off
  for (let k = Math.floor((x0 + off) / TILE_W) - 1; k * TILE_W - off < x1; k++) {
    const x = k * TILE_W - off;
    if (x + TILE_W < x0) {
      continue;
    }
    if (((k % 2) + 2) % 2 === 0) {
      ctx.drawImage(img, 0, 0, iw, ih, x, CITY_Y, TILE_W, CITY_H);
    } else {
      ctx.save();
      ctx.translate(x + TILE_W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, iw, ih, 0, CITY_Y, TILE_W, CITY_H);
      ctx.restore();
    }
  }
}

// the train on the next track, moving left, smaller and behind us
function drawFarCars(ctx, off, x0, x1) {
  // the lead car's x: it moves left as off grows, and the consist wraps every period
  const lead0 = TRAIN_W - (off % FAR_PERIOD);
  const nMin = Math.floor((x0 - lead0 - FAR_LEN) / FAR_PERIOD);
  const nMax = Math.ceil((x1 - lead0) / FAR_PERIOD);
  for (let n = nMin; n <= nMax; n++) {
    let x = lead0 + n * FAR_PERIOD;
    for (const name of FAR_CONSIST) {
      const car = cars[name];
      if (car.ready && x + FAR_W > x0 && x < x1) {
        ctx.drawImage(car.img, x, FAR_BOTTOM - FAR_H, FAR_W, FAR_H);
      }
      x += FAR_W + FAR_COUPLER;
    }
  }
}

// our own cars, along the roof, static: the car body under the fighters
function drawOurCars(ctx, x0, x1) {
  const step = CAR_W + COUPLER;
  for (let i = Math.floor(x0 / step) - 1; i * step < x1; i++) {
    if (i * step + CAR_W < x0) {
      continue;
    }
    const name = OUR_CARS[((i % OUR_CARS.length) + OUR_CARS.length) % OUR_CARS.length];
    const car = cars[name];
    if (car.ready) {
      ctx.drawImage(car.img, i * step, ROOF_Y, CAR_W, CAR_H);
    }
  }
}

function drawTrack(ctx, t, x0, x1) {
  ctx.fillStyle = "#2a2521";
  ctx.fillRect(x0, TRACK_TOP, x1 - x0, STAGE_H - TRACK_TOP);

  const travel = t * SPEED.ties;
  for (const p of PEBBLES) {
    let x = (p.x - (travel % TRAIN_W)) % TRAIN_W;
    if (x < 0) {
      x += TRAIN_W;
    }
    if (x < x0 - 4 || x > x1) {
      continue;
    }
    ctx.fillStyle = p.dark ? "#1d1915" : "#3d3530";
    ctx.fillRect(x, p.y, p.s + 1, p.s);
  }

  const tieOff = travel % TIE_GAP;
  ctx.fillStyle = "#4a3a2c";
  for (let x = -tieOff; x < TRAIN_W; x += TIE_GAP) {
    if (x + TIE_W >= x0 && x <= x1) {
      ctx.fillRect(x, 508, TIE_W, 18);
    }
  }
  ctx.fillStyle = "#6a5440";
  for (let x = -tieOff; x < TRAIN_W; x += TIE_GAP) {
    if (x + TIE_W >= x0 && x <= x1) {
      ctx.fillRect(x, 508, TIE_W, 2);
    }
  }

  // the far rail, then the near one a little lower and brighter
  ctx.fillStyle = "#6c747d";
  ctx.fillRect(x0, 512, x1 - x0, 2);
  ctx.fillStyle = "#c9d1d9";
  ctx.fillRect(x0, 522, x1 - x0, 3);
  ctx.fillStyle = "#15181d";
  ctx.fillRect(x0, 525, x1 - x0, 1);
}

function drawRoofEdge(ctx, x0, x1) {
  ctx.fillStyle = "#3b414c";
  ctx.fillRect(x0, FLOOR_TOP, x1 - x0, 3);
  ctx.fillStyle = "#596170";
  ctx.fillRect(x0, FLOOR_TOP, x1 - x0, 1);
  ctx.fillStyle = "#1b1e25";
  ctx.fillRect(x0, FLOOR_TOP + 3, x1 - x0, 5);
}

// "#rrggbb" to "rgba(r,g,b,a)"
function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// one sky-and-city layer (dusk or night) over the visible x range
function paintLayer(ctx, layer, t, x0, x1) {
  const sky = layer.sky;
  ctx.fillStyle = sky[1];
  ctx.fillRect(x0, -400, x1 - x0, STAGE_H + 800);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, CITY_Y + 1);
  skyGrad.addColorStop(0, sky[0]);
  skyGrad.addColorStop(1, sky[1]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x0, 0, x1 - x0, CITY_Y + 1);

  if (layer.city.ready) {
    drawCity(ctx, layer.city, t * SPEED.city, x0, x1);
    // the painting's top rows are not quite the sky colour: fade them into it so there is no seam
    const fade = ctx.createLinearGradient(0, CITY_Y, 0, CITY_Y + 24);
    fade.addColorStop(0, sky[1]);
    fade.addColorStop(1, withAlpha(sky[1], 0));
    ctx.fillStyle = fade;
    ctx.fillRect(x0, CITY_Y, x1 - x0, 24);
  }
}

// the night layer is painted into an offscreen canvas, faded in across the blend and composited over the dusk layer
let blendCanvas = null;
let blendCtx = null;

function blendNight(ctx, t, x0, x1) {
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
  paintLayer(b, NIGHT, t, nx0, x1);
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

// the stage is drawn in world coordinates, over only the part the camera can see
function makeDraw() {
  return function draw(ctx, camera) {
    const t = (typeof performance !== "undefined" ? performance.now() : 0) / 1000;
    const zoom = camera?.zoom ?? 1;
    const cx = camera?.cx ?? TRAIN_W / 2;
    const half = STAGE_W / (2 * zoom);
    const x0 = Math.max(-400, cx - half - 80);
    const x1 = Math.min(TRAIN_W + 400, cx + half + 80);

    if (x1 <= DUSK_END) {
      paintLayer(ctx, DUSK, t, x0, x1);
    } else if (x0 >= BLEND_END) {
      paintLayer(ctx, NIGHT, t, x0, x1);
    } else {
      paintLayer(ctx, DUSK, t, x0, x1);
      blendNight(ctx, t, x0, x1);
    }
    drawFarCars(ctx, t * SPEED.far, x0, x1);
    drawOurCars(ctx, x0, x1);
    drawRoofEdge(ctx, x0, x1);
    drawTrack(ctx, t, x0, x1);
  };
}

export const TRAIN_STAGE = {
  id: "train",
  name: "DOWNTOWN TRAIN",
  worldW: TRAIN_W,
  // the fighters start together on the roof, and the camera follows them along the run
  spawn: [220, 760],
  spawnFeet: FLOOR_TOP,
  platforms: [{ x: 0, y: FLOOR_TOP, w: TRAIN_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw: makeDraw(),
  music: "trainDowntown",
};
