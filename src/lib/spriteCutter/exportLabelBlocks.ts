import JSZip from "jszip";
import type { BlockRect, LabelBlockSettings } from "./labelBlocks";
import { renderBlockStrip } from "./labelBlocks";
import type { RowDef } from "./rows";

export interface LabelBlockExportOptions {
  characterName: string;
  faction?: string;
  powerUpType?: "Rage" | "Groove" | "Charge" | "Queso";
  /** One row def per block (length === blocks.length). */
  rows: RowDef[];
  /** Detected blocks. */
  layout: LabelBlockSettings;
  /** Optional: skip blocks where sprites.length === 0. */
  skipEmpty?: boolean;
  powerMovesOnly?: boolean;
}

function canvasToBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/png"),
  );
}

function sanitize(s: string) {
  return s.trim().replace(/[^a-z0-9_-]+/gi, "_").toLowerCase() || "character";
}

export async function exportLabelBlocks(
  img: HTMLImageElement,
  opts: LabelBlockExportOptions,
): Promise<Blob> {
  const zip = new JSZip();
  const charFolder = zip.folder(sanitize(opts.characterName))!;
  const animations: any[] = [];

  // Per-anim tight strip + tight frame. We also export individual cropped
  // PNG frames per sprite, matching the existing exportSprites contract.
  for (let i = 0; i < opts.layout.blocks.length; i++) {
    const block = opts.layout.blocks[i];
    const row = opts.rows[i];
    if (!row) continue;
    if (opts.powerMovesOnly && !row.powerMove) continue;
    if (opts.skipEmpty && block.sprites.length === 0) continue;

    const folder = charFolder.folder(row.key)!;
    const frameFiles: string[] = [];

    // Save individual cropped frames bottom-center-padded to (cellW × cellH).
    const cellW = Math.max(1, block.cellW);
    const cellH = Math.max(1, block.cellH);
    for (let f = 0; f < block.sprites.length; f++) {
      const s = block.sprites[f];
      const cell = document.createElement("canvas");
      cell.width = cellW;
      cell.height = cellH;
      const cctx = cell.getContext("2d")!;
      cctx.imageSmoothingEnabled = false;
      const dx = Math.floor((cellW - s.w) / 2);
      const dy = cellH - s.h;
      cctx.drawImage(img, s.x, s.y, s.w, s.h, dx, dy, s.w, s.h);
      const blob = await canvasToBlob(cell);
      const name = `${row.key}_${String(f + 1).padStart(2, "0")}.png`;
      folder.file(name, blob);
      frameFiles.push(name);
    }

    // Also save a horizontal strip (what jtV2.ts / hewV2.ts consume directly).
    const strip = renderBlockStrip(img, block);
    const stripBlob = await canvasToBlob(strip);
    folder.file(`${row.key}.png`, stripBlob);

    animations.push({
      name: row.key,
      frame_count: block.sprites.length,
      frames: frameFiles,
      strip: `${row.key}.png`,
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
    layout: "label_blocks",
    block_cols: opts.layout.blockCols,
    block_rows: opts.layout.blockRows,
    anchor: "bottom_center",
    animations,
  };
  charFolder.file("animations.json", JSON.stringify(meta, null, 2));

  return zip.generateAsync({ type: "blob" });
}