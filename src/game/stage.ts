// Stage entry-point. Currently routes to Stage 01 (Lefty's Music Venue).
// Future stages can be swapped by re-exporting a different module here.
export {
  PLATFORMS,
  CAMERA_BOUNDS,
  SPAWN_P1,
  SPAWN_P2,
  STAGE_ID,
  STAGE_NAME,
  drawStage,
} from "./stages/Stage_01_LeftysVenue";
