// Auto-detect the main 128px sprite grid in a sheet.
// Strategy: find the largest contiguous region with non-trivial alpha activity,
// snap its bounds to a multiple of cell size, infer rows/cols.

export interface GridSettings {
  startX: number;
  startY: number;
  cellW: number;
  cellH: number;
  spacingX: number;
  spacingY: number;
  cols: number;
  rows: number;
}

export interface DetectResult extends GridSettings {
  imgW: number;
  imgH: number;
}

const ALPHA_THRESHOLD = 16; // pixel considered "filled"
const COL_FILL_RATIO = 0.01; // column is "active" if >1% pixels filled
const ROW_FILL_RATIO = 0.01;

export function detectGrid(
  img: HTMLImageElement,
  cell = 128,
): DetectResult {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Build per-column and per-row alpha-fill histograms.
  const colFill = new Uint32Array(w);
  const rowFill = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > ALPHA_THRESHOLD) {
        colFill[x]++;
        rowFill[y]++;
      }
    }
  }

  // Find the WIDEST contiguous run of "active" columns — that's the main grid.
  // Sidebars/portraits/footers form separate runs; we keep the largest.
  const colMin = Math.max(1, Math.floor(h * COL_FILL_RATIO));
  const rowMin = Math.max(1, Math.floor(w * ROW_FILL_RATIO));

  const widestRun = findWidestRun(colFill, colMin, /*minGap*/ Math.floor(cell / 4));
  const tallestRun = findWidestRun(rowFill, rowMin, Math.floor(cell / 4));

  let x0 = widestRun?.start ?? 0;
  let x1 = widestRun?.end ?? w;
  let y0 = tallestRun?.start ?? 0;
  let y1 = tallestRun?.end ?? h;

  // Snap start to nearest grid origin (round to cell), expand end to cover.
  const snap = (v: number) => Math.round(v / cell) * cell;
  const startX = Math.max(0, snap(x0));
  const startY = Math.max(0, snap(y0));
  const cols = Math.max(1, Math.floor((x1 - startX) / cell));
  const rows = Math.max(1, Math.floor((y1 - startY) / cell));

  return {
    startX,
    startY,
    cellW: cell,
    cellH: cell,
    spacingX: 0,
    spacingY: 0,
    cols,
    rows,
    imgW: w,
    imgH: h,
  };
}

function findWidestRun(
  hist: Uint32Array,
  minFill: number,
  minGap: number,
): { start: number; end: number } | null {
  // Identify "active" indices, then group with tolerance for small gaps.
  const active: boolean[] = new Array(hist.length);
  for (let i = 0; i < hist.length; i++) active[i] = hist[i] >= minFill;

  let best: { start: number; end: number } | null = null;
  let i = 0;
  while (i < active.length) {
    if (!active[i]) {
      i++;
      continue;
    }
    const start = i;
    let end = i;
    let gap = 0;
    while (i < active.length) {
      if (active[i]) {
        end = i;
        gap = 0;
      } else {
        gap++;
        if (gap > minGap) break;
      }
      i++;
    }
    if (!best || end - start > best.end - best.start) {
      best = { start, end: end + 1 };
    }
  }
  return best;
}

// Whether a single cell has any non-transparent pixels.
export function cellHasContent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): boolean {
  const data = ctx.getImageData(x, y, w, h).data;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > ALPHA_THRESHOLD) return true;
  }
  return false;
}