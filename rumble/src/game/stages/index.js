import { LEFTYS_STAGE } from "./Stage_02_LeftysRooftop";
import { LMNOP_STAGE } from "./Stage_03_Lmnop";
import { COOP_STAGE } from "./Stage_04_ChickenCoop";
import { ARENA_STAGE } from "./Stage_05_Arena";
import { BRIDGE_STAGE } from "./Stage_06_Bridge";
import arenaThumb from "../../assets/stages/arena-thumb.jpg";
import bridgeThumb from "../../assets/stages/bridge-thumb.jpg";
import coopThumb from "../../assets/stages/coop-thumb.jpg";
import { setStage } from "./current";
import leftysThumb from "../../assets/stages/leftys-thumb.jpg";
import lmnopThumb from "../../assets/stages/lmnop-thumb.jpg";

export const STAGES = [
  { ...LEFTYS_STAGE, thumb: leftysThumb, blurb: "Out front of Lefty's Live Music. Falling sign, steam vent, live wire, and Big Earl tossing drunks out the door." },
  { ...LMNOP_STAGE, thumb: lmnopThumb, blurb: "DIY warehouse venue + print shop. Watch the carousel press and the flash dryer." },
  { ...COOP_STAGE, thumb: coopThumb, blurb: "Skate shed punk venue. Look out for the skater dropping in off the half pipe." },
  { ...ARENA_STAGE, thumb: arenaThumb, blurb: "Boxing gym ring. Start in the ring; get knocked off the ropes and you drop to the gym floor." },
  { ...BRIDGE_STAGE, thumb: bridgeThumb, blurb: "Rider Way Bridge over the river. Watch the cyclist come across the deck, and don't go over the rail." },
];

export function selectStage(id) {
  const def = STAGES.find((s) => s.id === id) ?? STAGES[0];
  setStage(def);
  return def;
}

selectStage("leftys");
