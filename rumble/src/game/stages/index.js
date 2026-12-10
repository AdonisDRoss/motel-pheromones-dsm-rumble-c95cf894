import { LEFTYS_STAGE } from "./Stage_02_LeftysRooftop";
import { LMNOP_STAGE } from "./Stage_03_Lmnop";
import { COOP_STAGE } from "./Stage_04_ChickenCoop";
import coopThumb from "../../assets/stages/coop-thumb.jpg";
import { setStage } from "./current";
import leftysThumb from "../../assets/stages/leftys-block.jpg";
import lmnopThumb from "../../assets/stages/lmnop-thumb.jpg";

export const STAGES = [
  { ...LEFTYS_STAGE, thumb: leftysThumb, blurb: "Neon street block outside Lefty's. Falling signs, steam vents, live wires." },
  { ...LMNOP_STAGE, thumb: lmnopThumb, blurb: "DIY warehouse venue + print shop. Watch the carousel press and the flash dryer." },
  { ...COOP_STAGE, thumb: coopThumb, blurb: "Skate shed punk venue. Look out for the skater dropping in off the half pipe." },
];

export function selectStage(id) {
  const def = STAGES.find((s) => s.id === id) ?? STAGES[0];
  setStage(def);
  return def;
}

selectStage("leftys");
