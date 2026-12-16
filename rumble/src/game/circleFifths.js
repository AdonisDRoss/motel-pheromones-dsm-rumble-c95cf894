// Don Yeti's ultimate, Circle of Fifths: a glowing wheel of twelve points behind him (the circleBuild, circleSpin and circleBurst strips).
// The ultimate runs 60 ticks: the wheel builds over the first 16, spins until tick 35, then shatters on the Neck Thrust (the hit frame).
import buildArt from "../assets/sprites/don-yeti/circleBuild.webp";
import spinArt from "../assets/sprites/don-yeti/circleSpin.webp";
import burstArt from "../assets/sprites/don-yeti/circleBurst.webp";

const loadImg = (src) => {
  if (typeof Image === "undefined") {
    return null;
  }
  const im = new Image();
  im.src = src;
  return im;
};
// the wheel's ring is about 345 source px across in every strip (the build strip was scaled to match)
const RING_PX = 345;
const BUILD = { img: loadImg(buildArt), frames: 4 };
const SPIN = { img: loadImg(spinArt), frames: 6 };
const BURST = { img: loadImg(burstArt), frames: 5 };

function drawStrip(ctx, art, frame, cx, cy, k, alpha = 1) {
  const im = art.img;
  if (!im || !im.complete || !im.naturalWidth) {
    return;
  }
  const sw = im.naturalWidth / art.frames;
  const sh = im.naturalHeight;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(im, frame * sw, 0, sw, sh, cx - (sw * k) / 2, cy - (sh * k) / 2, sw * k, sh * k);
  ctx.restore();
}

// drawH is the height the fighter's sprite is drawn at, dy its top; the wheel is centred on his body and sized from it
export function drawCircleOfFifths(ctx, f, drawH, dy) {
  if (f.id !== "Don Yeti" || f.moveAnim !== "ultimate" || f.attackKind === "none" || !(f.moveTotal > 0)) {
    return;
  }
  const t = f.moveTotal - f.attackCooldown;
  const k = (drawH * 1.3) / RING_PX;
  const cx = f.x + f.w / 2;
  const cy = dy + drawH * 0.48;
  if (t < 16) {
    drawStrip(ctx, BUILD, Math.min(BUILD.frames - 1, Math.floor(t / 4)), cx, cy, k);
  } else if (t < 35) {
    drawStrip(ctx, SPIN, Math.floor((t - 16) / 3) % SPIN.frames, cx, cy, k);
  } else if (t < 60) {
    drawStrip(ctx, BURST, Math.min(BURST.frames - 1, Math.floor((t - 35) / 5)), cx, cy, k);
  }
}
