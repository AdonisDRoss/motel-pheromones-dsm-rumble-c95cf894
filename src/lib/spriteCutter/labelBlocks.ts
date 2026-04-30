// Label-block detector.
//
// For "design sheets" like JT v3, where each animation lives in a labeled
// block (e.g. "9. LIGHT ATTACK 1 — 3 SPRITES") and blocks are arranged in a
// regular grid of blocks but the sprites *inside* each block vary in width
// and count, this module:
//
//   1. Finds the block-grid lines (thin gray separators).
//   2. Skips the top label band inside each block.
//   3. Runs connected-component analysis on the remaining region to extract
//      tight sprite bounding boxes, sorted left-to-right.
//   4. Normalizes all sprites in one anim to a common cell size, bottom-center
//      anchored, ready to render as a horizontal strip.

export interface BlockRect {
  /** Index of this block in row-major order (0-based). */
  index: number;
  /** Outer block bounds (including label). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Tight bounding boxes of each sprite inside the block, sorted L→R. */
  sprites: { x: number; y: number; w: number; h: number }[];
  /** Estimated cell size to normalize this anim's strip to (max sprite w/h). */
  cellW: number;
  cellH: number;
}

export interface LabelBlockSettings {
  /** Detected block grid: cols × rows of *blocks*. */
  blockCols: number;
  blockRows: number;
  /** Detected block rectangles in row-major order. */
  blocks: BlockRect[];
  /** Image dimensions. */
  imgW: number;
  imgH: number;
}

const ALPHA_THRESHOLD = 16;
/** Pixels lighter than this in all channels are treated as "background". */
const BG_LIGHT_MIN = 232;
/** Top of each block reserved for the label text. */
const LABEL_BAND_PX = 36;
/** Min sprite bounding box dimensions (filters noise / label artifacts). */
const MIN_SPRITE_W = 18;
const MIN_SPRITE_H = 28;

function readImage(img: HTMLImageElement): {
  data: Uint8ClampedArray;
  w: number;
  h: number;
} {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);
  return { data: ctx.getImageData(0, 0, w, h).data, w, h };
}

/** A pixel is "foreground" (sprite-y) if it has alpha and isn't near-white. */
function isFg(r: number, g: number, b: number, a: number): boolean {
  if (a < ALPHA_THRESHOLD) return false;
  return !(r >= BG_LIGHT_MIN && g >= BG_LIGHT_MIN && b >= BG_LIGHT_MIN);
}

/**
 * Find the long horizontal/vertical separator lines that divide blocks.
 * A separator row/column is one where almost every pixel is background.
 * Returns the *centers* of each separator band.
 */
function findSeparatorBands(
  hist: Uint32Array,
  total: number,
  fillRatio: number,
): number[] {
  const isSep = new Array<boolean>(hist.length);
  const threshold = Math.floor(total * fillRatio);
  for (let i = 0; i < hist.length; i++) isSep[i] = hist[i] <= threshold;

  const centers: number[] = [];
  let i = 0;
  while (i < isSep.length) {
    if (!isSep[i]) {
      i++;
      continue;
    }
    const start = i;
    while (i < isSep.length && isSep[i]) i++;
    const end = i;
    centers.push(Math.floor((start + end) / 2));
  }
  return centers;
}

/**
 * Convert a list of separator centers into block ranges. We treat the FIRST
 * separator (image edge) as the start of block 0, the next as the end of
 * block 0 / start of block 1, etc.
 */
function bandsToRanges(
  centers: number[],
  imgEnd: number,
  minBlockSize: number,
): { start: number; end: number }[] {
  // Guarantee the image edges are present.
  const pts = [0, ...centers, imgEnd].sort((a, b) => a - b);
  // Dedupe near-duplicates.
  const uniq: number[] = [];
  for (const p of pts) {
    if (uniq.length === 0 || p - uniq[uniq.length - 1] > 4) uniq.push(p);
  }
  const ranges: { start: number; end: number }[] = [];
  for (let i = 0; i < uniq.length - 1; i++) {
    const s = uniq[i];
    const e = uniq[i + 1];
    if (e - s >= minBlockSize) ranges.push({ start: s, end: e });
  }
  return ranges;
}

/** Connected-components flood-fill returning bounding boxes within a region. */
function findSpriteBoxes(
  data: Uint8ClampedArray,
  imgW: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): { x: number; y: number; w: number; h: number }[] {
  // Local visited mask sized to the region.
  const visited = new Uint8Array(rw * rh);
  const boxes: { x: number; y: number; w: number; h: number }[] = [];

  const stack: number[] = [];
  for (let ly = 0; ly < rh; ly++) {
    for (let lx = 0; lx < rw; lx++) {
      const localIdx = ly * rw + lx;
      if (visited[localIdx]) continue;
      const gx = rx + lx;
      const gy = ry + ly;
      const p = (gy * imgW + gx) * 4;
      if (!isFg(data[p], data[p + 1], data[p + 2], data[p + 3])) {
        visited[localIdx] = 1;
        continue;
      }

      // BFS / iterative flood-fill.
      let minX = lx, maxX = lx, minY = ly, maxY = ly;
      stack.length = 0;
      stack.push(localIdx);
      visited[localIdx] = 1;
      while (stack.length) {
        const idx = stack.pop()!;
        const x = idx % rw;
        const y = (idx / rw) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        // 8-connected neighborhood — sprites have anti-aliased edges, so we
        // need to bridge 1-px diagonal gaps.
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= rw || ny >= rh) continue;
            const ni = ny * rw + nx;
            if (visited[ni]) continue;
            const np = ((ry + ny) * imgW + (rx + nx)) * 4;
            if (isFg(data[np], data[np + 1], data[np + 2], data[np + 3])) {
              visited[ni] = 1;
              stack.push(ni);
            } else {
              visited[ni] = 1;
            }
          }
        }
      }

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      if (bw >= 6 && bh >= 6) {
        boxes.push({ x: rx + minX, y: ry + minY, w: bw, h: bh });
      }
    }
  }

  // ---- Merge horizontally-overlapping or vertically-stacked components ----
  // Sprites often break into multiple components (head, torso, legs separated
  // by anti-aliasing gaps) so we union any two boxes whose horizontal extents
  // overlap by >40% of the smaller box.
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlap = Math.max(
          0,
          Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
        );
        const minW = Math.min(a.w, b.w);
        if (overlap > minW * 0.4) {
          const nx = Math.min(a.x, b.x);
          const ny = Math.min(a.y, b.y);
          const nw = Math.max(a.x + a.w, b.x + b.w) - nx;
          const nh = Math.max(a.y + a.h, b.y + b.h) - ny;
          boxes.splice(j, 1);
          boxes[i] = { x: nx, y: ny, w: nw, h: nh };
          merged = true;
          break outer;
        }
      }
    }
  }

  // Drop too-small fragments (label letters, dust specks).
  const filtered = boxes.filter((b) => b.w >= MIN_SPRITE_W && b.h >= MIN_SPRITE_H);
  // Sort left to right.
  filtered.sort((a, b) => a.x - b.x);
  return filtered;
}

/**
 * Detect the label-block layout of a sheet.
 *
 * @param hintCols / hintRows  optional expected block grid (e.g. 4×8 = 32).
 *                              When provided, we'll trim/pad detected ranges
 *                              toward those numbers if reasonable.
 */
export function detectLabelBlocks(
  img: HTMLImageElement,
  hintCols?: number,
  hintRows?: number,
): LabelBlockSettings {
  const { data, w, h } = readImage(img);

  // Per-column / per-row foreground counts (excluding near-white background).
  const colFg = new Uint32Array(w);
  const rowFg = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (isFg(data[p], data[p + 1], data[p + 2], data[p + 3])) {
        colFg[x]++;
        rowFg[y]++;
      }
    }
  }

  // Vertical separator columns ≈ rows where the column is almost entirely BG.
  const vCenters = findSeparatorBands(colFg, h, 0.005);
  const hCenters = findSeparatorBands(rowFg, w, 0.005);

  // Convert to block ranges (need at least ~80px to count as a block).
  let xRanges = bandsToRanges(vCenters, w, 80);
  let yRanges = bandsToRanges(hCenters, h, 80);

  // If hints provided and detected count is way off, fall back to even split.
  if (hintCols && Math.abs(xRanges.length - hintCols) > 1) {
    xRanges = evenSplit(0, w, hintCols);
  }
  if (hintRows && Math.abs(yRanges.length - hintRows) > 1) {
    yRanges = evenSplit(0, h, hintRows);
  }

  const blocks: BlockRect[] = [];
  let idx = 0;
  for (const yr of yRanges) {
    for (const xr of xRanges) {
      const bx = xr.start;
      const by = yr.start;
      const bw = xr.end - xr.start;
      const bh = yr.end - yr.start;
      // Sprite-only sub-region (skip label band).
      const sx = bx;
      const sy = by + LABEL_BAND_PX;
      const sw = bw;
      const sh = Math.max(0, bh - LABEL_BAND_PX);
      const sprites = sh > 0 ? findSpriteBoxes(data, w, sx, sy, sw, sh) : [];
      const cellW = sprites.reduce((m, s) => Math.max(m, s.w), 0);
      const cellH = sprites.reduce((m, s) => Math.max(m, s.h), 0);
      blocks.push({
        index: idx++,
        x: bx,
        y: by,
        w: bw,
        h: bh,
        sprites,
        cellW,
        cellH,
      });
    }
  }

  return {
    blockCols: xRanges.length,
    blockRows: yRanges.length,
    blocks,
    imgW: w,
    imgH: h,
  };
}

function evenSplit(
  start: number,
  end: number,
  n: number,
): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  const step = (end - start) / n;
  for (let i = 0; i < n; i++) {
    out.push({
      start: Math.round(start + i * step),
      end: Math.round(start + (i + 1) * step),
    });
  }
  return out;
}

/**
 * Render a normalized horizontal strip for one block:
 * frames × max(frameW), bottom-center anchored, transparent background.
 */
export function renderBlockStrip(
  img: HTMLImageElement,
  block: BlockRect,
  /** If provided, override the auto-computed cell size for this strip. */
  override?: { cellW?: number; cellH?: number },
): HTMLCanvasElement {
  const cellW = Math.max(1, override?.cellW ?? block.cellW);
  const cellH = Math.max(1, override?.cellH ?? block.cellH);
  const frames = Math.max(1, block.sprites.length);

  const out = document.createElement("canvas");
  out.width = cellW * frames;
  out.height = cellH;
  const octx = out.getContext("2d")!;
  octx.imageSmoothingEnabled = false;

  for (let i = 0; i < block.sprites.length; i++) {
    const s = block.sprites[i];
    // Bottom-center anchor inside the cell.
    const dx = i * cellW + Math.floor((cellW - s.w) / 2);
    const dy = cellH - s.h;
    octx.drawImage(img, s.x, s.y, s.w, s.h, dx, dy, s.w, s.h);
  }
  return out;
}