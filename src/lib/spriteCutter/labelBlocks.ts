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

/**
 * "Chrome" pixels are everything that is NOT actual sprite content:
 *   - near-white background
 *   - the magenta / hot-pink divider lines drawn by the sheet generator
 *   - the yellow / green label-band text and rules
 *
 * A separator row/column has a HIGH ratio of chrome pixels (~99%+), which is
 * how we distinguish it from a sprite row (lots of greens/dark colors) even
 * when the divider itself is brightly colored and would otherwise count as
 * "foreground" under the simple alpha+lightness test.
 */
function isChrome(r: number, g: number, b: number, a: number): boolean {
  if (a < ALPHA_THRESHOLD) return true;
  // Near-white background.
  if (r >= BG_LIGHT_MIN && g >= BG_LIGHT_MIN && b >= BG_LIGHT_MIN) return true;
  // Magenta / hot-pink divider line (high R, low G, high B).
  if (r >= 200 && b >= 120 && g <= 120 && r > g + 60) return true;
  // Bright yellow label text (high R, high G, low B) — common label color.
  if (r >= 200 && g >= 180 && b <= 120) return true;
  // Bright green sprite-bbox annotation (only present if cutter already drew on
  // top of the input — defensive for re-uploaded screenshots).
  if (g >= 200 && r <= 150 && b <= 150) return true;
  return false;
}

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
 * A pixel is "sprite content" if it is foreground AND not part of the chrome
 * (dividers / labels). This is the key signal for separator-row detection.
 */
function isSpritePx(r: number, g: number, b: number, a: number): boolean {
  if (a < ALPHA_THRESHOLD) return false;
  return !isChrome(r, g, b, a);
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
      if (!isSpritePx(data[p], data[p + 1], data[p + 2], data[p + 3])) {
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
            if (isSpritePx(data[np], data[np + 1], data[np + 2], data[np + 3])) {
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

  // Per-column / per-row SPRITE-CONTENT counts. We classify each pixel as one
  // of: chrome (background, divider lines, label text) vs sprite content.
  // A separator row has ~0 sprite-content pixels even though it may be full
  // of magenta-divider or yellow-label pixels.
  const colFg = new Uint32Array(w);
  const rowFg = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (isSpritePx(data[p], data[p + 1], data[p + 2], data[p + 3])) {
        colFg[x]++;
        rowFg[y]++;
      }
    }
  }

  // A column/row is a separator if very few pixels are sprite-content.
  // 1.5% tolerates label-text bleed-through and AA fringes near sprite edges.
  const vCenters = findSeparatorBands(colFg, h, 0.015);
  const hCenters = findSeparatorBands(rowFg, w, 0.015);

  // Convert to block ranges (need at least ~80px to count as a block).
  let xRanges = bandsToRanges(vCenters, w, 80);
  let yRanges = bandsToRanges(hCenters, h, 80);

  // If hints provided and detected count is off, snap to the nearest exact
  // count instead of falling back to a naive even split: keep the strongest
  // separator centers if too many were found, or evenly subdivide if too few.
  if (hintCols) xRanges = snapRanges(xRanges, vCenters, w, hintCols);
  if (hintRows) yRanges = snapRanges(yRanges, hCenters, h, hintRows);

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
 * Reconcile auto-detected ranges with a hinted target count.
 *
 *   - If detected count == target: trust detection (best case).
 *   - If detected > target: keep the largest target+1 separator gaps so we end
 *     up with exactly `target` ranges. This drops spurious thin bands inside
 *     a true block (e.g. label underline).
 *   - If detected < target: subdivide the longest detected ranges evenly until
 *     we have `target` ranges. Preserves the strong outer boundaries we DID
 *     find while filling in missed inner ones.
 */
function snapRanges(
  detected: { start: number; end: number }[],
  centers: number[],
  imgEnd: number,
  target: number,
): { start: number; end: number }[] {
  if (detected.length === target) return detected;

  // If we have any detected ranges, work from those; otherwise fall back to a
  // naive even split across the full image.
  if (detected.length === 0) return evenSplit(0, imgEnd, target);

  if (detected.length > target) {
    // Sort by length descending and keep the `target` largest, then re-sort
    // by position.
    const sortedByLen = [...detected].sort(
      (a, b) => b.end - b.start - (a.end - a.start),
    );
    const keep = sortedByLen.slice(0, target).sort((a, b) => a.start - b.start);
    // Stitch gaps so kept ranges still tile the image edge-to-edge.
    return stitchRanges(keep, imgEnd);
  }

  // detected.length < target: subdivide longest ranges.
  const ranges = [...detected];
  while (ranges.length < target) {
    let longestIdx = 0;
    for (let i = 1; i < ranges.length; i++) {
      if (ranges[i].end - ranges[i].start > ranges[longestIdx].end - ranges[longestIdx].start) {
        longestIdx = i;
      }
    }
    const r = ranges[longestIdx];
    const mid = Math.round((r.start + r.end) / 2);
    ranges.splice(longestIdx, 1, { start: r.start, end: mid }, { start: mid, end: r.end });
  }
  return ranges;
}

/** Force a list of ranges to span [0, imgEnd] with no gaps. */
function stitchRanges(
  ranges: { start: number; end: number }[],
  imgEnd: number,
): { start: number; end: number }[] {
  if (ranges.length === 0) return [{ start: 0, end: imgEnd }];
  const out: { start: number; end: number }[] = [];
  let cursor = 0;
  for (let i = 0; i < ranges.length; i++) {
    const next = i < ranges.length - 1 ? ranges[i + 1].start : imgEnd;
    const start = i === 0 ? 0 : cursor;
    const end = i === ranges.length - 1 ? imgEnd : Math.round((ranges[i].end + ranges[i + 1].start) / 2);
    out.push({ start, end });
    cursor = end;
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