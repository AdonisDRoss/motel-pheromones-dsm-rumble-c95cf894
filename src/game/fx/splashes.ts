// Comic-book word splashes (POW, BAM, THWACK, KRAK, SMACK, KO!).

const MAX_SPLASHES = 6;

interface Splash {
  active: boolean;
  text: string;
  x: number;
  y: number;
  vy: number;
  rot: number;
  scale: number;
  life: number;
  maxLife: number;
  color: string;
  outline: string;
}

const pool: Splash[] = Array.from({ length: MAX_SPLASHES }, () => ({
  active: false, text: "", x: 0, y: 0, vy: 0, rot: 0, scale: 1, life: 0, maxLife: 1,
  color: "white", outline: "black",
}));

const HEAVY_WORDS = ["POW!", "BAM!", "KRAK!", "SMACK!", "THWACK!", "WHAM!"];
const KO_WORDS = ["K.O.!", "DOWN!", "OUT!"];

function pickHeavy(): string {
  return HEAVY_WORDS[Math.floor(Math.random() * HEAVY_WORDS.length)];
}

function spawn(): Splash | null {
  // Reuse oldest if all active
  let oldest: Splash | null = null;
  for (const s of pool) {
    if (!s.active) return s;
    if (!oldest || s.life < oldest.life) oldest = s;
  }
  return oldest;
}

export function splashAt(
  x: number, y: number,
  weight: "special" | "super" | "ko",
  text?: string,
) {
  const s = spawn(); if (!s) return;
  s.active = true;
  s.text = text ?? (weight === "ko" ? KO_WORDS[Math.floor(Math.random() * KO_WORDS.length)] : pickHeavy());
  s.x = x;
  s.y = y;
  s.vy = -0.6;
  s.rot = (Math.random() * 0.4 - 0.2);
  s.scale = weight === "ko" ? 1.8 : weight === "super" ? 1.5 : 1.1;
  s.maxLife = weight === "ko" ? 70 : 50;
  s.life = s.maxLife;
  s.color = weight === "ko"
    ? "hsl(0, 95%, 60%)"
    : weight === "super"
    ? "hsl(330, 95%, 62%)"
    : "hsl(52, 100%, 60%)";
  s.outline = "hsl(0, 0%, 8%)";
}

export function tickSplashes() {
  for (const s of pool) {
    if (!s.active) continue;
    s.y += s.vy;
    s.vy *= 0.95;
    s.life--;
    if (s.life <= 0) s.active = false;
  }
}

export function drawSplashes(ctx: CanvasRenderingContext2D) {
  for (const s of pool) {
    if (!s.active) continue;
    const t = s.life / s.maxLife;
    // Pop-in: scale up briefly at the start
    const introT = Math.min(1, (1 - t) * 4);
    const scale = s.scale * (0.4 + 0.6 * introT) * (0.85 + 0.15 * t);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.scale(scale, scale);
    ctx.font = "bold 44px Bangers, Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 8;
    ctx.strokeStyle = s.outline;
    ctx.strokeText(s.text, 0, 0);
    ctx.fillStyle = s.color;
    ctx.fillText(s.text, 0, 0);
    ctx.restore();
  }
}

export function resetSplashes() {
  for (const s of pool) s.active = false;
}