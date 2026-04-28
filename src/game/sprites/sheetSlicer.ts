// Slice a mega-sheet (20 rows × up to 10 frames per row, 128×128 cells)
// into per-anim horizontal strips and register the resulting fighter with
// the runtime sprite manifest.

import {
  ANIM_FRAME_COUNT,
  AnimKey,
  FighterAnimSet,
  registerCustomFighter,
  CustomFighterMeta,
} from "./manifest";

// Row index (0-based) → AnimKey + default tick duration per frame at 60fps.
// Mirrors the order printed on leftys-block-sprite-template.png.
export const SHEET_ROWS: { key: AnimKey; dur: number; loop: boolean }[] = [
  { key: "idle",           dur: 10, loop: true },   // 01
  { key: "walk",           dur: 6,  loop: true },   // 02
  { key: "run",            dur: 5,  loop: true },   // 03
  { key: "jump",           dur: 8,  loop: false },  // 04
  { key: "crouch",         dur: 8,  loop: false },  // 05
  { key: "crouchEnter",    dur: 6,  loop: false },  // 06
  { key: "crouchIdle",     dur: 12, loop: true },   // 07
  { key: "crouchExit",     dur: 6,  loop: false },  // 08
  { key: "lightAttack",    dur: 5,  loop: false },  // 09
  { key: "heavyAttack",    dur: 6,  loop: false },  // 10
  { key: "kick",           dur: 5,  loop: false },  // 11
  { key: "special1",       dur: 5,  loop: false },  // 12
  { key: "special2",       dur: 5,  loop: false },  // 13
  { key: "special3",       dur: 5,  loop: false },  // 14
  { key: "encoreDash",     dur: 4,  loop: false },  // 15
  { key: "encoreFollowup", dur: 5,  loop: false },  // 16
  { key: "hurt",           dur: 6,  loop: false },  // 17
  { key: "down",           dur: 10, loop: false },  // 18
  { key: "taunt",          dur: 12, loop: true },   // 19
  { key: "victory",        dur: 10, loop: false },  // 20
];

/** Load an image from any URL (data URL or http). */
function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = url;
  });
}

/**
 * Slice a mega-sheet into per-row strip data URLs.
 * The sheet is assumed to be `cellSize` × `cellSize` per cell, with 10 columns
 * and 20 rows in the order defined by SHEET_ROWS.
 */
export async function sliceMegaSheet(
  sheetUrl: string,
  cellSize = 128,
): Promise<FighterAnimSet> {
  const img = await loadImg(sheetUrl);
  const set: FighterAnimSet = {};

  for (let i = 0; i < SHEET_ROWS.length; i++) {
    const row = SHEET_ROWS[i];
    const frames = ANIM_FRAME_COUNT[row.key];
    const stripW = frames * cellSize;
    const stripH = cellSize;

    const c = document.createElement("canvas");
    c.width = stripW;
    c.height = stripH;
    const ctx = c.getContext("2d");
    if (!ctx) continue;

    ctx.drawImage(
      img,
      0, i * cellSize, stripW, stripH,    // src
      0, 0, stripW, stripH,                // dst
    );

    const url = c.toDataURL("image/png");
    set[row.key] = { url, frames, dur: row.dur, loop: row.loop };
  }

  return set;
}

/**
 * Slice a mega-sheet AND register the fighter so it shows up on the
 * character select screen and is fully playable.
 */
export async function importMegaSheetFighter(opts: {
  meta: CustomFighterMeta;
  sheetUrl: string;
  portraitUrl: string;   // shown on the select-screen card
  cellSize?: number;
}) {
  const anims = await sliceMegaSheet(opts.sheetUrl, opts.cellSize ?? 128);
  registerCustomFighter({
    meta: opts.meta,
    cardArtUrl: opts.portraitUrl,
    anims,
  });
}