import JSZip from "jszip";
import type { GridSettings } from "./detect";
import { cellHasContent } from "./detect";
import type { RowDef } from "./rows";

export interface ExportOptions {
  characterName: string;
  faction?: string;
  powerUpType?: "Rage" | "Groove" | "Charge" | "Queso";
  rows: RowDef[];
  grid: GridSettings;
  skipEmpty: boolean;
  powerMovesOnly?: boolean;
}

export async function exportSprites(
  img: HTMLImageElement,
  opts: ExportOptions,
): Promise<Blob> {
  const zip = new JSZip();
  const charFolder = zip.folder(sanitize(opts.characterName))!;

  const src = document.createElement("canvas");
  src.width = img.naturalWidth;
  src.height = img.naturalHeight;
  const sctx = src.getContext("2d", { willReadFrequently: true })!;
  sctx.imageSmoothingEnabled = false;
  sctx.drawImage(img, 0, 0);

  const { startX, startY, cellW, cellH, spacingX, spacingY, cols } = opts.grid;
  const animations: any[] = [];

  for (let r = 0; r < opts.rows.length; r++) {
    const row = opts.rows[r];
    if (opts.powerMovesOnly && !row.powerMove) continue;

    const folder = charFolder.folder(row.key)!;
    const y = startY + r * (cellH + spacingY);
    if (y + cellH > img.naturalHeight) break;

    const frames: string[] = [];
    let frameIdx = 1;
    for (let c = 0; c < cols; c++) {
      const x = startX + c * (cellW + spacingX);
      if (x + cellW > img.naturalWidth) break;
      if (opts.skipEmpty && !cellHasContent(sctx, x, y, cellW, cellH)) continue;

      const cell = document.createElement("canvas");
      cell.width = cellW;
      cell.height = cellH;
      const cctx = cell.getContext("2d")!;
      cctx.imageSmoothingEnabled = false;
      cctx.drawImage(src, x, y, cellW, cellH, 0, 0, cellW, cellH);
      const blob = await canvasToBlob(cell);
      const name = `${row.key}_${String(frameIdx).padStart(2, "0")}.png`;
      folder.file(name, blob);
      frames.push(name);
      frameIdx++;
    }

    animations.push({
      name: row.key,
      frame_count: frames.length,
      frames,
      frame_width: cellW,
      frame_height: cellH,
      anchor: "bottom_center",
      fps: row.fps,
      loop: row.loop,
      power_move: !!row.powerMove,
      move_type: row.moveType,
      cost_type: row.powerMove ? (opts.powerUpType?.toLowerCase() ?? null) : null,
      cost_amount: row.powerMove ? (row.moveType === "ultimate" ? 100 : 50) : 0,
      hitbox: [],
      hurtbox: [],
      effect_frames: [],
    });
  }

  const meta = {
    character: opts.characterName,
    faction: opts.faction ?? null,
    power_up_type: opts.powerUpType ?? null,
    frame_width: cellW,
    frame_height: cellH,
    anchor: "bottom_center",
    animations,
  };
  charFolder.file("animations.json", JSON.stringify(meta, null, 2));

  return zip.generateAsync({ type: "blob" });
}

function canvasToBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/png"),
  );
}

function sanitize(s: string) {
  return s.trim().replace(/[^a-z0-9_-]+/gi, "_").toLowerCase() || "character";
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}