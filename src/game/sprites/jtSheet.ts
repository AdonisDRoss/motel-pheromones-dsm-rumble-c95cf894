// JT — 22-row mega-sheet remap.
//
// The uploaded "JT THE DRUMMER" template is a Lefty's Block-style sheet but
// with 22 rows (it splits crouch into 4 rows and adds combo + ultimate +
// sweep rows). The engine only knows the 20-key AnimKey set, so we slice
// the rows we need and remap the rest onto the closest engine slot.
//
// All cells are 128×128, anchor bottom-center, frames left→right.
//
// Row index → engine AnimKey + (frames, dur, loop):
//   00 idle           (4f) → idle           dur 10 loop
//   01 walk           (6f) → walk           dur 6  loop
//   02 jump           (3f) → jump           dur 8
//   03 hurt           (2f) → hurt           dur 6
//   04 crouchEnter    (2f) → crouchEnter    dur 6
//   05 crouchIdle     (2f) → crouchIdle     dur 12 loop
//                            also exported as `crouch` (engine alias)
//   06 crouchExit     (2f) → crouchExit     dur 6
//   07 crouchAttack   (3f) → (dropped — no engine slot)
//   08 sweepAttack    (3f) → (dropped — no engine slot)
//   09 lightAttack    (4f) → lightAttack    dur 5
//   10 heavyAttack    (4f) → heavyAttack    dur 6
//   11 kick           (3f) → kick           dur 5
//   12 special1 snare (5f) → special1       dur 5
//   13 special2 cym   (6f) → special2       dur 5
//   14 special3 drum  (7f) → special3       dur 5
//   15 comboStarter   (4f) → encoreDash     dur 4
//   16 comboFollowUp  (4f) → encoreFollowup dur 5
//   17 comboFinisher  (5f) → run            dur 4 loop  (reused — no run art)
//   18 ultimate       (7f) → (dropped — no engine slot yet)
//   19 taunt          (2f) → taunt          dur 12 loop
//   20 victory        (3f) → victory        dur 10
//   21 KO             (2f) → down           dur 10

import jtSheet from "@/assets/sprites/jt/jt-sheet.png";
import type { AnimDef, AnimKey, FighterAnimSet } from "./manifest";

const CELL = 128;

interface RowSpec {
  row: number;
  frames: number;
  key: AnimKey;
  dur: number;
  loop?: boolean;
}

const ROWS: RowSpec[] = [
  { row: 0,  frames: 4, key: "idle",           dur: 10, loop: true },
  { row: 1,  frames: 6, key: "walk",           dur: 6,  loop: true },
  { row: 2,  frames: 3, key: "jump",           dur: 8 },
  { row: 3,  frames: 2, key: "hurt",           dur: 6 },
  { row: 4,  frames: 2, key: "crouchEnter",    dur: 6 },
  { row: 5,  frames: 2, key: "crouchIdle",     dur: 12, loop: true },
  { row: 6,  frames: 2, key: "crouchExit",     dur: 6 },
  // rows 7 (crouchAttack) and 8 (sweepAttack) are skipped — no engine slot.
  { row: 9,  frames: 4, key: "lightAttack",    dur: 5 },
  { row: 10, frames: 4, key: "heavyAttack",    dur: 6 },
  { row: 11, frames: 3, key: "kick",           dur: 5 },
  { row: 12, frames: 5, key: "special1",       dur: 5 },
  { row: 13, frames: 6, key: "special2",       dur: 5 },
  { row: 14, frames: 7, key: "special3",       dur: 5 },
  { row: 15, frames: 4, key: "encoreDash",     dur: 4 },
  { row: 16, frames: 4, key: "encoreFollowup", dur: 5 },
  // row 17 (comboFinisher) doubles as `run` since the sheet has no run row.
  { row: 17, frames: 5, key: "run",            dur: 4,  loop: true },
  // row 18 (ultimate) skipped for now.
  { row: 19, frames: 2, key: "taunt",          dur: 12, loop: true },
  { row: 20, frames: 3, key: "victory",        dur: 10 },
  { row: 21, frames: 2, key: "down",           dur: 10 },
];

function sliceRow(img: HTMLImageElement, row: number, frames: number): string {
  const c = document.createElement("canvas");
  c.width = frames * CELL;
  c.height = CELL;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(
    img,
    0, row * CELL, frames * CELL, CELL,
    0, 0, frames * CELL, CELL,
  );
  return c.toDataURL("image/png");
}

/**
 * Slice the JT mega-sheet into per-anim strip URLs. Returns a partial set
 * the manifest can spread directly. `crouch` mirrors `crouchIdle` so the
 * engine's single-key crouch lookup still finds art.
 */
export async function loadJtAnims(): Promise<FighterAnimSet> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = jtSheet;
  });

  const out: FighterAnimSet = {};
  for (const r of ROWS) {
    const def: AnimDef = {
      url: sliceRow(img, r.row, r.frames),
      frames: r.frames,
      dur: r.dur,
      loop: !!r.loop,
    };
    out[r.key] = def;
  }
  // Engine alias: some call sites read `crouch`, others read `crouchIdle`.
  if (out.crouchIdle && !out.crouch) out.crouch = out.crouchIdle;
  return out;
}