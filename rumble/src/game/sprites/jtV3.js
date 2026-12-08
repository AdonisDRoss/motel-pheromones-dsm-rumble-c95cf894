import idleUrl from "../../assets/sprites/jt/v3/idle.webp";
import walkUrl from "../../assets/sprites/jt/v3/walk.webp";
import runUrl from "../../assets/sprites/jt/v3/run.webp";
import jumpStartUrl from "../../assets/sprites/jt/v3/jumpStart.webp";
import jumpAirUrl from "../../assets/sprites/jt/v3/jump.webp";
import jumpLandUrl from "../../assets/sprites/jt/v3/jumpLand.webp";
import jumpKickUrl from "../../assets/sprites/jt/v3/jumpKick.webp";
import jumpAttackUrl from "../../assets/sprites/jt/v3/jumpAttack.webp";
import lightAttack1Url from "../../assets/sprites/jt/v3/lightAttack.webp";
import lightAttack2Url from "../../assets/sprites/jt/v3/lightAttack2.webp";
import lightAttack3Url from "../../assets/sprites/jt/v3/lightAttack3.webp";
import heavyAttackUrl from "../../assets/sprites/jt/v3/heavyAttack.webp";
import kickUrl from "../../assets/sprites/jt/v3/kick.webp";
import sweepUrl from "../../assets/sprites/jt/v3/sweep.webp";
import blockUrl from "../../assets/sprites/jt/v3/block.webp";
import dashUrl from "../../assets/sprites/jt/v3/dash.webp";
import hitLightUrl from "../../assets/sprites/jt/v3/hurt.webp";
import hitHeavyUrl from "../../assets/sprites/jt/v3/hitHeavy.webp";
import knockdownUrl from "../../assets/sprites/jt/v3/down.webp";
import getUpUrl from "../../assets/sprites/jt/v3/getUp.webp";
import tagInUrl from "../../assets/sprites/jt/v3/tagIn.webp";
import tagOutUrl from "../../assets/sprites/jt/v3/tagOut.webp";
import tauntAUrl from "../../assets/sprites/jt/v3/taunt.webp";
import tauntBUrl from "../../assets/sprites/jt/v3/tauntB.webp";

const dur = (fps) => Math.max(1, Math.round(60 / fps));

const SPECS = [{ key: "idle", url: idleUrl, frames: 4, fps: 6, loop: true }, { key: "walk", url: walkUrl, frames: 4, fps: 10, loop: true }, { key: "run", url: runUrl, frames: 4, fps: 12, loop: true }, { key: "dash", url: dashUrl, frames: 3, fps: 14 }, { key: "jump", url: jumpAirUrl, frames: 2, fps: 8, loop: true }, { key: "jumpStart", url: jumpStartUrl, frames: 2, fps: 12 }, { key: "jumpAir", url: jumpAirUrl, frames: 2, fps: 8, loop: true }, { key: "jumpLand", url: jumpLandUrl, frames: 2, fps: 12 }, { key: "jumpKick", url: jumpKickUrl, frames: 2, fps: 12 }, { key: "jumpAttack", url: jumpAttackUrl, frames: 3, fps: 12 }, { key: "lightAttack", url: lightAttack1Url, frames: 3, fps: 12 }, { key: "lightAttack2", url: lightAttack2Url, frames: 4, fps: 12 }, { key: "lightAttack3", url: lightAttack3Url, frames: 4, fps: 12 }, { key: "heavyAttack", url: heavyAttackUrl, frames: 3, fps: 10 }, { key: "kick", url: kickUrl, frames: 3, fps: 12 }, { key: "sweep", url: sweepUrl, frames: 3, fps: 12 }, { key: "block", url: blockUrl, frames: 2, fps: 8, loop: true }, { key: "hurt", url: hitLightUrl, frames: 2, fps: 10 }, { key: "hitLight", url: hitLightUrl, frames: 2, fps: 10 }, { key: "hitHeavy", url: hitHeavyUrl, frames: 3, fps: 10 }, { key: "down", url: knockdownUrl, frames: 3, fps: 8 }, { key: "knockdown", url: knockdownUrl, frames: 3, fps: 8 }, { key: "getUp", url: getUpUrl, frames: 3, fps: 10 }, { key: "tagIn", url: tagInUrl, frames: 3, fps: 12 }, { key: "tagOut", url: tagOutUrl, frames: 3, fps: 12 }, { key: "taunt", url: tauntAUrl, frames: 2, fps: 6 }, { key: "tauntB", url: tauntBUrl, frames: 2, fps: 6 }];

export function getJtV3Anims() {
  const out = {};
  for (const s of SPECS) {
    const def = { url: s.url, frames: s.frames, dur: dur(s.fps), loop: !!s.loop };
    out[s.key] = def;
  }
  return out;
}
