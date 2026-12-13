// Downtown Des Moines from the roof of a moving train, at dusk and at night. The roof is the floor.
// The city scrolls slowly behind, a consist (loco, passenger, freight, passenger) passes on the next track, and the track
// under the roof is drawn in code so the ties and rails race by. The hazard is the WESTCATE sign on the roof (trainHazards.js).
import { STAGE_H } from "../types";
import duskBgUrl from "../../assets/stages/train-bg-dusk.webp";
import nightBgUrl from "../../assets/stages/train-bg-night.webp";
import locoUrl from "../../assets/stages/train-car-loco.webp";
import passengerUrl from "../../assets/stages/train-car-passenger.webp";
// the freight car with the "RC" spray tag on its side (the plain car is train-car-freight.webp)
import freightUrl from "../../assets/stages/train-car-freight-graffiti.webp";

export const TRAIN_W = 1024;
// the roof of the train: the fighters stand here
const FLOOR_TOP = STAGE_H - 80;

// each city painting is 2172 wide. Its top 300 rows are the city (the painted track strip is cut off), drawn at the world's scale
// and sitting on the roof line.
const CITY_S = TRAIN_W / 2172;
const CITY_H = 300 * CITY_S;
const CITY_Y = FLOOR_TOP - CITY_H;

// cars on the next track: each file is 800 x 198, drawn at 520 x 129, bottoms just under the roof line
const CAR_W = 520;
const CAR_H = 129;
const COUPLER = 8;
const CAR_BOTTOM = FLOOR_TOP + 8;
// the loco leads and faces left, the way this train's neighbour is running
const CONSIST = ["loco", "passenger", "freight", "passenger"];
const CONSIST_LEN = CONSIST.length * CAR_W + (CONSIST.length - 1) * COUPLER;
// a gap between passing trains, so one doesn't follow straight on from the last
const CONSIST_PERIOD = CONSIST_LEN + 520;

// world px per second: the city is far off, the passing cars are close, the ties are closest
const SPEED = { city: 12, cars: 150, ties: 240 };
const TIE_GAP = 40;
const TIE_W = 14;

// fixed ballast stones, scrolling with the ties
const PEBBLES = [];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 90; i++) {
  PEBBLES.push({
    x: rnd() * TRAIN_W,
    y: FLOOR_TOP + 12 + rnd() * (STAGE_H - FLOOR_TOP - 16),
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

// the city tiles are drawn mirrored every other tile, so the painting's two edges meet and the scroll never shows a seam
function drawCity(ctx, city, off) {
  const img = city.img;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const k0 = Math.floor(off / TRAIN_W);
  for (let k = k0; k <= k0 + 1; k++) {
    const x = k * TRAIN_W - off;
    if (k % 2 === 0) {
      ctx.drawImage(img, 0, 0, iw, ih, x, CITY_Y, TRAIN_W, CITY_H);
    } else {
      ctx.save();
      ctx.translate(x + TRAIN_W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, iw, ih, 0, CITY_Y, TRAIN_W, CITY_H);
      ctx.restore();
    }
  }
}

function drawCars(ctx, off) {
  // the lead car's x: it moves left as off grows, and the consist wraps every period
  const lead = TRAIN_W - (off % CONSIST_PERIOD);
  for (let n = -1; n <= 0; n++) {
    let x = lead + n * CONSIST_PERIOD;
    if (x > TRAIN_W || x + CONSIST_LEN < 0) {
      continue;
    }
    for (const name of CONSIST) {
      const car = cars[name];
      if (car.ready) {
        ctx.drawImage(car.img, x, CAR_BOTTOM - CAR_H, CAR_W, CAR_H);
      }
      x += CAR_W + COUPLER;
    }
  }
}

function drawTrack(ctx, t) {
  const top = FLOOR_TOP + 8;
  ctx.fillStyle = "#2a2521";
  ctx.fillRect(0, top, TRAIN_W, STAGE_H - top);

  const travel = t * SPEED.ties;
  for (const p of PEBBLES) {
    let x = (p.x - (travel % TRAIN_W)) % TRAIN_W;
    if (x < 0) {
      x += TRAIN_W;
    }
    ctx.fillStyle = p.dark ? "#1d1915" : "#3d3530";
    ctx.fillRect(x, p.y, p.s + 1, p.s);
  }

  const tieOff = travel % TIE_GAP;
  ctx.fillStyle = "#4a3a2c";
  for (let x = -tieOff; x < TRAIN_W; x += TIE_GAP) {
    ctx.fillRect(x, 508, TIE_W, 18);
  }
  ctx.fillStyle = "#6a5440";
  for (let x = -tieOff; x < TRAIN_W; x += TIE_GAP) {
    ctx.fillRect(x, 508, TIE_W, 2);
  }

  // the far rail, then the near one a little lower and brighter
  ctx.fillStyle = "#6c747d";
  ctx.fillRect(0, 512, TRAIN_W, 2);
  ctx.fillStyle = "#c9d1d9";
  ctx.fillRect(0, 522, TRAIN_W, 3);
  ctx.fillStyle = "#15181d";
  ctx.fillRect(0, 525, TRAIN_W, 1);
}

function drawRoofEdge(ctx) {
  ctx.fillStyle = "#3b414c";
  ctx.fillRect(0, FLOOR_TOP, TRAIN_W, 3);
  ctx.fillStyle = "#596170";
  ctx.fillRect(0, FLOOR_TOP, TRAIN_W, 1);
  ctx.fillStyle = "#1b1e25";
  ctx.fillRect(0, FLOOR_TOP + 3, TRAIN_W, 5);
}

// "#rrggbb" to "rgba(r,g,b,a)"
function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// sky: [top colour, colour at the painting's top edge]
function makeDraw(city, sky) {
  return function draw(ctx) {
    ctx.fillStyle = sky[1];
    ctx.fillRect(-200, -200, TRAIN_W + 400, STAGE_H + 400);
    const t = (typeof performance !== "undefined" ? performance.now() : 0) / 1000;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, CITY_Y + 1);
    skyGrad.addColorStop(0, sky[0]);
    skyGrad.addColorStop(1, sky[1]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, TRAIN_W, CITY_Y + 1);

    if (city.ready) {
      drawCity(ctx, city, (t * SPEED.city) % (TRAIN_W * 2));
      // the painting's top rows are not quite the sky colour: fade them into it so there is no seam
      const fade = ctx.createLinearGradient(0, CITY_Y, 0, CITY_Y + 24);
      fade.addColorStop(0, sky[1]);
      fade.addColorStop(1, withAlpha(sky[1], 0));
      ctx.fillStyle = fade;
      ctx.fillRect(0, CITY_Y, TRAIN_W, 24);
    }
    drawCars(ctx, t * SPEED.cars);
    drawRoofEdge(ctx);
    drawTrack(ctx, t);
  };
}

const DUSK_CITY = loadImage(duskBgUrl);
const NIGHT_CITY = loadImage(nightBgUrl);

export const TRAIN_DUSK_STAGE = {
  id: "train_dusk",
  name: "DOWNTOWN TRAIN: DUSK",
  worldW: TRAIN_W,
  // fighters start on the roof, well apart
  spawn: [220, TRAIN_W - 264],
  spawnFeet: FLOOR_TOP,
  platforms: [{ x: 0, y: FLOOR_TOP, w: TRAIN_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw: makeDraw(DUSK_CITY, ["#0b1030", "#283a7d"]),
  music: "trainDowntown",
};

export const TRAIN_NIGHT_STAGE = {
  id: "train_night",
  name: "DOWNTOWN TRAIN: NIGHT",
  worldW: TRAIN_W,
  spawn: [220, TRAIN_W - 264],
  spawnFeet: FLOOR_TOP,
  platforms: [{ x: 0, y: FLOOR_TOP, w: TRAIN_W, h: STAGE_H - FLOOR_TOP, passThrough: false }],
  platformIndex: { floor: 0 },
  draw: makeDraw(NIGHT_CITY, ["#030511", "#040d44"]),
  music: "trainDowntown",
};
