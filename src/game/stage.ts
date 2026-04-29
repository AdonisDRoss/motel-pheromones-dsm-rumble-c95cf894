// Stage entry-point. Currently routes to Stage 02 (Lefty's Rooftop).
// Future stages can be swapped by re-exporting a different module here.
export {
  PLATFORMS,
  PLATFORM_INDEX,
  CAMERA_BOUNDS,
  SPAWN_P1,
  SPAWN_P2,
  STAGE_ID,
  STAGE_NAME,
  drawStage,
} from "./stages/Stage_02_LeftysRooftop";