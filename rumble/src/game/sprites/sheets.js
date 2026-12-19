import { preloadFighter } from "./animator";
import { FIGHTER_ANIMS } from "./manifest";
import spritesHewIdleImg from "../../assets/sprites/hew/idle.webp";
import spritesHewWalkImg from "../../assets/sprites/hew/walk.webp";
import spritesHewRunImg from "../../assets/sprites/hew/run.webp";
import spritesHewDashImg from "../../assets/sprites/hew/dash.webp";
import spritesHewJumpStartImg from "../../assets/sprites/hew/jumpStart.webp";
import spritesHewJumpAirImg from "../../assets/sprites/hew/jumpAir.webp";
import spritesHewJumpImg from "../../assets/sprites/hew/jump.webp";
import spritesHewJumpLandImg from "../../assets/sprites/hew/jumpLand.webp";
import spritesHewJumpKickImg from "../../assets/sprites/hew/jumpKick.webp";
import spritesHewJumpAttackImg from "../../assets/sprites/hew/jumpAttack.webp";
import spritesHewCrouchImg from "../../assets/sprites/hew/crouch.webp";
import spritesHewCrouchIdleImg from "../../assets/sprites/hew/crouchIdle.webp";
import spritesHewCrouchEnterImg from "../../assets/sprites/hew/crouchEnter.webp";
import spritesHewCrouchExitImg from "../../assets/sprites/hew/crouchExit.webp";
import spritesHewLightAttackImg from "../../assets/sprites/hew/lightAttack.webp";
import spritesHewLightAttack2Img from "../../assets/sprites/hew/lightAttack2.webp";
import spritesHewLightAttack3Img from "../../assets/sprites/hew/lightAttack3.webp";
import spritesHewJabComboImg from "../../assets/sprites/hew/jabCombo.webp";
import spritesHewHeavyAttackImg from "../../assets/sprites/hew/heavyAttack.webp";
import spritesHewKickFixedImg from "../../assets/sprites/hew/kickFixed.webp";
import spritesHewKickImg from "../../assets/sprites/hew/kick.webp";
import spritesHewSweepFixedImg from "../../assets/sprites/hew/sweepFixed.webp";
import spritesHewSweepImg from "../../assets/sprites/hew/sweep.webp";
import spritesHewBlockImg from "../../assets/sprites/hew/block.webp";
import spritesHewHurtImg from "../../assets/sprites/hew/hurt.webp";
import spritesHewHitLightImg from "../../assets/sprites/hew/hitLight.webp";
import spritesHewHitHeavyImg from "../../assets/sprites/hew/hitHeavy.webp";
import spritesHewKnockdownImg from "../../assets/sprites/hew/knockdown.webp";
import spritesHewDownImg from "../../assets/sprites/hew/down.webp";
import spritesHewGetUpImg from "../../assets/sprites/hew/getUp.webp";
import spritesHewTagInImg from "../../assets/sprites/hew/tagIn.webp";
import spritesHewTagOutImg from "../../assets/sprites/hew/tagOut.webp";
import spritesHewTauntImg from "../../assets/sprites/hew/taunt.webp";
import spritesHewTauntBImg from "../../assets/sprites/hew/tauntB.webp";
import spritesHewVictoryImg from "../../assets/sprites/hew/victory.webp";
import spritesHewSpecialImg from "../../assets/sprites/hew/special.webp";
import spritesHewSpecial2Img from "../../assets/sprites/hew/special2.webp";
import spritesHewGrabImg from "../../assets/sprites/hew/grab.webp";
import spritesHewCrouchLightFixedImg from "../../assets/sprites/hew/crouchLightFixed.webp";
import spritesHewCrouchLightImg from "../../assets/sprites/hew/crouchLight.webp";
import spritesHewCrouchHeavyImg from "../../assets/sprites/hew/crouchHeavy.webp";
import spritesHewJumpPunchImg from "../../assets/sprites/hew/jumpPunch.webp";
import spritesHewGroundSlamImg from "../../assets/sprites/hew/groundSlam.webp";
import spritesHewBassTossImg from "../../assets/sprites/hew/bassToss.webp";
import hewTossEmptyImg from "../../assets/sprites/hew/tossEmpty.webp";
import spritesHewBassSpinImg from "../../assets/sprites/hew/bassSpin.webp";
import spritesHewThrowImg from "../../assets/sprites/hew/throw.webp";
import spritesHewSupermanPunchImg from "../../assets/sprites/hew/supermanPunch.webp";
import spritesHewRisingKneeImg from "../../assets/sprites/hew/risingKnee.webp";
import spritesHewUppercutImg from "../../assets/sprites/hew/uppercut.webp";
import spritesHewKarateKickImg from "../../assets/sprites/hew/karateKick.webp";
import spritesHewBassDropImg from "../../assets/sprites/hew/bassDrop.webp";
import spritesHewFeedbackHopImg from "../../assets/sprites/hew/feedbackHop.webp";
import spritesHewRushImg from "../../assets/sprites/hew/hewRush.webp";
import spritesHewDrillImg from "../../assets/sprites/hew/hewDrill.webp";
import spritesHewMerchTeeImg from "../../assets/sprites/hew/hewMerchTee.webp";
import spritesHewBikeImg from "../../assets/sprites/hew/hewBike.webp";
import spritesDonnyIdleImg from "../../assets/sprites/donny/idle.webp";
import spritesDonnyWalkImg from "../../assets/sprites/donny/walk.webp";
import spritesDonnyRunImg from "../../assets/sprites/donny/run.webp";
import spritesDonnyDashImg from "../../assets/sprites/donny/dash.webp";
import spritesDonnyJumpStartImg from "../../assets/sprites/donny/jumpStart.webp";
import spritesDonnyJumpAirImg from "../../assets/sprites/donny/jumpAir.webp";
import spritesDonnyJumpImg from "../../assets/sprites/donny/jump.webp";
import spritesDonnyJumpLandImg from "../../assets/sprites/donny/jumpLand.webp";
import spritesDonnyJumpKickImg from "../../assets/sprites/donny/jumpKick.webp";
import spritesDonnyJumpAttackImg from "../../assets/sprites/donny/jumpAttack.webp";
import spritesDonnyCrouchImg from "../../assets/sprites/donny/crouch.webp";
import spritesDonnyCrouchIdleImg from "../../assets/sprites/donny/crouchIdle.webp";
import spritesDonnyCrouchEnterImg from "../../assets/sprites/donny/crouchEnter.webp";
import spritesDonnyCrouchExitImg from "../../assets/sprites/donny/crouchExit.webp";
import spritesDonnyLightAttackImg from "../../assets/sprites/donny/lightAttack.webp";
import spritesDonnyLightAttack2Img from "../../assets/sprites/donny/lightAttack2.webp";
import spritesDonnyLightAttack3Img from "../../assets/sprites/donny/lightAttack3.webp";
import spritesDonnyHeavyAttackImg from "../../assets/sprites/donny/heavyAttack.webp";
import spritesDonnyKickImg from "../../assets/sprites/donny/kick.webp";
import spritesDonnySweepImg from "../../assets/sprites/donny/sweep.webp";
import spritesDonnySpecial1Img from "../../assets/sprites/donny/special1.webp";
import spritesDonnySpecial2Img from "../../assets/sprites/donny/special2.webp";
import spritesDonnyRockItFuelImg from "../../assets/sprites/donny/rockItFuel.webp";
import spritesDonnyEncoreDashImg from "../../assets/sprites/donny/encoreDash.webp";
import spritesDonnyBlockImg from "../../assets/sprites/donny/block.webp";
import spritesDonnyHurtImg from "../../assets/sprites/donny/hurt.webp";
import spritesDonnyHitLightImg from "../../assets/sprites/donny/hitLight.webp";
import spritesDonnyHitHeavyImg from "../../assets/sprites/donny/hitHeavy.webp";
import spritesDonnyKnockdownImg from "../../assets/sprites/donny/knockdown.webp";
import spritesDonnyDownImg from "../../assets/sprites/donny/down.webp";
import spritesDonnyGetUpImg from "../../assets/sprites/donny/getUp.webp";
import spritesDonnyTagInImg from "../../assets/sprites/donny/tagIn.webp";
import spritesDonnyTagOutImg from "../../assets/sprites/donny/tagOut.webp";
import spritesDonnyTauntImg from "../../assets/sprites/donny/taunt.webp";
import spritesDonnyTauntBImg from "../../assets/sprites/donny/tauntB.webp";
import spritesDonnyVictoryImg from "../../assets/sprites/donny/victory.webp";
import spritesDonnyCrouchLightImg from "../../assets/sprites/donny/crouchLight.webp";
import spritesDonnyCrouchHeavyImg from "../../assets/sprites/donny/crouchHeavy.webp";
import spritesDonnyScreamImg from "../../assets/sprites/donny/scream.webp";
import spritesDonnyWaveImg from "../../assets/sprites/donny/wave.webp";
import spritesDonnySpinKickImg from "../../assets/sprites/donny/spinKick.webp";
import spritesDonnyGrabImg from "../../assets/sprites/donny/grab.webp";
import spritesDonnyThrowImg from "../../assets/sprites/donny/throw.webp";
import spritesDonnyHatThrowImg from "../../assets/sprites/donny/hatThrow.webp";
import spritesDonnyUppercutImg from "../../assets/sprites/donny/uppercut.webp";
import spritesDonnyKarateKickImg from "../../assets/sprites/donny/karateKick.webp";
import spritesDonnyMicStandSlamImg from "../../assets/sprites/donny/micStandSlam.webp";
import spritesDonnyBackflipKickImg from "../../assets/sprites/donny/backflipKick.webp";
import spritesDummyIdleImg from "../../assets/sprites/dummy/idle.webp";
import spritesDummyCrouchIdleImg from "../../assets/sprites/dummy/crouchIdle.webp";
import spritesDummyCrouchImg from "../../assets/sprites/dummy/crouch.webp";
import spritesDummyCrouchEnterImg from "../../assets/sprites/dummy/crouchEnter.webp";
import spritesDummyCrouchExitImg from "../../assets/sprites/dummy/crouchExit.webp";
import spritesDummyBlockImg from "../../assets/sprites/dummy/block.webp";
import spritesDummyHurtImg from "../../assets/sprites/dummy/hurt.webp";
import spritesDummyHitLightImg from "../../assets/sprites/dummy/hitLight.webp";
import spritesDummyHitHeavyImg from "../../assets/sprites/dummy/hitHeavy.webp";
import spritesDummyKnockdownImg from "../../assets/sprites/dummy/knockdown.webp";
import spritesDummyDownImg from "../../assets/sprites/dummy/down.webp";
import spritesDummyGetUpImg from "../../assets/sprites/dummy/getUp.webp";
import spritesDummyTagInImg from "../../assets/sprites/dummy/tagIn.webp";
import spritesDummyTagOutImg from "../../assets/sprites/dummy/tagOut.webp";
import spritesDummyTauntImg from "../../assets/sprites/dummy/taunt.webp";
import spritesDummyVictoryImg from "../../assets/sprites/dummy/victory.webp";
import spritesDummyWalkImg from "../../assets/sprites/dummy/walk.webp";
import spritesDummyRunImg from "../../assets/sprites/dummy/run.webp";
import spritesDummyLightAttackImg from "../../assets/sprites/dummy/lightAttack.webp";
import spritesDummyHeavyAttackImg from "../../assets/sprites/dummy/heavyAttack.webp";
import spritesDummyLightAttack2Img from "../../assets/sprites/dummy/lightAttack2.webp";
import spritesDummyLightAttack3Img from "../../assets/sprites/dummy/lightAttack3.webp";
import spritesDummyAirbagRollImg from "../../assets/sprites/dummy/airbagRoll.webp";
import spritesDummyCrashTestRollImg from "../../assets/sprites/dummy/crashTestRoll.webp";
import spritesHalvorsenIdleImg from "../../assets/sprites/halvorsen/idle.webp";
import spritesHalvorsenWalkImg from "../../assets/sprites/halvorsen/walk.webp";
import spritesHalvorsenRunImg from "../../assets/sprites/halvorsen/run.webp";
import spritesHalvorsenDashImg from "../../assets/sprites/halvorsen/dash.webp";
import spritesHalvorsenJumpStartImg from "../../assets/sprites/halvorsen/jumpStart.webp";
import spritesHalvorsenTauntBImg from "../../assets/sprites/halvorsen/tauntB.webp";
import spritesHalvorsenJumpAirImg from "../../assets/sprites/halvorsen/jumpAir.webp";
import spritesHalvorsenJumpLandImg from "../../assets/sprites/halvorsen/jumpLand.webp";
import spritesHalvorsenJumpKickImg from "../../assets/sprites/halvorsen/jumpKick.webp";
import spritesHalvorsenJumpAttackImg from "../../assets/sprites/halvorsen/jumpAttack.webp";
import spritesHalvorsenLightAttack2Img from "../../assets/sprites/halvorsen/lightAttack2.webp";
import spritesHalvorsenCrouchEnterImg from "../../assets/sprites/halvorsen/crouchEnter.webp";
import spritesHalvorsenCrouchImg from "../../assets/sprites/halvorsen/crouch.webp";
import spritesHalvorsenCrouchIdleImg from "../../assets/sprites/halvorsen/crouchIdle.webp";
import spritesHalvorsenCrouchExitImg from "../../assets/sprites/halvorsen/crouchExit.webp";
import spritesHalvorsenCrouchHeavyImg from "../../assets/sprites/halvorsen/crouchHeavy.webp";
import spritesHalvorsenCrouchLightImg from "../../assets/sprites/halvorsen/crouchLight.webp";
import spritesHalvorsenKickImg from "../../assets/sprites/halvorsen/kick.webp";
import spritesHalvorsenSweepImg from "../../assets/sprites/halvorsen/sweep.webp";
import spritesHalvorsenUppercutImg from "../../assets/sprites/halvorsen/uppercut.webp";
import spritesHalvorsenSpecial1Img from "../../assets/sprites/halvorsen/special1.webp";
import spritesHalvorsenSpecial2Img from "../../assets/sprites/halvorsen/special2.webp";
import spritesHalvorsenGrabImg from "../../assets/sprites/halvorsen/grab.webp";
import spritesHalvorsenThrowImg from "../../assets/sprites/halvorsen/throw.webp";
import spritesHalvorsenBlockImg from "../../assets/sprites/halvorsen/block.webp";
import spritesHalvorsenHurtImg from "../../assets/sprites/halvorsen/hurt.webp";
import spritesHalvorsenHitLightImg from "../../assets/sprites/halvorsen/hitLight.webp";
import spritesHalvorsenLightAttackImg from "../../assets/sprites/halvorsen/lightAttack.webp";
import spritesHalvorsenHeavyAttackImg from "../../assets/sprites/halvorsen/heavyAttack.webp";
import spritesHalvorsenTagOutImg from "../../assets/sprites/halvorsen/tagOut.webp";
import spritesHalvorsenVictoryImg from "../../assets/sprites/halvorsen/victory.webp";
import spritesHalvorsenHitHeavyImg from "../../assets/sprites/halvorsen/hitHeavy.webp";
import spritesHalvorsenKnockdownImg from "../../assets/sprites/halvorsen/knockdown.webp";
import spritesHalvorsenDownImg from "../../assets/sprites/halvorsen/down.webp";
import spritesHalvorsenGetUpImg from "../../assets/sprites/halvorsen/getUp.webp";
import spritesHalvorsenTauntImg from "../../assets/sprites/halvorsen/taunt.webp";
import spritesHalvorsenHatOffImg from "../../assets/sprites/halvorsen/hatOff.webp";
import spritesHalvorsenTagInImg from "../../assets/sprites/halvorsen/tagIn.webp";
import spritesHalvorsenCarryImg from "../../assets/sprites/halvorsen/carry.webp";
import spritesHalvorsenJumpPunchImg from "../../assets/sprites/halvorsen/jumpPunch.webp";
import spritesHalvorsenSlamImg from "../../assets/sprites/halvorsen/slam.webp";
import spritesHalvorsenLightAttack3Img from "../../assets/sprites/halvorsen/lightAttack3.webp";
import spritesHalvorsenJumpImg from "../../assets/sprites/halvorsen/jump.webp";
import spritesDummyThrowImg from "../../assets/sprites/dummy/throw.webp";
import spritesDummySpecial2Img from "../../assets/sprites/dummy/special2.webp";
import spritesDummyTauntBImg from "../../assets/sprites/dummy/tauntB.webp";
import spritesDummyKneeSlamImg from "../../assets/sprites/dummy/kneeSlam.webp";
import spritesDummyJumpStartImg from "../../assets/sprites/dummy/jumpStart.webp";
import spritesDummyJumpLandImg from "../../assets/sprites/dummy/jumpLand.webp";
import spritesDummyKickImg from "../../assets/sprites/dummy/kick.webp";
import spritesDummyCrouchLightImg from "../../assets/sprites/dummy/crouchLight.webp";
import spritesDummyCrouchHeavyImg from "../../assets/sprites/dummy/crouchHeavy.webp";
import spritesDummyJumpKickImg from "../../assets/sprites/dummy/jumpKick.webp";
import spritesDummySweepImg from "../../assets/sprites/dummy/sweep.webp";
import spritesDummyJumpAttackImg from "../../assets/sprites/dummy/jumpAttack.webp";
import spritesDummyJumpPunchImg from "../../assets/sprites/dummy/jumpPunch.webp";
import spritesZachIdleImg from "../../assets/sprites/zach/idle.webp";
import spritesZachLightAttackImg from "../../assets/sprites/zach/lightAttack.webp";
import spritesZachLightAttack2Img from "../../assets/sprites/zach/lightAttack2.webp";
import spritesZachLightAttack3Img from "../../assets/sprites/zach/lightAttack3.webp";
import spritesZachHeavyAttackImg from "../../assets/sprites/zach/heavyAttack.webp";
import spritesZachKickImg from "../../assets/sprites/zach/kick.webp";
import spritesZachCrouchLightImg from "../../assets/sprites/zach/crouchLight.webp";
import spritesZachCrouchHeavyImg from "../../assets/sprites/zach/crouchHeavy.webp";
import spritesZachJumpAirImg from "../../assets/sprites/zach/jumpAir.webp";
import spritesZachJumpPunchImg from "../../assets/sprites/zach/jumpPunch.webp";
import spritesZachJumpAttackImg from "../../assets/sprites/zach/jumpAttack.webp";
import spritesZachJumpKickImg from "../../assets/sprites/zach/jumpKick.webp";
import spritesZachRisingKneeImg from "../../assets/sprites/zach/risingKnee.webp";
import spritesZachEgoUppercutImg from "../../assets/sprites/zach/egoUppercut.webp";
import spritesZachJumpStartImg from "../../assets/sprites/zach/jumpStart.webp";
import spritesZachJumpLandImg from "../../assets/sprites/zach/jumpLand.webp";
import spritesZachDingDingImg from "../../assets/sprites/zach/dingDing.webp";
import spritesZachHairWhipImg from "../../assets/sprites/zach/hairWhip.webp";
import spritesZachBicycleKickImg from "../../assets/sprites/zach/bicycleKick.webp";
import spritesZachStageDiveImg from "../../assets/sprites/zach/stageDive.webp";
import spritesZachGrabImg from "../../assets/sprites/zach/grab.webp";
import spritesZachThrowImg from "../../assets/sprites/zach/throw.webp";
import spritesZachCrescentKickImg from "../../assets/sprites/zach/crescentKick.webp";
import spritesZachVictoryImg from "../../assets/sprites/zach/victory.webp";
import spritesZachAxeKickImg from "../../assets/sprites/zach/axeKick.webp";
import spritesZachBackstrumHopImg from "../../assets/sprites/zach/backstrumHop.webp";
import spritesZachGetUpImg from "../../assets/sprites/zach/getUp.webp";
import spritesZachTauntImg from "../../assets/sprites/zach/taunt.webp";
import spritesZachTagOutImg from "../../assets/sprites/zach/tagOut.webp";
import spritesZachGroundSlamImg from "../../assets/sprites/zach/groundSlam.webp";
import spritesZachSpecialImg from "../../assets/sprites/zach/special.webp";
import spritesZachDownImg from "../../assets/sprites/zach/down.webp";
import spritesZachWalkImg from "../../assets/sprites/zach/walk.webp";
import spritesZachRunImg from "../../assets/sprites/zach/run.webp";
import spritesZachDashImg from "../../assets/sprites/zach/dash.webp";
import spritesZachCrouchImg from "../../assets/sprites/zach/crouch.webp";
import spritesZachCrouchIdleImg from "../../assets/sprites/zach/crouchIdle.webp";
import spritesZachSlamImg from "../../assets/sprites/zach/slam.webp";
import spritesZachSpecial2Img from "../../assets/sprites/zach/special2.webp";
import spritesZachKnockdownImg from "../../assets/sprites/zach/knockdown.webp";
import spritesZachTauntBImg from "../../assets/sprites/zach/tauntB.webp";
import spritesZachHurtImg from "../../assets/sprites/zach/hurt.webp";
import spritesZachHitLightImg from "../../assets/sprites/zach/hitLight.webp";
import spritesZachHitHeavyImg from "../../assets/sprites/zach/hitHeavy.webp";
import spritesZachBlockImg from "../../assets/sprites/zach/block.webp";
import spritesZachTagInImg from "../../assets/sprites/zach/tagIn.webp";
import spritesZachSweepImg from "../../assets/sprites/zach/sweep.webp";
import spritesZachCrouchEnterImg from "../../assets/sprites/zach/crouchEnter.webp";
import spritesZachCrouchExitImg from "../../assets/sprites/zach/crouchExit.webp";
import spritesZachBackKickImg from "../../assets/sprites/zach/backKick.webp";
import spritesZachCarryImg from "../../assets/sprites/zach/carry.webp";
import spritesZachSlamBearHugImg from "../../assets/sprites/zach/slamBearHug.webp";
import spritesZachSlamBackdropImg from "../../assets/sprites/zach/slamBackdrop.webp";
import spritesJtIdleImg from "../../assets/sprites/jt/idle.webp";
import spritesJtWalkImg from "../../assets/sprites/jt/walk.webp";
import spritesJtRunImg from "../../assets/sprites/jt/run.webp";
import spritesJtDashImg from "../../assets/sprites/jt/dash.webp";
import spritesJtJumpStartImg from "../../assets/sprites/jt/jumpStart.webp";
import spritesJtJumpAirImg from "../../assets/sprites/jt/jumpAir.webp";
import spritesJtJumpImg from "../../assets/sprites/jt/jump.webp";
import spritesJtJumpLandImg from "../../assets/sprites/jt/jumpLand.webp";
import spritesJtCrouchIdleImg from "../../assets/sprites/jt/crouchIdle.webp";
import spritesJtCrouchImg from "../../assets/sprites/jt/crouch.webp";
import spritesJtCrouchEnterImg from "../../assets/sprites/jt/crouchEnter.webp";
import spritesJtCrouchExitImg from "../../assets/sprites/jt/crouchExit.webp";
import spritesJtCrouchLightImg from "../../assets/sprites/jt/crouchLight.webp";
import spritesJtCrouchHeavyImg from "../../assets/sprites/jt/crouchHeavy.webp";
import spritesJtBlockImg from "../../assets/sprites/jt/block.webp";
import jtNewLightAttackImg from "../../assets/sprites/jt/new/lightAttack.webp";
import jtNewLightAttack2Img from "../../assets/sprites/jt/new/lightAttack2.webp";
import jtNewLightAttack3Img from "../../assets/sprites/jt/new/lightAttack3.webp";
import jtNewHeavyAttackImg from "../../assets/sprites/jt/new/heavyAttack.webp";
import jtNewKickImg from "../../assets/sprites/jt/new/kick.webp";
import jtNewSweepImg from "../../assets/sprites/jt/new/sweep.webp";
import jtNewJumpPunchImg from "../../assets/sprites/jt/new/jumpPunch.webp";
import jtNewJumpAttackImg from "../../assets/sprites/jt/new/jumpAttack.webp";
import jtNewJumpKickImg from "../../assets/sprites/jt/new/jumpKick.webp";
import jtNewCymbalLeapImg from "../../assets/sprites/jt/new/cymbalLeap.webp";
import jtNewRimshotDropImg from "../../assets/sprites/jt/new/rimshotDrop.webp";
import jtNewBackbeatHopImg from "../../assets/sprites/jt/new/backbeatHop.webp";
import jtNewKickRushImg from "../../assets/sprites/jt/new/kickRush.webp";
import jtNewStickThrowImg from "../../assets/sprites/jt/new/stickThrow.webp";
import jtNewHitLightImg from "../../assets/sprites/jt/new/hitLight.webp";
import jtNewKnockdownImg from "../../assets/sprites/jt/new/knockdown.webp";
import jtNewGetUpImg from "../../assets/sprites/jt/new/getUp.webp";
import jtNewTauntImg from "../../assets/sprites/jt/new/taunt.webp";
import jtNewVictoryImg from "../../assets/sprites/jt/new/victory.webp";
import jacksonIdleImg from "../../assets/sprites/jackson/idle.webp";
import jacksonWalkImg from "../../assets/sprites/jackson/walk.webp";
import jacksonRunImg from "../../assets/sprites/jackson/run.webp";
import jacksonDashImg from "../../assets/sprites/jackson/dash.webp";
import jacksonB2DownImg from "../../assets/sprites/jackson/down.webp";
import jacksonB2PickShotImg from "../../assets/sprites/jackson/pickShot.webp";
import jacksonEchoWindupImg from "../../assets/sprites/jackson/echoWindup.webp";
import jacksonEchoRunImg from "../../assets/sprites/jackson/echoRun.webp";
import jacksonEchoHopImg from "../../assets/sprites/jackson/echoHop.webp";
import jacksonEchoKickImg from "../../assets/sprites/jackson/echoKick.webp";
import jacksonEchoPedalImg from "../../assets/sprites/jackson/echoPedal.webp";
import jacksonB2SlapbackEchoImg from "../../assets/sprites/jackson/slapbackEcho.webp";
import jacksonB2DuckWalkImg from "../../assets/sprites/jackson/duckWalk.webp";
import jacksonB2GrabImg from "../../assets/sprites/jackson/grab.webp";
import jacksonB2ThrowImg from "../../assets/sprites/jackson/throw.webp";
import jacksonB2Special2Img from "../../assets/sprites/jackson/special2.webp";
import jacksonB2HitLightImg from "../../assets/sprites/jackson/hitLight.webp";
import jacksonB2HitHeavyImg from "../../assets/sprites/jackson/hitHeavy.webp";
import jacksonB2KnockdownImg from "../../assets/sprites/jackson/knockdown.webp";
import jacksonB2GetUpImg from "../../assets/sprites/jackson/getUp.webp";
import jacksonB2TagOutImg from "../../assets/sprites/jackson/tagOut.webp";
import jacksonAtkLightAttackImg from "../../assets/sprites/jackson/lightAttack.webp";
import jacksonAtkLightAttack2Img from "../../assets/sprites/jackson/lightAttack2.webp";
import jacksonAtkLightAttack3Img from "../../assets/sprites/jackson/lightAttack3.webp";
import jacksonAtkHeavyAttackImg from "../../assets/sprites/jackson/heavyAttack.webp";
import jacksonAtkKickImg from "../../assets/sprites/jackson/kick.webp";
import jacksonAtkCrouchLightImg from "../../assets/sprites/jackson/crouchLight.webp";
import jacksonAtkCrouchHeavyImg from "../../assets/sprites/jackson/crouchHeavy.webp";
import jacksonAtkSweepImg from "../../assets/sprites/jackson/sweep.webp";
import jacksonAtkJumpPunchImg from "../../assets/sprites/jackson/jumpPunch.webp";
import jacksonAtkJumpAttackImg from "../../assets/sprites/jackson/jumpAttack.webp";
import jacksonAtkJumpKickImg from "../../assets/sprites/jackson/jumpKick.webp";
import jacksonAtkUpstrokeImg from "../../assets/sprites/jackson/upstroke.webp";
import jacksonAtkScissorKickImg from "../../assets/sprites/jackson/scissorKick.webp";
import jacksonJumpStartImg from "../../assets/sprites/jackson/jumpStart.webp";
import jacksonJumpAirImg from "../../assets/sprites/jackson/jumpAir.webp";
import jacksonJumpLandImg from "../../assets/sprites/jackson/jumpLand.webp";
import jacksonCrouchIdleImg from "../../assets/sprites/jackson/crouchIdle.webp";
import jacksonCrouchEnterImg from "../../assets/sprites/jackson/crouchEnter.webp";
import jacksonBlockImg from "../../assets/sprites/jackson/block.webp";
import jacksonFretboardReachImg from "../../assets/sprites/jackson/fretboardReach.webp";
import jacksonAirStrumImg from "../../assets/sprites/jackson/airStrum.webp";
import jtNewHolyLightImg from "../../assets/sprites/jt/new/holyLight.webp";
import jtNewDownImg from "../../assets/sprites/jt/new/down.webp";

import b3DonnyJumpPunchImg from "../../assets/sprites/donny/jumpPunch.webp";
import b3DonnySlamImg from "../../assets/sprites/donny/slam.webp";
import b3DonnyCarryImg from "../../assets/sprites/donny/carry.webp";
import b3HewSlamImg from "../../assets/sprites/hew/slam.webp";
import b3HewCarryImg from "../../assets/sprites/hew/carry.webp";
import b3JacksonTauntImg from "../../assets/sprites/jackson/taunt.webp";
import b3JacksonTauntBImg from "../../assets/sprites/jackson/tauntB.webp";
import b3JacksonVictoryImg from "../../assets/sprites/jackson/victory.webp";
import b3JacksonTagInImg from "../../assets/sprites/jackson/tagIn.webp";
import b3JacksonSlamImg from "../../assets/sprites/jackson/slam.webp";
import b3JacksonCarryImg from "../../assets/sprites/jackson/carry.webp";

import jtB4GrabImg from "../../assets/sprites/jt/new/grab.webp";
import jtB4ThrowImg from "../../assets/sprites/jt/new/throw.webp";
import jtB4CarryImg from "../../assets/sprites/jt/new/carry.webp";
import jtB4SlamImg from "../../assets/sprites/jt/new/slam.webp";
import jtB4TauntBImg from "../../assets/sprites/jt/new/tauntB.webp";
import jtB4TagInImg from "../../assets/sprites/jt/new/tagIn.webp";
import jtB4TagOutImg from "../../assets/sprites/jt/new/tagOut.webp";
import jtB4HitHeavyImg from "../../assets/sprites/jt/new/hitHeavy.webp";
import jtB4CrashSlamImg from "../../assets/sprites/jt/new/crashSlam.webp";

import gregIdleImg from "../../assets/sprites/greg/idle.webp";
import gregWalkImg from "../../assets/sprites/greg/walk.webp";
import gregRunImg from "../../assets/sprites/greg/run.webp";
import gregDashImg from "../../assets/sprites/greg/dash.webp";
import gregJumpStartImg from "../../assets/sprites/greg/jumpStart.webp";
import gregJumpAirImg from "../../assets/sprites/greg/jumpAir.webp";
import gregJumpLandImg from "../../assets/sprites/greg/jumpLand.webp";
import gregCrouchEnterImg from "../../assets/sprites/greg/crouchEnter.webp";
import gregCrouchIdleImg from "../../assets/sprites/greg/crouchIdle.webp";
import gregBlockImg from "../../assets/sprites/greg/block.webp";
import gregLightAttackImg from "../../assets/sprites/greg/lightAttack.webp";
import gregLightAttack2Img from "../../assets/sprites/greg/lightAttack2.webp";
import gregLightAttack3Img from "../../assets/sprites/greg/lightAttack3.webp";
import gregHeavyAttackImg from "../../assets/sprites/greg/heavyAttack.webp";
import gregCrouchLightImg from "../../assets/sprites/greg/crouchLight.webp";
import gregCrouchHeavyImg from "../../assets/sprites/greg/crouchHeavy.webp";
import gregSweepImg from "../../assets/sprites/greg/sweep.webp";
import gregJumpPunchImg from "../../assets/sprites/greg/jumpPunch.webp";
import gregJumpAttackImg from "../../assets/sprites/greg/jumpAttack.webp";
import gregJumpKickImg from "../../assets/sprites/greg/jumpKick.webp";
import gregRisingHeadstockImg from "../../assets/sprites/greg/risingHeadstock.webp";
import gregRisingKneeImg from "../../assets/sprites/greg/risingKnee.webp";
import gregMadeToOrderImg from "../../assets/sprites/greg/madeToOrder.webp";
import gregInkSplashImg from "../../assets/sprites/greg/inkSplash.webp";
import gregBassBlastImg from "../../assets/sprites/greg/bassBlast.webp";
import gregGrabImg from "../../assets/sprites/greg/grab.webp";
import gregThrowImg from "../../assets/sprites/greg/throw.webp";
import gregCarryImg from "../../assets/sprites/greg/carry.webp";
import gregSlamImg from "../../assets/sprites/greg/slam.webp";
import gregKickImg from "../../assets/sprites/greg/kick.webp";
import gregSpecial2Img from "../../assets/sprites/greg/special2.webp";
import gregSprayWashImg from "../../assets/sprites/greg/sprayWash.webp";
import gregRushDropImg from "../../assets/sprites/greg/rushDrop.webp";
import gregBassStrikeImg from "../../assets/sprites/greg/bassStrike.webp";
import gregHitLightImg from "../../assets/sprites/greg/hitLight.webp";
import gregHitHeavyImg from "../../assets/sprites/greg/hitHeavy.webp";
import gregKnockdownImg from "../../assets/sprites/greg/knockdown.webp";
import gregDownImg from "../../assets/sprites/greg/down.webp";
import gregGetUpImg from "../../assets/sprites/greg/getUp.webp";
import gregTagInImg from "../../assets/sprites/greg/tagIn.webp";
import gregTagOutImg from "../../assets/sprites/greg/tagOut.webp";
import gregTauntImg from "../../assets/sprites/greg/taunt.webp";
import gregTauntBImg from "../../assets/sprites/greg/tauntB.webp";
import gregVictoryImg from "../../assets/sprites/greg/victory.webp";
import gregRollerLungeImg from "../../assets/sprites/greg/rollerLunge.webp";
import gregBassOverheadImg from "../../assets/sprites/greg/bassOverhead.webp";

// Greg (LMNOP bassist): complete set.
const GREG_SHEETS = {
  bassOverhead: { url: gregBassOverheadImg, frames: 4, dur: 5, loop: false, w: 243, h: 310 },
  rollerLunge: { url: gregRollerLungeImg, frames: 4, dur: 5, loop: false, w: 292, h: 271 },
  idle: { url: gregIdleImg, frames: 4, dur: 12, loop: true, w: 120, h: 227 },
  walk: { url: gregWalkImg, frames: 8, dur: 6, loop: true, w: 110, h: 223 },
  run: { url: gregRunImg, frames: 6, dur: 4, loop: true, w: 140, h: 211 },
  dash: { url: gregDashImg, frames: 3, dur: 4, loop: false, w: 169, h: 208 },
  jumpStart: { url: gregJumpStartImg, frames: 1, dur: 5, loop: false, w: 150, h: 185, scale: 1.213 },
  jumpAir: { url: gregJumpAirImg, frames: 3, dur: 7, loop: true, w: 170, h: 227 },
  jump: { url: gregJumpAirImg, frames: 3, dur: 7, loop: true, w: 170, h: 227 },
  jumpLand: { url: gregJumpLandImg, frames: 1, dur: 5, loop: false, w: 161, h: 185, scale: 1.213 },
  crouchEnter: { url: gregCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 134, h: 185 },
  crouchExit: { url: gregCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 134, h: 185 },
  crouchIdle: { url: gregCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 132, h: 182 },
  crouch: { url: gregCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 132, h: 182 },
  lightAttack: { url: gregLightAttackImg, frames: 3, dur: 4, loop: false, w: 166, h: 219 },
  lightAttack2: { url: gregLightAttack2Img, frames: 3, dur: 4, loop: false, w: 149, h: 223 },
  lightAttack3: { url: gregLightAttack3Img, frames: 4, dur: 4, loop: false, w: 136, h: 222 },
  heavyAttack: { url: gregHeavyAttackImg, frames: 4, dur: 4, loop: false, w: 191, h: 234 },
  crouchLight: { url: gregCrouchLightImg, frames: 3, dur: 4, loop: false, w: 158, h: 182 },
  crouchHeavy: { url: gregCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 182, h: 238 },
  sweep: { url: gregSweepImg, frames: 4, dur: 4, loop: false, w: 143, h: 223 },
  jumpPunch: { url: gregJumpPunchImg, frames: 2, dur: 4, loop: false, w: 149, h: 202 },
  jumpAttack: { url: gregJumpAttackImg, frames: 3, dur: 4, loop: false, w: 178, h: 236 },
  jumpKick: { url: gregJumpKickImg, frames: 2, dur: 4, loop: false, w: 126, h: 195 },
  risingHeadstock: { url: gregRisingHeadstockImg, frames: 2, dur: 5, loop: false, w: 139, h: 251 },
  risingKnee: { url: gregRisingKneeImg, frames: 2, dur: 5, loop: false, w: 126, h: 222 },
  madeToOrder: { url: gregMadeToOrderImg, frames: 4, dur: 4, loop: false, w: 142, h: 229 },
  inkSplash: { url: gregInkSplashImg, frames: 4, dur: 4, loop: false, w: 147, h: 220 },
  bassBlast: { url: gregBassBlastImg, frames: 4, dur: 4, loop: false, w: 149, h: 223 },
  sprayWash: { url: gregSprayWashImg, frames: 4, dur: 6, loop: false, w: 322, h: 227 },
  rushDrop: { url: gregRushDropImg, frames: 3, dur: 6, loop: false, w: 228, h: 227 },
  bassStrike: { url: gregBassStrikeImg, frames: 4, dur: 6, loop: false, w: 216, h: 281 },
  grab: { url: gregGrabImg, frames: 2, dur: 4, loop: false, w: 141, h: 219 },
  throw: { url: gregThrowImg, frames: 4, dur: 4, loop: false, w: 130, h: 219 },
  carry: { url: gregCarryImg, frames: 4, dur: 8, loop: true, w: 122, h: 220 },
  slam: { url: gregSlamImg, frames: 6, dur: 5, loop: false, w: 134, h: 259 },
  kick: { url: gregKickImg, frames: 3, dur: 4, loop: false, w: 181, h: 219 },
  special2: { url: gregSpecial2Img, frames: 6, dur: 6, loop: false, w: 187, h: 228 },
  hitLight: { url: gregHitLightImg, frames: 2, dur: 6, loop: false, w: 155, h: 219 },
  hitHeavy: { url: gregHitHeavyImg, frames: 2, dur: 6, loop: false, w: 173, h: 214 },
  knockdown: { url: gregKnockdownImg, frames: 3, dur: 6, loop: false, w: 211, h: 206 },
  down: { url: gregDownImg, frames: 1, dur: 10, loop: true, w: 256, h: 130 },
  getUp: { url: gregGetUpImg, frames: 3, dur: 6, loop: false, w: 212, h: 222 },
  tagIn: { url: gregTagInImg, frames: 3, dur: 6, loop: false, w: 186, h: 219 },
  tagOut: { url: gregTagOutImg, frames: 2, dur: 6, loop: false, w: 156, h: 219 },
  taunt: { url: gregTauntImg, frames: 3, dur: 10, loop: true, w: 138, h: 219 },
  tauntB: { url: gregTauntBImg, frames: 3, dur: 8, loop: true, w: 164, h: 219 },
  victory: { url: gregVictoryImg, frames: 2, dur: 16, loop: true, w: 119, h: 220 },
  block: { url: gregBlockImg, frames: 2, dur: 8, loop: true, w: 137, h: 189, scale: 1.2 },
};

import johnnyGrabImg from "../../assets/sprites/johnny/grab.webp";
import johnnyThrowImg from "../../assets/sprites/johnny/throw.webp";
import johnnyRiffWaveImg from "../../assets/sprites/johnny/riffWave.webp";
import johnnyCigFlickImg from "../../assets/sprites/johnny/cigFlick.webp";
import johnnyRampHeavyImg from "../../assets/sprites/johnny/rampHeavy.webp";
import johnnyRampKickImg from "../../assets/sprites/johnny/rampKick.webp";
import johnnyRampDropImg from "../../assets/sprites/johnny/rampDrop.webp";
import johnnyRampCigImg from "../../assets/sprites/johnny/rampCig.webp";
import johnnyRampRiseImg from "../../assets/sprites/johnny/rampRise.webp";
import johnnyWhammySlideImg from "../../assets/sprites/johnny/whammySlide.webp";
import johnnySmokoImg from "../../assets/sprites/johnny/smoko.webp";
import johnnyNewHitLightImg from "../../assets/sprites/johnny/hitLight.webp";
import johnnyNewHitHeavyImg from "../../assets/sprites/johnny/hitHeavy.webp";
import johnnyNewKnockdownImg from "../../assets/sprites/johnny/knockdown.webp";
import johnnyNewDownImg from "../../assets/sprites/johnny/down.webp";
import johnnyNewGetUpImg from "../../assets/sprites/johnny/getUp.webp";
import johnnyNewTagInImg from "../../assets/sprites/johnny/tagIn.webp";
import johnnyNewTagOutImg from "../../assets/sprites/johnny/tagOut.webp";
import johnnyNewTauntBImg from "../../assets/sprites/johnny/tauntB.webp";
import johnnyNewVictoryImg from "../../assets/sprites/johnny/victory.webp";
import johnnyNewSlamImg from "../../assets/sprites/johnny/slam.webp";
import johnnyNewCarryImg from "../../assets/sprites/johnny/carry.webp";
import johnnyTauntAImg from "../../assets/sprites/johnny/taunt.webp";
import amberLightAttackImg from "../../assets/sprites/amber/lightAttack.webp";
import amberLightAttack2Img from "../../assets/sprites/amber/lightAttack2.webp";
import amberLightAttack3Img from "../../assets/sprites/amber/lightAttack3.webp";
import amberHeavyAttackImg from "../../assets/sprites/amber/heavyAttack.webp";
import amberKickImg from "../../assets/sprites/amber/kick.webp";
import amberCrouchLightImg from "../../assets/sprites/amber/crouchLight.webp";
import amberCrouchHeavyImg from "../../assets/sprites/amber/crouchHeavy.webp";
import amberSweepImg from "../../assets/sprites/amber/sweep.webp";
import amberJumpPunchImg from "../../assets/sprites/amber/jumpPunch.webp";
import amberJumpAttackImg from "../../assets/sprites/amber/jumpAttack.webp";
import amberJumpKickImg from "../../assets/sprites/amber/jumpKick.webp";
import amberPinDropImg from "../../assets/sprites/amber/pinDrop.webp";
import amberThimbleUppercutImg from "../../assets/sprites/amber/thimbleUppercut.webp";
import amberRisingKneeImg from "../../assets/sprites/amber/risingKnee.webp";
import amberTrophyWifeImg from "../../assets/sprites/amber/trophyWife.webp";
import amberNeedleTossImg from "../../assets/sprites/amber/needleToss.webp";
import amberHemmedInImg from "../../assets/sprites/amber/hemmedIn.webp";
import amberGrabImg from "../../assets/sprites/amber/grab.webp";
import amberThrowImg from "../../assets/sprites/amber/throw.webp";
import amberCarryImg from "../../assets/sprites/amber/carry.webp";
import amberSlamImg from "../../assets/sprites/amber/slam.webp";
import amberSpecial2Img from "../../assets/sprites/amber/special2.webp";
import amberHitLightImg from "../../assets/sprites/amber/hitLight.webp";
import amberHitHeavyImg from "../../assets/sprites/amber/hitHeavy.webp";
import amberKnockdownImg from "../../assets/sprites/amber/knockdown.webp";
import amberDownImg from "../../assets/sprites/amber/down.webp";
import amberGetUpImg from "../../assets/sprites/amber/getUp.webp";
import amberTagInImg from "../../assets/sprites/amber/tagIn.webp";
import amberTagOutImg from "../../assets/sprites/amber/tagOut.webp";
import amberTauntAImg from "../../assets/sprites/amber/tauntA.webp";
import amberTauntBImg from "../../assets/sprites/amber/tauntB.webp";
import amberVictoryImg from "../../assets/sprites/amber/victory.webp";
import stanIdleImg from "../../assets/sprites/stan/idle.webp";
import stanWalkImg from "../../assets/sprites/stan/walk.webp";
import stanRunImg from "../../assets/sprites/stan/run.webp";
import stanDashImg from "../../assets/sprites/stan/dash.webp";
import stanJumpStartImg from "../../assets/sprites/stan/jumpStart.webp";
import stanJumpAirImg from "../../assets/sprites/stan/jumpAir.webp";
import stanJumpLandImg from "../../assets/sprites/stan/jumpLand.webp";
import stanLightAttackImg from "../../assets/sprites/stan/lightAttack.webp";
import stanLightAttack2Img from "../../assets/sprites/stan/lightAttack2.webp";
import stanLightAttack3Img from "../../assets/sprites/stan/lightAttack3.webp";
import stanHeavyAttackImg from "../../assets/sprites/stan/heavyAttack.webp";
import stanKickImg from "../../assets/sprites/stan/kick.webp";
import stanCrouchLightImg from "../../assets/sprites/stan/crouchLight.webp";
import stanCrouchHeavyImg from "../../assets/sprites/stan/crouchHeavy.webp";
import stanSweepImg from "../../assets/sprites/stan/sweep.webp";
import stanJumpPunchImg from "../../assets/sprites/stan/jumpPunch.webp";
import stanJumpAttackImg from "../../assets/sprites/stan/jumpAttack.webp";
import stanJumpKickImg from "../../assets/sprites/stan/jumpKick.webp";
import stanBlastBeatImg from "../../assets/sprites/stan/blastBeat.webp";
import stanRollingRuinImg from "../../assets/sprites/stan/rollingRuin.webp";
import stanRollingRuinWindupImg from "../../assets/sprites/stan/rollingRuinWindup.webp";
import stanRollingRuinBallImg from "../../assets/sprites/stan/rollingRuinBall.webp";
import stanRollingRuinUpImg from "../../assets/sprites/stan/rollingRuinUp.webp";
import stanFloorTomImg from "../../assets/sprites/stan/floorTom.webp";
import stanSpecial2Img from "../../assets/sprites/stan/special2.webp";
import stanGrabImg from "../../assets/sprites/stan/grab.webp";
import stanCarryImg from "../../assets/sprites/stan/carry.webp";
import stanThrowImg from "../../assets/sprites/stan/throw.webp";
import stanSlamImg from "../../assets/sprites/stan/slam.webp";
import stanRHitLightImg from "../../assets/sprites/stan/hitLight.webp";
import stanRHitHeavyImg from "../../assets/sprites/stan/hitHeavy.webp";
import stanRKnockdownImg from "../../assets/sprites/stan/knockdown.webp";
import stanRDownImg from "../../assets/sprites/stan/down.webp";
import stanRGetUpImg from "../../assets/sprites/stan/getUp.webp";
import stanRTagInImg from "../../assets/sprites/stan/tagIn.webp";
import stanRTagOutImg from "../../assets/sprites/stan/tagOut.webp";
import stanRTauntImg from "../../assets/sprites/stan/taunt.webp";
import stanRTauntBImg from "../../assets/sprites/stan/tauntB.webp";
import stanRVictoryImg from "../../assets/sprites/stan/victory.webp";
import stanCrouchImg from "../../assets/sprites/stan/crouch.webp";
import stanBlockImg from "../../assets/sprites/stan/block.webp";
import stanDrumDiveImg from "../../assets/sprites/stan/drumDive.webp";
import stanStickJumpImg from "../../assets/sprites/stan/stickJump.webp";
import stanAirSwingImg from "../../assets/sprites/stan/airSwing.webp";
import birdIdleImg from "../../assets/sprites/bird/idle.webp";
import birdWalkImg from "../../assets/sprites/bird/walk.webp";
import birdRunImg from "../../assets/sprites/bird/run.webp";
import birdDashImg from "../../assets/sprites/bird/dash.webp";
import birdJumpStartImg from "../../assets/sprites/bird/jumpStart.webp";
import birdJumpAirImg from "../../assets/sprites/bird/jumpAir.webp";
import birdJumpLandImg from "../../assets/sprites/bird/jumpLand.webp";
import birdCrouchImg from "../../assets/sprites/bird/crouch.webp";
import birdBlockImg from "../../assets/sprites/bird/block.webp";
import birdLightAttackImg from "../../assets/sprites/bird/lightAttack.webp";
import birdLightAttack3Img from "../../assets/sprites/bird/lightAttack3.webp";
import birdHeavyAttackImg from "../../assets/sprites/bird/heavyAttack.webp";
import birdVictoryImg from "../../assets/sprites/bird/victory.webp";
import birdTauntBImg from "../../assets/sprites/bird/tauntB.webp";
import birdTauntImg from "../../assets/sprites/bird/taunt.webp";
import birdTagOutImg from "../../assets/sprites/bird/tagOut.webp";
import birdTagInImg from "../../assets/sprites/bird/tagIn.webp";
import birdGetUpImg from "../../assets/sprites/bird/getUp.webp";
import birdDownImg from "../../assets/sprites/bird/down.webp";
import birdKnockdownImg from "../../assets/sprites/bird/knockdown.webp";
import birdHitHeavyImg from "../../assets/sprites/bird/hitHeavy.webp";
import birdHitLightImg from "../../assets/sprites/bird/hitLight.webp";
import birdSlamImg from "../../assets/sprites/bird/slam.webp";
import birdThrowImg from "../../assets/sprites/bird/throw.webp";
import birdCarryImg from "../../assets/sprites/bird/carry.webp";
import birdGrabImg from "../../assets/sprites/bird/grab.webp";
import birdSpecial2Img from "../../assets/sprites/bird/special2.webp";
import birdStageDiveImg from "../../assets/sprites/bird/stageDive.webp";
import birdCordSnagImg from "../../assets/sprites/bird/cordSnag.webp";
import birdMicWhipImg from "../../assets/sprites/bird/micWhip.webp";
import birdSweepImg from "../../assets/sprites/bird/sweep.webp";
import birdKickImg from "../../assets/sprites/bird/kick.webp";
import birdCrouchLightImg from "../../assets/sprites/bird/crouchLight.webp";
import birdCrouchHeavyImg from "../../assets/sprites/bird/crouchHeavy.webp";
import birdLightAttack2Img from "../../assets/sprites/bird/lightAttack2.webp";
import birdJumpPunchImg from "../../assets/sprites/bird/jumpPunch.webp";
import birdJumpAttackImg from "../../assets/sprites/bird/jumpAttack.webp";
import birdJumpKickImg from "../../assets/sprites/bird/jumpKick.webp";
import birdCrowdSurfImg from "../../assets/sprites/bird/crowdSurf.webp";
import birdCableDropImg from "../../assets/sprites/bird/cableDrop.webp";
import buddyIdleImg from "../../assets/sprites/buddy/idle.webp";
import buddyPeggySueImg from "../../assets/sprites/buddy/peggySue.webp";
import buddyDigitalWindupImg from "../../assets/sprites/buddy/digitalWindup.webp";
import buddyHackVanishImg from "../../assets/sprites/buddy/hackVanish.webp";
import buddyHackReappearImg from "../../assets/sprites/buddy/hackReappear.webp";
import buddyWatchPressImg from "../../assets/sprites/buddy/watchPress.webp";
import buddySpinKickImg from "../../assets/sprites/buddy/spinKick.webp";
import buddyUppercutImg from "../../assets/sprites/buddy/uppercut.webp";
import buddyWalkImg from "../../assets/sprites/buddy/walk.webp";
import buddyRunImg from "../../assets/sprites/buddy/run.webp";
import buddyDashImg from "../../assets/sprites/buddy/dash.webp";
import buddyJumpStartImg from "../../assets/sprites/buddy/jumpStart.webp";
import buddyJumpAirImg from "../../assets/sprites/buddy/jumpAir.webp";
import buddyJumpLandImg from "../../assets/sprites/buddy/jumpLand.webp";
import trentIdleImg from "../../assets/sprites/trent/idle.webp";
import trentWalkImg from "../../assets/sprites/trent/walk.webp";
import trentRunImg from "../../assets/sprites/trent/run.webp";
import trentBlockImg from "../../assets/sprites/trent/block.webp";
import trentJumpStartImg from "../../assets/sprites/trent/jumpStart.webp";
import trentJumpAirImg from "../../assets/sprites/trent/jumpAir.webp";
import trentJumpLandImg from "../../assets/sprites/trent/jumpLand.webp";
import trentHitLightImg from "../../assets/sprites/trent/hitLight.webp";
import samIdleImg from "../../assets/sprites/sam/idle.webp";
import samWalkImg from "../../assets/sprites/sam/walk.webp";
import samRunImg from "../../assets/sprites/sam/run.webp";
import samBlockImg from "../../assets/sprites/sam/block.webp";
// Ninja (tools/sprites/ninja): the first four rows, cut at a 222 px standing figure in 232 px cells
import ninjaIdleImg from "../../assets/sprites/ninja/idle.webp";
import ninjaWalkImg from "../../assets/sprites/ninja/walk.webp";
import ninjaRunImg from "../../assets/sprites/ninja/run.webp";
import ninjaBlockImg from "../../assets/sprites/ninja/block.webp";
import ninjaJumpStartImg from "../../assets/sprites/ninja/jumpStart.webp";
import ninjaJumpAirImg from "../../assets/sprites/ninja/jumpAir.webp";
import ninjaJumpLandImg from "../../assets/sprites/ninja/jumpLand.webp";
import ninjaDashImg from "../../assets/sprites/ninja/dash.webp";
import ninjaHitLightImg from "../../assets/sprites/ninja/hitLight.webp";
import ninjaHitHeavyImg from "../../assets/sprites/ninja/hitHeavy.webp";
import ninjaKnockdownImg from "../../assets/sprites/ninja/knockdown.webp";
import ninjaDownImg from "../../assets/sprites/ninja/down.webp";
import ninjaGetUpImg from "../../assets/sprites/ninja/getUp.webp";
import ninjaTurnImg from "../../assets/sprites/ninja/turn.webp";
import ninjaTagInImg from "../../assets/sprites/ninja/tagIn.webp";
import ninjaTagOutImg from "../../assets/sprites/ninja/tagOut.webp";
import ninjaTauntImg from "../../assets/sprites/ninja/taunt.webp";
import ninjaTauntBImg from "../../assets/sprites/ninja/tauntB.webp";
import ninjaVictoryImg from "../../assets/sprites/ninja/victory.webp";
import ninjaCrouchEnterImg from "../../assets/sprites/ninja/crouchEnter.webp";
import ninjaCrouchIdleImg from "../../assets/sprites/ninja/crouchIdle.webp";
import ninjaCrouchKickImg from "../../assets/sprites/ninja/crouchKick.webp";
import ninjaLightAttackImg from "../../assets/sprites/ninja/lightAttack.webp";
import ninjaLightAttack2Img from "../../assets/sprites/ninja/lightAttack2.webp";
import ninjaLightAttack3Img from "../../assets/sprites/ninja/lightAttack3.webp";
import ninjaHeavyAttackImg from "../../assets/sprites/ninja/heavyAttack.webp";
import ninjaKickImg from "../../assets/sprites/ninja/kick.webp";
import ninjaJumpLightImg from "../../assets/sprites/ninja/jumpLight.webp";
import ninjaJumpAttackImg from "../../assets/sprites/ninja/jumpAttack.webp";
import ninjaJumpKickImg from "../../assets/sprites/ninja/jumpKick.webp";
import ninjaGrabImg from "../../assets/sprites/ninja/grab.webp";
import ninjaCarryImg from "../../assets/sprites/ninja/carry.webp";
import ninjaShurikenImg from "../../assets/sprites/ninja/ninjaShuriken.webp";
import ninjaSlamBackImg from "../../assets/sprites/ninja/slamBack.webp";
import ninjaSmokeImg from "../../assets/sprites/ninja/ninjaSmoke.webp";
import ninjaBlinkCutImg from "../../assets/sprites/ninja/ninjaBlinkCut.webp";
import ninjaSpinCutImg from "../../assets/sprites/ninja/ninjaSpinCut.webp";
import ninjaBladeStormImg from "../../assets/sprites/ninja/ninjaBladeStormLoop.webp";
import ninjaCrouchLightImg from "../../assets/sprites/ninja/crouchLight.webp";
import ninjaCrouchExitImg from "../../assets/sprites/ninja/crouchExit.webp";
import ninjaCrouchHeavyImg from "../../assets/sprites/ninja/crouchHeavy.webp";
import ninjaSlamForwardImg from "../../assets/sprites/ninja/slamForward.webp";
import ninjaWhiteIdleImg from "../../assets/sprites/ninja-white/idle.webp";
import ninjaWhiteWalkImg from "../../assets/sprites/ninja-white/walk.webp";
import ninjaWhiteRunImg from "../../assets/sprites/ninja-white/run.webp";
import ninjaWhiteBlockImg from "../../assets/sprites/ninja-white/block.webp";
import ninjaWhiteJumpStartImg from "../../assets/sprites/ninja-white/jumpStart.webp";
import ninjaWhiteJumpAirImg from "../../assets/sprites/ninja-white/jumpAir.webp";
import ninjaWhiteJumpLandImg from "../../assets/sprites/ninja-white/jumpLand.webp";
import ninjaWhiteDashImg from "../../assets/sprites/ninja-white/dash.webp";
import ninjaWhiteHitLightImg from "../../assets/sprites/ninja-white/hitLight.webp";
import ninjaWhiteHitHeavyImg from "../../assets/sprites/ninja-white/hitHeavy.webp";
import ninjaWhiteKnockdownImg from "../../assets/sprites/ninja-white/knockdown.webp";
import ninjaWhiteDownImg from "../../assets/sprites/ninja-white/down.webp";
import ninjaWhiteGetUpImg from "../../assets/sprites/ninja-white/getUp.webp";
import ninjaWhiteTurnImg from "../../assets/sprites/ninja-white/turn.webp";
import ninjaWhiteTagInImg from "../../assets/sprites/ninja-white/tagIn.webp";
import ninjaWhiteTagOutImg from "../../assets/sprites/ninja-white/tagOut.webp";
import ninjaWhiteTauntImg from "../../assets/sprites/ninja-white/taunt.webp";
import ninjaWhiteTauntBImg from "../../assets/sprites/ninja-white/tauntB.webp";
import ninjaWhiteVictoryImg from "../../assets/sprites/ninja-white/victory.webp";
import ninjaWhiteCrouchEnterImg from "../../assets/sprites/ninja-white/crouchEnter.webp";
import ninjaWhiteCrouchIdleImg from "../../assets/sprites/ninja-white/crouchIdle.webp";
import ninjaWhiteCrouchKickImg from "../../assets/sprites/ninja-white/crouchKick.webp";
import ninjaWhiteLightAttackImg from "../../assets/sprites/ninja-white/lightAttack.webp";
import ninjaWhiteLightAttack2Img from "../../assets/sprites/ninja-white/lightAttack2.webp";
import ninjaWhiteLightAttack3Img from "../../assets/sprites/ninja-white/lightAttack3.webp";
import ninjaWhiteHeavyAttackImg from "../../assets/sprites/ninja-white/heavyAttack.webp";
import ninjaWhiteKickImg from "../../assets/sprites/ninja-white/kick.webp";
import ninjaWhiteJumpLightImg from "../../assets/sprites/ninja-white/jumpLight.webp";
import ninjaWhiteJumpAttackImg from "../../assets/sprites/ninja-white/jumpAttack.webp";
import ninjaWhiteJumpKickImg from "../../assets/sprites/ninja-white/jumpKick.webp";
import ninjaWhiteGrabImg from "../../assets/sprites/ninja-white/grab.webp";
import ninjaWhiteCarryImg from "../../assets/sprites/ninja-white/carry.webp";
import ninjaWhiteShurikenImg from "../../assets/sprites/ninja-white/ninjaShuriken.webp";
import ninjaWhiteSlamBackImg from "../../assets/sprites/ninja-white/slamBack.webp";
import ninjaWhiteSmokeImg from "../../assets/sprites/ninja-white/ninjaSmoke.webp";
import ninjaWhiteBlinkCutImg from "../../assets/sprites/ninja-white/ninjaBlinkCut.webp";
import ninjaWhiteSpinCutImg from "../../assets/sprites/ninja-white/ninjaSpinCut.webp";
import ninjaWhiteBladeStormImg from "../../assets/sprites/ninja-white/ninjaBladeStormLoop.webp";
import ninjaWhiteStormImg from "../../assets/sprites/ninja-white/ninjaBlinkStorm.webp";
import ninjaWhiteCrouchLightImg from "../../assets/sprites/ninja-white/crouchLight.webp";
import ninjaWhiteCrouchExitImg from "../../assets/sprites/ninja-white/crouchExit.webp";
import ninjaWhiteCrouchHeavyImg from "../../assets/sprites/ninja-white/crouchHeavy.webp";
import ninjaWhiteSlamForwardImg from "../../assets/sprites/ninja-white/slamForward.webp";
import samLightAttackImg from "../../assets/sprites/sam/lightAttack.webp";
import samHeavyAttackImg from "../../assets/sprites/sam/heavyAttack.webp";
import samKickImg from "../../assets/sprites/sam/kick.webp";
import samHitLightImg from "../../assets/sprites/sam/hitLight.webp";
import samJumpStartImg from "../../assets/sprites/sam/jumpStart.webp";
import samJumpAirImg from "../../assets/sprites/sam/jumpAir.webp";
import samJumpLandImg from "../../assets/sprites/sam/jumpLand.webp";
import samDashImg from "../../assets/sprites/sam/dash.webp";
import samHitHeavyImg from "../../assets/sprites/sam/hitHeavy.webp";
import samKnockdownImg from "../../assets/sprites/sam/knockdown.webp";
import samGetUpImg from "../../assets/sprites/sam/getUp.webp";
import samTurnImg from "../../assets/sprites/sam/turn.webp";
import samDownImg from "../../assets/sprites/sam/down.webp";
import samTagInImg from "../../assets/sprites/sam/tagIn.webp";
import samTagOutImg from "../../assets/sprites/sam/tagOut.webp";
import samTauntImg from "../../assets/sprites/sam/taunt.webp";
import samTauntBImg from "../../assets/sprites/sam/tauntB.webp";
import samVictoryImg from "../../assets/sprites/sam/victory.webp";
import samJumpLightImg from "../../assets/sprites/sam/jumpLight.webp";
import samJumpAttackImg from "../../assets/sprites/sam/jumpAttack.webp";
import samCrouchEnterImg from "../../assets/sprites/sam/crouchEnter.webp";
import samCrouchIdleImg from "../../assets/sprites/sam/crouchIdle.webp";
import samCrouchExitImg from "../../assets/sprites/sam/crouchExit.webp";
import samCrouchLightImg from "../../assets/sprites/sam/crouchLight.webp";
import samJumpKickImg from "../../assets/sprites/sam/jumpKick.webp";
import samGrabImg from "../../assets/sprites/sam/grab.webp";
import samCarryImg from "../../assets/sprites/sam/carry.webp";
import samSlamForwardImg from "../../assets/sprites/sam/slamForward.webp";
import samSlamBackImg from "../../assets/sprites/sam/slamBack.webp";
import samCrouchHeavyImg from "../../assets/sprites/sam/crouchHeavy.webp";
import samCrouchKickImg from "../../assets/sprites/sam/crouchKick.webp";
import samLightAttack2Img from "../../assets/sprites/sam/lightAttack2.webp";
import samLightAttack3Img from "../../assets/sprites/sam/lightAttack3.webp";
import samSpecial1Img from "../../assets/sprites/sam/special1.webp";
import samSpecial2Img from "../../assets/sprites/sam/special2.webp";
import samUltimateImg from "../../assets/sprites/sam/ultimate.webp";
import samUltFallImg from "../../assets/sprites/sam/ultFall.webp";
import samUltSpinImg from "../../assets/sprites/sam/ultSpin.webp";
import samCymbalThrowImg from "../../assets/sprites/sam/samCymbalThrow.webp";
import samStickThrowImg from "../../assets/sprites/sam/samStickThrow.webp";
import samDrumRushImg from "../../assets/sprites/sam/samDrumRush.webp";
import samCoolDownImg from "../../assets/sprites/sam/samCoolDown.webp";
import samBackHeavyImg from "../../assets/sprites/sam/samBackHeavy.webp";
import samCymbalSpinImg from "../../assets/sprites/sam/samCymbalSpin.webp";
import trentDashImg from "../../assets/sprites/trent/dash.webp";
import trentBackDashImg from "../../assets/sprites/trent/backDash.webp";
import trentHitHeavyImg from "../../assets/sprites/trent/hitHeavy.webp";
import trentKnockdownImg from "../../assets/sprites/trent/knockdown.webp";
import trentDownImg from "../../assets/sprites/trent/down.webp";
import trentGetUpImg from "../../assets/sprites/trent/getUp.webp";
import trentTurnImg from "../../assets/sprites/trent/turn.webp";
import trentTagInImg from "../../assets/sprites/trent/tagIn.webp";
import trentTagOutImg from "../../assets/sprites/trent/tagOut.webp";
import trentTauntImg from "../../assets/sprites/trent/taunt.webp";
import trentTauntBImg from "../../assets/sprites/trent/tauntB.webp";
import trentCrouchEnterImg from "../../assets/sprites/trent/crouchEnter.webp";
import trentCrouchIdleImg from "../../assets/sprites/trent/crouchIdle.webp";
import trentCrouchExitImg from "../../assets/sprites/trent/crouchExit.webp";
import trentCrouchLightImg from "../../assets/sprites/trent/crouchLight.webp";
import trentCrouchHeavyImg from "../../assets/sprites/trent/crouchHeavy.webp";
import trentCrouchKickImg from "../../assets/sprites/trent/crouchKick.webp";
import trentLightAttackImg from "../../assets/sprites/trent/lightAttack.webp";
import trentLightAttack2Img from "../../assets/sprites/trent/lightAttack2.webp";
import trentHeavyAttackImg from "../../assets/sprites/trent/heavyAttack.webp";
import trentKickImg from "../../assets/sprites/trent/kick.webp";
import trentJumpLightImg from "../../assets/sprites/trent/jumpLight.webp";
import trentJumpAttackImg from "../../assets/sprites/trent/jumpAttack.webp";
import trentJumpKickImg from "../../assets/sprites/trent/jumpKick.webp";
import trentGrabImg from "../../assets/sprites/trent/grab.webp";
import trentCarryImg from "../../assets/sprites/trent/carry.webp";
import trentSlamForwardImg from "../../assets/sprites/trent/slamForward.webp";
import trentSlamBackImg from "../../assets/sprites/trent/slamBack.webp";
import trentBassPulseImg from "../../assets/sprites/trent/bassPulse.webp";
import trentGroovePullImg from "../../assets/sprites/trent/groovePull.webp";
import trentBassSlideImg from "../../assets/sprites/trent/bassSlide.webp";
import trentBassPopImg from "../../assets/sprites/trent/bassPop.webp";
import trentRhythmBreakerImg from "../../assets/sprites/trent/rhythmBreaker.webp";
import trentBassDominanceImg from "../../assets/sprites/trent/bassDominance.webp";
import trentLightAttack3Img from "../../assets/sprites/trent/lightAttack3.webp";
import trentBassRushImg from "../../assets/sprites/trent/trentBassRush.webp";
import donYetiIdleImg from "../../assets/sprites/don-yeti/idle.webp";
import donYetiWalkImg from "../../assets/sprites/don-yeti/walk.webp";
import donYetiVictoryImg from "../../assets/sprites/don-yeti/victory.webp";
import donYetiRunImg from "../../assets/sprites/don-yeti/run.webp";
import donYetiBlockImg from "../../assets/sprites/don-yeti/block.webp";
import donYetiJumpStartImg from "../../assets/sprites/don-yeti/jumpStart.webp";
import donYetiJumpAirImg from "../../assets/sprites/don-yeti/jumpAir.webp";
import donYetiDashImg from "../../assets/sprites/don-yeti/dash.webp";
import donYetiHitLightImg from "../../assets/sprites/don-yeti/hitLight.webp";
import donYetiHitHeavyImg from "../../assets/sprites/don-yeti/hitHeavy.webp";
import donYetiJumpLandImg from "../../assets/sprites/don-yeti/jumpLand.webp";
import donYetiKnockdownImg from "../../assets/sprites/don-yeti/knockdown.webp";
import donYetiDownImg from "../../assets/sprites/don-yeti/down.webp";
import donYetiGetUpImg from "../../assets/sprites/don-yeti/getUp.webp";
import donYetiBackDashImg from "../../assets/sprites/don-yeti/backDash.webp";
import donYetiTurnImg from "../../assets/sprites/don-yeti/turn.webp";
import donYetiTagInImg from "../../assets/sprites/don-yeti/tagIn.webp";
import donYetiTagOutImg from "../../assets/sprites/don-yeti/tagOut.webp";
import donYetiTauntImg from "../../assets/sprites/don-yeti/taunt.webp";
import donYetiTauntBImg from "../../assets/sprites/don-yeti/tauntB.webp";
import donYetiCrouchEnterImg from "../../assets/sprites/don-yeti/crouchEnter.webp";
import donYetiCrouchIdleImg from "../../assets/sprites/don-yeti/crouchIdle.webp";
import donYetiCrouchExitImg from "../../assets/sprites/don-yeti/crouchExit.webp";
import donYetiCrouchLightImg from "../../assets/sprites/don-yeti/crouchLight.webp";
import donYetiCrouchHeavyImg from "../../assets/sprites/don-yeti/crouchHeavy.webp";
import donYetiCrouchKickImg from "../../assets/sprites/don-yeti/crouchKick.webp";
import donYetiLightAttackImg from "../../assets/sprites/don-yeti/lightAttack.webp";
import donYetiLightAttack2Img from "../../assets/sprites/don-yeti/lightAttack2.webp";
import donYetiLightAttack3Img from "../../assets/sprites/don-yeti/lightAttack3.webp";
import donYetiHeavyAttackImg from "../../assets/sprites/don-yeti/heavyAttack.webp";
import donYetiKickImg from "../../assets/sprites/don-yeti/kick.webp";
import donYetiJumpLightImg from "../../assets/sprites/don-yeti/jumpLight.webp";
import donYetiJumpAttackImg from "../../assets/sprites/don-yeti/jumpAttack.webp";
import donYetiJumpKickImg from "../../assets/sprites/don-yeti/jumpKick.webp";
import donYetiGrabImg from "../../assets/sprites/don-yeti/grab.webp";
import donYetiCarryImg from "../../assets/sprites/don-yeti/carry.webp";
import donYetiSlamHurricanranaImg from "../../assets/sprites/don-yeti/slamHurricanrana.webp";
import donYetiSlamBackImg from "../../assets/sprites/don-yeti/slamBack.webp";
import donYetiDonStrumImg from "../../assets/sprites/don-yeti/donStrum.webp";
import donYetiSpinKickImg from "../../assets/sprites/don-yeti/spinKick.webp";
import donYetiSpecial1Img from "../../assets/sprites/don-yeti/special1.webp";
import donYetiSpecial2Img from "../../assets/sprites/don-yeti/special2.webp";
import donYetiDonRushImg from "../../assets/sprites/don-yeti/donRush.webp";
import donYetiDonSpinImg from "../../assets/sprites/don-yeti/donSpin.webp";
import donYetiDonStrumWaveImg from "../../assets/sprites/don-yeti/donStrumWave.webp";
import donYetiRecordPlayerImg from "../../assets/sprites/don-yeti/recordPlayer.webp";
import donYetiUltimateImg from "../../assets/sprites/don-yeti/ultimate.webp";
import donYetiFlipKickImg from "../../assets/sprites/don-yeti/flipKick.webp";
import ronnyIdleImg from "../../assets/sprites/ronny/idle.webp";
import ronnyWalkImg from "../../assets/sprites/ronny/walk.webp";
import ronnyJumpAirImg from "../../assets/sprites/ronny/jumpAir.webp";
import ronnyHitLightImg from "../../assets/sprites/ronny/hitLight.webp";
import ronnyHitHeavyImg from "../../assets/sprites/ronny/hitHeavy.webp";
import ronnyKnockdownImg from "../../assets/sprites/ronny/knockdown.webp";
import ronnyDownImg from "../../assets/sprites/ronny/down.webp";
import ronnyGetUpImg from "../../assets/sprites/ronny/getUp.webp";
import ronnyBlockImg from "../../assets/sprites/ronny/block.webp";
import ronnyVictoryImg from "../../assets/sprites/ronny/victory.webp";
import ronnyLightAttackImg from "../../assets/sprites/ronny/lightAttack.webp";
import ronnyLightAttack2Img from "../../assets/sprites/ronny/lightAttack2.webp";
import ronnyLightAttack3Img from "../../assets/sprites/ronny/lightAttack3.webp";
import ronnyHeavyAttackImg from "../../assets/sprites/ronny/heavyAttack.webp";
import ronnyKickImg from "../../assets/sprites/ronny/kick.webp";
import ronnyNoiseImg from "../../assets/sprites/ronny/ronnyNoise.webp";
import ronnyZoningImg from "../../assets/sprites/ronny/ronnyZoning.webp";
import ronnyClosureImg from "../../assets/sprites/ronny/ronnyClosure.webp";
import ronnyDividendImg from "../../assets/sprites/ronny/ronnyDividend.webp";
import ronnyLevitateImg from "../../assets/sprites/ronny/ronnyLevitate.webp";
import ronnyTornadoImg from "../../assets/sprites/ronny/ronnyTornado.webp";
import ronnyGrabImg from "../../assets/sprites/ronny/grab.webp";
import ronnyTauntImg from "../../assets/sprites/ronny/taunt.webp";
import ronnyTauntPoseImg from "../../assets/sprites/ronny/ronnyTaunt.webp";
import ronnyCoinTossImg from "../../assets/sprites/ronny/ronnyCoinToss.webp";
import ronnyCrouchIdleImg from "../../assets/sprites/ronny/crouchIdle.webp";
import ronnyCrouchLightImg from "../../assets/sprites/ronny/crouchLight.webp";
import ronnyCrouchHeavyImg from "../../assets/sprites/ronny/crouchHeavy.webp";
import ronnySweepImg from "../../assets/sprites/ronny/sweep.webp";
import ronnyJumpPunchImg from "../../assets/sprites/ronny/jumpPunch.webp";
import ronnyJumpAttackImg from "../../assets/sprites/ronny/jumpAttack.webp";
import ronnyTauntBImg from "../../assets/sprites/ronny/tauntB.webp";
import ronnyCarryImg from "../../assets/sprites/ronny/carry.webp";
import ronnyTagOutImg from "../../assets/sprites/ronny/tagOut.webp";
import ronnyTagInImg from "../../assets/sprites/ronny/tagIn.webp";
import ronnyJumpKickImg from "../../assets/sprites/ronny/jumpKick.webp";
import ronnySlamBellyImg from "../../assets/sprites/ronny/slamBelly.webp";
import ronnySlamSuplexImg from "../../assets/sprites/ronny/slamSuplex.webp";
import trentBassSpinImg from "../../assets/sprites/trent/trentBassSpin.webp";
import trentVictoryImg from "../../assets/sprites/trent/victory.webp";
import philIdleImg from "../../assets/sprites/phil/idle.webp";
import jedIdleImg from "../../assets/sprites/jed/idle.webp";
import jedLightAttackImg from "../../assets/sprites/jed/lightAttack.webp";
import jedLightAttack2Img from "../../assets/sprites/jed/lightAttack2.webp";
import jedHeavyAttackImg from "../../assets/sprites/jed/heavyAttack.webp";
import jedGuitarSmashImg from "../../assets/sprites/jed/guitarSmash.webp";
import jedJumpAttackImg from "../../assets/sprites/jed/jumpAttack.webp";
import jedGrasshopperImg from "../../assets/sprites/jed/grasshopper.webp";
import jedBeerPuddleImg from "../../assets/sprites/jed/beerPuddle.webp";
import jedProfaneHumorImg from "../../assets/sprites/jed/profaneHumor.webp";
import jedSouthernDrawImg from "../../assets/sprites/jed/southernDraw.webp";
import jedSpinningBackhandImg from "../../assets/sprites/jed/spinningBackhand.webp";
import jedMuddyRailsImg from "../../assets/sprites/jed/muddyRails.webp";
import jedTauntImg from "../../assets/sprites/jed/taunt.webp";
import jedTauntBImg from "../../assets/sprites/jed/tauntB.webp";
import jedHitHeavyImg from "../../assets/sprites/jed/hitHeavy.webp";
import jedGetUpImg from "../../assets/sprites/jed/getUp.webp";
import jedVictoryImg from "../../assets/sprites/jed/victory.webp";
import jedDownImg from "../../assets/sprites/jed/down.webp";
import jedTurnImg from "../../assets/sprites/jed/turn.webp";
import jedKnockdownImg from "../../assets/sprites/jed/knockdown.webp";
import jedLeftHookImg from "../../assets/sprites/jed/jedLeftHook.webp";
import jedRightHookImg from "../../assets/sprites/jed/jedRightHook.webp";
import jedKneeImg from "../../assets/sprites/jed/jedKnee.webp";
import jedBootStompImg from "../../assets/sprites/jed/jedBootStomp.webp";
import jedHeadstockBashImg from "../../assets/sprites/jed/jedHeadstockBash.webp";
import jedAirKickImg from "../../assets/sprites/jed/jedAirKick.webp";
import jedFeedbackImg from "../../assets/sprites/jed/feedback.webp";
import jedBottleTossImg from "../../assets/sprites/jed/bottleToss.webp";
import jedKickImg from "../../assets/sprites/jed/kick.webp";
import jedCrouchKickImg from "../../assets/sprites/jed/jedCrouchKick.webp";
import jedCrouchHeavyImg from "../../assets/sprites/jed/crouchHeavy.webp";
import jedJumpKickImg from "../../assets/sprites/jed/jedJumpKick.webp";
import jedWindmillImg from "../../assets/sprites/jed/jedWindmill.webp";
import jedLowSlamImg from "../../assets/sprites/jed/jedLowSlam.webp";
import jedBottleThrowImg from "../../assets/sprites/jed/jedBottleThrow.webp";
import jedLightAttack3Img from "../../assets/sprites/jed/lightAttack3.webp";
import jedGrasshopperShotImg from "../../assets/sprites/jed/grasshopperShot.webp";
import jedWalkImg from "../../assets/sprites/jed/walk.webp";
import jedJumpAirImg from "../../assets/sprites/jed/jumpAir.webp";
import jedHitLightImg from "../../assets/sprites/jed/hitLight.webp";
import jedCrouchEnterImg from "../../assets/sprites/jed/crouchEnter.webp";
import jedCrouchIdleImg from "../../assets/sprites/jed/crouchIdle.webp";
import jedCrouchExitImg from "../../assets/sprites/jed/crouchExit.webp";
import jedCrouchLightImg from "../../assets/sprites/jed/crouchLight.webp";
import jedDashImg from "../../assets/sprites/jed/dash.webp";
import jedGrabImg from "../../assets/sprites/jed/grab.webp";
import jedCarryImg from "../../assets/sprites/jed/carry.webp";
import jedThrowImg from "../../assets/sprites/jed/throw.webp";
import jedSlamImg from "../../assets/sprites/jed/jedSlam.webp";
import jedSupplexImg from "../../assets/sprites/jed/jedSupplex.webp";
import jedTagInImg from "../../assets/sprites/jed/tagIn.webp";
import jedTagOutImg from "../../assets/sprites/jed/tagOut.webp";
import jedBeerSmashImg from "../../assets/sprites/jed/beerSmash.webp";
import jedPsychoDriverImg from "../../assets/sprites/jed/psychoDriver.webp";
import jedSouthernBoltImg from "../../assets/sprites/jed/southernBolt.webp";
import philWalkImg from "../../assets/sprites/phil/walk.webp";
import philJumpAirImg from "../../assets/sprites/phil/jumpAir.webp";
import philHitLightImg from "../../assets/sprites/phil/hitLight.webp";
import philCrouchEnterImg from "../../assets/sprites/phil/crouchEnter.webp";
import philCrouchIdleImg from "../../assets/sprites/phil/crouchIdle.webp";
import philCrouchExitImg from "../../assets/sprites/phil/crouchExit.webp";
import philCrouchLightImg from "../../assets/sprites/phil/crouchLight.webp";
import philDashImg from "../../assets/sprites/phil/dash.webp";
import philBackDashImg from "../../assets/sprites/phil/backDash.webp";
import philLightAttackImg from "../../assets/sprites/phil/lightAttack.webp";
import philCoinPunchImg from "../../assets/sprites/phil/coinPunch.webp";
import philUppercutImg from "../../assets/sprites/phil/uppercut.webp";
import philUltLockImg from "../../assets/sprites/phil/ultLock.webp";
import philUltAimImg from "../../assets/sprites/phil/ultAim.webp";
import philUltFireImg from "../../assets/sprites/phil/ultFire.webp";
import philArrowImg from "../../assets/sprites/phil/arrow.webp";
import philGuitarStrikeImg from "../../assets/sprites/phil/guitarStrike.webp";
import philLightAttack2Img from "../../assets/sprites/phil/lightAttack2.webp";
import philJumpLandImg from "../../assets/sprites/phil/jumpLand.webp";
import philPhildoCrusherImg from "../../assets/sprites/phil/phildoCrusher.webp";
import philHeavyAttackImg from "../../assets/sprites/phil/heavyAttack.webp";
import philKnockdownImg from "../../assets/sprites/phil/knockdown.webp";
import philSlamDriverImg from "../../assets/sprites/phil/slamDriver.webp";
import philTurnImg from "../../assets/sprites/phil/turn.webp";
import philStrumImg from "../../assets/sprites/phil/strum.webp";
import philBonfireImg from "../../assets/sprites/phil/bonfire.webp";
import philBurningLogImg from "../../assets/sprites/phil/burningLog.webp";
import philBonfireFireImg from "../../assets/sprites/phil/bonfireFire.webp";
import philPhildozerImg from "../../assets/sprites/phil/phildozer.webp";
import philKickImg from "../../assets/sprites/phil/kick.webp";
import philKick2Img from "../../assets/sprites/phil/philKick2.webp";
import philKick3Img from "../../assets/sprites/phil/philKick3.webp";
import philHeadbuttImg from "../../assets/sprites/phil/philHeadbutt.webp";
import philShoulderImg from "../../assets/sprites/phil/philShoulder.webp";
import philHeelStompImg from "../../assets/sprites/phil/philHeelStomp.webp";
import philJumpKickImg from "../../assets/sprites/phil/jumpKick.webp";
import philBlockImg from "../../assets/sprites/phil/block.webp";
import philRunImg from "../../assets/sprites/phil/run.webp";
import philJumpStartImg from "../../assets/sprites/phil/jumpStart.webp";
import philSweepImg from "../../assets/sprites/phil/sweep.webp";
import philTagOutImg from "../../assets/sprites/phil/tagOut.webp";
import philLightAttack3Img from "../../assets/sprites/phil/lightAttack3.webp";
import philVictoryImg from "../../assets/sprites/phil/victory.webp";
import philHitHeavyImg from "../../assets/sprites/phil/hitHeavy.webp";
import philGetUpImg from "../../assets/sprites/phil/getUp.webp";
import philDownImg from "../../assets/sprites/phil/down.webp";
import philTauntImg from "../../assets/sprites/phil/taunt.webp";
import philTauntBImg from "../../assets/sprites/phil/tauntB.webp";
import philJumpAttackImg from "../../assets/sprites/phil/jumpAttack.webp";
import philGuitarSmashImg from "../../assets/sprites/phil/guitarSmash.webp";
import philSlamPowerbombImg from "../../assets/sprites/phil/slamPowerbomb.webp";
import philCoinThrowImg from "../../assets/sprites/phil/coinThrow.webp";
import buddyBlockImg from "../../assets/sprites/buddy/block.webp";
import buddyCrouchImg from "../../assets/sprites/buddy/crouch.webp";
import buddyCrouchEnterImg from "../../assets/sprites/buddy/crouchEnter.webp";
import buddyCrouchIdleImg from "../../assets/sprites/buddy/crouchIdle.webp";
import buddyCrouchExitImg from "../../assets/sprites/buddy/crouchExit.webp";
import buddyCrouchLightImg from "../../assets/sprites/buddy/crouchLight.webp";
import buddyCrouchHeavyImg from "../../assets/sprites/buddy/crouchHeavy.webp";
import buddyLightAttackImg from "../../assets/sprites/buddy/lightAttack.webp";
import buddyLightAttack2Img from "../../assets/sprites/buddy/lightAttack2.webp";
import buddyLightAttack3Img from "../../assets/sprites/buddy/lightAttack3.webp";
import buddyJabComboImg from "../../assets/sprites/buddy/jabCombo.webp";
import buddyKickComboImg from "../../assets/sprites/buddy/kickCombo.webp";
import buddyRubiksThrowImg from "../../assets/sprites/buddy/rubiksThrow.webp";
import buddyRubiksCubeImg from "../../assets/sprites/buddy/rubiksCube.webp";
import buddyIceCubeImg from "../../assets/sprites/buddy/iceCube.webp";
import buddyHeavyAttackImg from "../../assets/sprites/buddy/heavyAttack.webp";
import buddyKickImg from "../../assets/sprites/buddy/kick.webp";
import buddySweepImg from "../../assets/sprites/buddy/sweep.webp";
import buddyJumpPunchImg from "../../assets/sprites/buddy/jumpPunch.webp";
import buddyJumpAttackImg from "../../assets/sprites/buddy/jumpAttack.webp";
import buddyJumpKickImg from "../../assets/sprites/buddy/jumpKick.webp";
import buddyPunkRock101Img from "../../assets/sprites/buddy/punkRock101.webp";
import buddyBinaryTimeImg from "../../assets/sprites/buddy/binaryTime.webp";
import buddySpecial2Img from "../../assets/sprites/buddy/special2.webp";
import buddyGrabImg from "../../assets/sprites/buddy/grab.webp";
import buddyCarryImg from "../../assets/sprites/buddy/carry.webp";
import buddyThrowImg from "../../assets/sprites/buddy/throw.webp";
import buddySlamImg from "../../assets/sprites/buddy/slam.webp";
import buddyHitLightImg from "../../assets/sprites/buddy/hitLight.webp";
import buddyHitHeavyImg from "../../assets/sprites/buddy/hitHeavy.webp";
import buddyKnockdownImg from "../../assets/sprites/buddy/knockdown.webp";
import buddyDownImg from "../../assets/sprites/buddy/down.webp";
import buddyGetUpImg from "../../assets/sprites/buddy/getUp.webp";
import buddyTauntImg from "../../assets/sprites/buddy/taunt.webp";
import buddyTauntBImg from "../../assets/sprites/buddy/tauntB.webp";
import buddyVictoryImg from "../../assets/sprites/buddy/victory.webp";
import buddyTagInImg from "../../assets/sprites/buddy/tagIn.webp";
import buddyTagOutImg from "../../assets/sprites/buddy/tagOut.webp";
import birdOpenMicRunImg from "../../assets/sprites/bird/openMicRun.webp";
import birdOpenMicCordWrapImg from "../../assets/sprites/bird/openMicCordWrap.webp";
import birdOpenMicCordLiftImg from "../../assets/sprites/bird/openMicCordLift.webp";
import birdOpenMicPunchImg from "../../assets/sprites/bird/openMicPunch.webp";
import birdOpenMicKickImg from "../../assets/sprites/bird/openMicKick.webp";
import birdOpenMicUppercutImg from "../../assets/sprites/bird/openMicUppercut.webp";
import birdOpenMicKneeImg from "../../assets/sprites/bird/openMicKnee.webp";
import birdOpenMicCordCutJumpImg from "../../assets/sprites/bird/openMicCordCutJump.webp";
import birdOpenMicElbowDiveImg from "../../assets/sprites/bird/openMicElbowDive.webp";
import birdOpenMicElbowDropImg from "../../assets/sprites/bird/openMicElbowDrop.webp";
import amberIdleImg from "../../assets/sprites/amber/idle.webp";
import amberWalkImg from "../../assets/sprites/amber/walk.webp";
import amberDashImg from "../../assets/sprites/amber/dash.webp";
import amberJumpStartImg from "../../assets/sprites/amber/jumpStart.webp";
import amberJumpAirImg from "../../assets/sprites/amber/jumpAir.webp";
import amberJumpLandImg from "../../assets/sprites/amber/jumpLand.webp";
import amberCrouchImg from "../../assets/sprites/amber/crouch.webp";
import amberBlockImg from "../../assets/sprites/amber/block.webp";
import johnnyIdleImg from "../../assets/sprites/johnny/idle.webp";
import johnnyWalkImg from "../../assets/sprites/johnny/walk.webp";
import johnnyRunImg from "../../assets/sprites/johnny/run.webp";
import johnnyDashImg from "../../assets/sprites/johnny/dash.webp";
import johnnyJumpStartImg from "../../assets/sprites/johnny/jumpStart.webp";
import johnnyJumpAirImg from "../../assets/sprites/johnny/jumpAir.webp";
import johnnyJumpLandImg from "../../assets/sprites/johnny/jumpLand.webp";
import johnnyCrouchEnterImg from "../../assets/sprites/johnny/crouchEnter.webp";
import johnnyCrouchIdleImg from "../../assets/sprites/johnny/crouchIdle.webp";
import johnnyBlockImg from "../../assets/sprites/johnny/block.webp";
import johnnyLightAttackImg from "../../assets/sprites/johnny/lightAttack.webp";
import johnnyLightAttack2Img from "../../assets/sprites/johnny/lightAttack2.webp";
import johnnyLightAttack3Img from "../../assets/sprites/johnny/lightAttack3.webp";
import johnnyHeavyAttackImg from "../../assets/sprites/johnny/heavyAttack.webp";
import johnnyKickImg from "../../assets/sprites/johnny/kick.webp";
import johnnyCrouchLightImg from "../../assets/sprites/johnny/crouchLight.webp";
import johnnyCrouchHeavyImg from "../../assets/sprites/johnny/crouchHeavy.webp";
import johnnySweepImg from "../../assets/sprites/johnny/sweep.webp";
import johnnyJumpPunchImg from "../../assets/sprites/johnny/jumpPunch.webp";
import johnnyJumpAttackImg from "../../assets/sprites/johnny/jumpAttack.webp";
import johnnyJumpKickImg from "../../assets/sprites/johnny/jumpKick.webp";
import johnnyRisingHeadstockImg from "../../assets/sprites/johnny/risingHeadstock.webp";
import johnnyRisingKneeImg from "../../assets/sprites/johnny/risingKnee.webp";
import johnnyShredKickImg from "../../assets/sprites/johnny/shredKick.webp";
import johnnyHeadstockDropImg from "../../assets/sprites/johnny/headstockDrop.webp";

// Johnny (LMNOP lead guitar): movement and normal attacks. Specials, grabs and reactions are still to come;
// until then those fall back through ANIM_FALLBACK.
const JOHNNY_SHEETS = {
  headstockDrop: { url: johnnyHeadstockDropImg, frames: 4, dur: 5, loop: false, w: 250, h: 315 },
  rampHeavy: { url: johnnyRampHeavyImg, frames: 4, dur: 4, loop: false, w: 152, h: 231 },
  rampKick: { url: johnnyRampKickImg, frames: 4, dur: 5, loop: false, w: 198, h: 231 },
  rampDrop: { url: johnnyRampDropImg, frames: 4, dur: 5, loop: false, w: 194, h: 231 },
  rampCig: { url: johnnyRampCigImg, frames: 4, dur: 5, loop: false, w: 136, h: 231 },
  rampRise: { url: johnnyRampRiseImg, frames: 3, dur: 5, loop: false, w: 118, h: 231 },
  shredKick: { url: johnnyShredKickImg, frames: 4, dur: 5, loop: false, w: 214, h: 263 },
  idle: { url: johnnyIdleImg, frames: 4, dur: 10, loop: true, w: 122, h: 231 },
  walk: { url: johnnyWalkImg, frames: 8, dur: 5, loop: true, w: 124, h: 224 },
  run: { url: johnnyRunImg, frames: 6, dur: 4, loop: true, w: 162, h: 217 },
  dash: { url: johnnyDashImg, frames: 3, dur: 4, loop: false, w: 166, h: 208 },
  jumpStart: { url: johnnyJumpStartImg, frames: 1, dur: 5, loop: false, w: 144, h: 187, scale: 1.217 },
  jumpAir: { url: johnnyJumpAirImg, frames: 3, dur: 7, loop: true, w: 169, h: 211, scale: 1.106 },
  jump: { url: johnnyJumpAirImg, frames: 3, dur: 7, loop: true, w: 169, h: 211, scale: 1.106 },
  jumpLand: { url: johnnyJumpLandImg, frames: 1, dur: 5, loop: false, w: 176, h: 184, scale: 1.237 },
  crouchEnter: { url: johnnyCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 154, h: 180 },
  crouchExit: { url: johnnyCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 154, h: 180 },
  crouchIdle: { url: johnnyCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 158, h: 184 },
  crouch: { url: johnnyCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 158, h: 184 },
  lightAttack: { url: johnnyLightAttackImg, frames: 3, dur: 4, loop: false, w: 166, h: 221 },
  lightAttack2: { url: johnnyLightAttack2Img, frames: 3, dur: 4, loop: false, w: 140, h: 222 },
  lightAttack3: { url: johnnyLightAttack3Img, frames: 4, dur: 4, loop: false, w: 159, h: 226 },
  heavyAttack: { url: johnnyHeavyAttackImg, frames: 4, dur: 4, loop: false, w: 165, h: 221 },
  kick: { url: johnnyKickImg, frames: 3, dur: 4, loop: false, w: 166, h: 225 },
  crouchLight: { url: johnnyCrouchLightImg, frames: 3, dur: 4, loop: false, w: 163, h: 189 },
  crouchHeavy: { url: johnnyCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 168, h: 251 },
  sweep: { url: johnnySweepImg, frames: 4, dur: 4, loop: false, w: 160, h: 221 },
  jumpPunch: { url: johnnyJumpPunchImg, frames: 2, dur: 4, loop: false, w: 123, h: 198 },
  jumpAttack: { url: johnnyJumpAttackImg, frames: 3, dur: 4, loop: false, w: 192, h: 236 },
  jumpKick: { url: johnnyJumpKickImg, frames: 2, dur: 4, loop: false, w: 191, h: 197 },
  risingHeadstock: { url: johnnyRisingHeadstockImg, frames: 2, dur: 5, loop: false, w: 163, h: 245 },
  risingKnee: { url: johnnyRisingKneeImg, frames: 2, dur: 5, loop: false, w: 160, h: 242 },
  block: { url: johnnyBlockImg, frames: 2, dur: 8, loop: true, w: 134, h: 213 },
  // specials, ultimate (Smoko), grab and throw
  riffWave: { url: johnnyRiffWaveImg, frames: 6, dur: 5, loop: false, w: 217, h: 235 },
  cigFlick: { url: johnnyCigFlickImg, frames: 6, dur: 5, loop: false, w: 153, h: 226 },
  whammySlide: { url: johnnyWhammySlideImg, frames: 6, dur: 5, loop: false, w: 199, h: 228 },
  special2: { url: johnnySmokoImg, frames: 8, dur: 6, loop: false, w: 200, h: 271 },
  grab: { url: johnnyGrabImg, frames: 2, dur: 4, loop: false, w: 238, h: 226 },
  throw: { url: johnnyThrowImg, frames: 6, dur: 4, loop: false, w: 167, h: 227 },
  // reactions, tags, taunt, victory, carry and slam
  hitLight: { url: johnnyNewHitLightImg, frames: 2, dur: 6, loop: false, w: 160, h: 230 },
  hurt: { url: johnnyNewHitLightImg, frames: 2, dur: 6, loop: false, w: 160, h: 230 },
  hitHeavy: { url: johnnyNewHitHeavyImg, frames: 3, dur: 6, loop: false, w: 180, h: 233 },
  // the knockdown sheet was cut at about 0.68 of the art scale of his other strips (158 px tall against idle's 231; its first
  // frame's figure is 148 px against idle's ~221). scale brings it back to that size, so he does not shrink as he falls.
  knockdown: { url: johnnyNewKnockdownImg, frames: 4, dur: 7, loop: false, w: 154, h: 158, scale: 1.47 },
  down: { url: johnnyNewDownImg, frames: 2, dur: 24, loop: true, w: 287, h: 147 },
  getUp: { url: johnnyNewGetUpImg, frames: 3, dur: 7, loop: false, w: 257, h: 229 },
  tagIn: { url: johnnyNewTagInImg, frames: 3, dur: 6, loop: false, w: 205, h: 228 },
  tagOut: { url: johnnyNewTagOutImg, frames: 3, dur: 6, loop: false, w: 148, h: 228 },
  tauntB: { url: johnnyNewTauntBImg, frames: 3, dur: 10, loop: true, w: 150, h: 235 },
  taunt: { url: johnnyTauntAImg, frames: 3, dur: 12, loop: true, w: 165, h: 229 },
  victory: { url: johnnyNewVictoryImg, frames: 2, dur: 16, loop: true, w: 192, h: 273, scale: 0.816 },
  slam: { url: johnnyNewSlamImg, frames: 6, dur: 5, loop: false, w: 150, h: 277 },
  carry: { url: johnnyNewCarryImg, frames: 4, dur: 9, loop: true, w: 118, h: 228 }
};

// Jackson: movement, crouch, block and all normal attacks + jump-ins are drawn.
// Specials, grabs, ultimate, hit reactions, KO, get-up and tag-out are drawn too.
// Taunts, victory, tag-in, carry and slam arrived in the Dec 2026 batch.
const JACKSON_DASH = { url: jacksonDashImg, frames: 3, dur: 4, loop: false, w: 186, h: 173 };
const JACKSON_SHEETS = {
  airStrum: { url: jacksonAirStrumImg, frames: 4, dur: 5, loop: false, w: 236, h: 286 },
  fretboardReach: { url: jacksonFretboardReachImg, frames: 4, dur: 5, loop: false, w: 186, h: 255 },
  idle: { url: jacksonIdleImg, frames: 4, dur: 12, loop: true, w: 154, h: 223 },
  walk: { url: jacksonWalkImg, frames: 6, dur: 6, loop: true, w: 160, h: 217 },
  run: { url: jacksonRunImg, frames: 6, dur: 4, loop: true, w: 163, h: 204, scale: 1.102 },
  dash: JACKSON_DASH,
  jumpStart: { url: jacksonJumpStartImg, frames: 1, dur: 5, loop: false, w: 195, h: 196, scale: 1.137 },
  jumpAir: { url: jacksonJumpAirImg, frames: 3, dur: 7, loop: true, w: 154, h: 212 },
  jump: { url: jacksonJumpAirImg, frames: 3, dur: 7, loop: true, w: 154, h: 212 },
  jumpLand: { url: jacksonJumpLandImg, frames: 1, dur: 5, loop: false, w: 165, h: 220 },
  crouchIdle: { url: jacksonCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 161, h: 174 },
  crouch: { url: jacksonCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 161, h: 174 },
  crouchEnter: { url: jacksonCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 164, h: 208 },
  crouchExit: { url: jacksonCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 164, h: 208 },
  block: { url: jacksonBlockImg, frames: 2, dur: 8, loop: true, w: 181, h: 226 },
  down: { url: jacksonB2DownImg, frames: 1, dur: 30, loop: true, w: 242, h: 130 },
  pickShot: { url: jacksonB2PickShotImg, frames: 3, dur: 4, loop: false, w: 176, h: 222 },
  slapbackEcho: { url: jacksonB2SlapbackEchoImg, frames: 4, dur: 6, loop: false, w: 207, h: 228 },
  duckWalk: { url: jacksonB2DuckWalkImg, frames: 4, dur: 5, loop: true, w: 137, h: 185 },
  grab: { url: jacksonB2GrabImg, frames: 2, dur: 4, loop: false, w: 185, h: 213 },
  throw: { url: jacksonB2ThrowImg, frames: 5, dur: 4, loop: false, w: 185, h: 228 },
  special2: { url: jacksonB2Special2Img, frames: 6, dur: 9, loop: false, w: 169, h: 267 },
  hitLight: { url: jacksonB2HitLightImg, frames: 2, dur: 5, loop: false, w: 199, h: 226 },
  hurt: { url: jacksonB2HitLightImg, frames: 2, dur: 5, loop: false, w: 199, h: 226 },
  hitHeavy: { url: jacksonB2HitHeavyImg, frames: 2, dur: 6, loop: false, w: 240, h: 220 },
  knockdown: { url: jacksonB2KnockdownImg, frames: 3, dur: 8, loop: false, w: 291, h: 214 },
  getUp: { url: jacksonB2GetUpImg, frames: 3, dur: 7, loop: false, w: 194, h: 205 },
  tagOut: { url: jacksonB2TagOutImg, frames: 2, dur: 6, loop: false, w: 189, h: 227 },
  lightAttack: { url: jacksonAtkLightAttackImg, frames: 3, dur: 4, loop: false, w: 179, h: 223 },
  lightAttack2: { url: jacksonAtkLightAttack2Img, frames: 3, dur: 4, loop: false, w: 177, h: 221 },
  lightAttack3: { url: jacksonAtkLightAttack3Img, frames: 4, dur: 4, loop: false, w: 185, h: 219 },
  heavyAttack: { url: jacksonAtkHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 186, h: 308 },
  kick: { url: jacksonAtkKickImg, frames: 3, dur: 4, loop: false, w: 186, h: 224 },
  crouchLight: { url: jacksonAtkCrouchLightImg, frames: 3, dur: 4, loop: false, w: 168, h: 174 },
  crouchHeavy: { url: jacksonAtkCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 168, h: 174 },
  sweep: { url: jacksonAtkSweepImg, frames: 4, dur: 5, loop: false, w: 194, h: 232 },
  jumpPunch: { url: jacksonAtkJumpPunchImg, frames: 2, dur: 5, loop: false, w: 173, h: 206 },
  jumpAttack: { url: jacksonAtkJumpAttackImg, frames: 3, dur: 5, loop: false, w: 228, h: 227 },
  jumpKick: { url: jacksonAtkJumpKickImg, frames: 2, dur: 5, loop: false, w: 202, h: 193 },
  upstroke: { url: jacksonAtkUpstrokeImg, frames: 2, dur: 5, loop: false, w: 179, h: 251 },
  taunt: { url: b3JacksonTauntImg, frames: 3, dur: 10, loop: true, w: 151, h: 224 },
  tauntB: { url: b3JacksonTauntBImg, frames: 3, dur: 8, loop: true, w: 140, h: 217 },
  victory: { url: b3JacksonVictoryImg, frames: 2, dur: 16, loop: true, w: 160, h: 221 },
  tagIn: { url: b3JacksonTagInImg, frames: 3, dur: 6, loop: false, w: 182, h: 212, scale: 1.18 },
  slam: { url: b3JacksonSlamImg, frames: 6, dur: 5, loop: false, w: 160, h: 237 },
  carry: { url: b3JacksonCarryImg, frames: 4, dur: 8, loop: true, w: 166, h: 226 },
  scissorKick: { url: jacksonAtkScissorKickImg, frames: 2, dur: 5, loop: false, w: 202, h: 222 },
  // Echo Pedal ultimate: the windup with the suitcase, the pedalboard, and the ghost run / hop / kick
  echoWindup: { url: jacksonEchoWindupImg, frames: 4, dur: 10, loop: false, w: 219, h: 263 },
  echoRun: { url: jacksonEchoRunImg, frames: 6, dur: 4, loop: true, w: 158, h: 223 },
  echoHop: { url: jacksonEchoHopImg, frames: 3, dur: 6, loop: false, w: 184, h: 282 },
  echoKick: { url: jacksonEchoKickImg, frames: 3, dur: 4, loop: false, w: 239, h: 255 },
  echoPedal: { url: jacksonEchoPedalImg, frames: 2, dur: 4, loop: false, w: 64, h: 36 },
};

// Amber (LMNOP, the Strategist): sewing needles, trophies she makes, a measuring tape
const AMBER_SHEETS = {
  idle: { url: amberIdleImg, frames: 4, dur: 11, loop: true, w: 140, h: 228 },
  walk: { url: amberWalkImg, frames: 6, dur: 5, loop: true, w: 140, h: 225 },
  run: { url: amberWalkImg, frames: 6, dur: 4, loop: true, w: 140, h: 225 },
  dash: { url: amberDashImg, frames: 3, dur: 4, loop: false, w: 207, h: 192 },
  jumpStart: { url: amberJumpStartImg, frames: 1, dur: 5, loop: false, w: 123, h: 198, scale: 1.15 },
  jumpAir: { url: amberJumpAirImg, frames: 3, dur: 7, loop: true, w: 136, h: 230 },
  jump: { url: amberJumpAirImg, frames: 3, dur: 7, loop: true, w: 136, h: 230 },
  jumpLand: { url: amberJumpLandImg, frames: 1, dur: 5, loop: false, w: 135, h: 173, scale: 1.314 },
  crouchEnter: { url: amberCrouchImg, frames: 3, dur: 2, loop: false, w: 124, h: 191 },
  crouchIdle: { url: amberCrouchImg, frames: 3, dur: 12, loop: true, w: 124, h: 191 },
  crouch: { url: amberCrouchImg, frames: 3, dur: 12, loop: true, w: 124, h: 191 },
  block: { url: amberBlockImg, frames: 2, dur: 8, loop: true, w: 140, h: 191, scale: 1.194 },
  // attacks, specials (Needle Toss, Trophy Wife, Hemmed In), ultimate (Best in Show), grab and throw
  lightAttack: { url: amberLightAttackImg, frames: 3, dur: 4, loop: false, w: 175, h: 228 },
  lightAttack2: { url: amberLightAttack2Img, frames: 3, dur: 4, loop: false, w: 148, h: 228 },
  lightAttack3: { url: amberLightAttack3Img, frames: 4, dur: 4, loop: false, w: 184, h: 228 },
  heavyAttack: { url: amberHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 205, h: 263 },
  kick: { url: amberKickImg, frames: 3, dur: 4, loop: false, w: 193, h: 221 },
  crouchLight: { url: amberCrouchLightImg, frames: 3, dur: 4, loop: false, w: 148, h: 151 },
  crouchHeavy: { url: amberCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 186, h: 188 },
  sweep: { url: amberSweepImg, frames: 4, dur: 4, loop: false, w: 256, h: 159 },
  jumpPunch: { url: amberJumpPunchImg, frames: 2, dur: 4, loop: false, w: 127, h: 184 },
  jumpAttack: { url: amberJumpAttackImg, frames: 3, dur: 4, loop: false, w: 144, h: 219 },
  pinDrop: { url: amberPinDropImg, frames: 4, dur: 5, loop: false, w: 228, h: 339, scale: 0.88 },
  jumpKick: { url: amberJumpKickImg, frames: 2, dur: 4, loop: false, w: 163, h: 166 },
  thimbleUppercut: { url: amberThimbleUppercutImg, frames: 2, dur: 5, loop: false, w: 135, h: 257 },
  risingKnee: { url: amberRisingKneeImg, frames: 2, dur: 5, loop: false, w: 125, h: 221 },
  trophyWife: { url: amberTrophyWifeImg, frames: 6, dur: 5, loop: false, w: 191, h: 262 },
  needleToss: { url: amberNeedleTossImg, frames: 6, dur: 4, loop: false, w: 181, h: 211 },
  hemmedIn: { url: amberHemmedInImg, frames: 6, dur: 5, loop: false, w: 162, h: 223 },
  special2: { url: amberSpecial2Img, frames: 8, dur: 6, loop: false, w: 181, h: 300 },
  grab: { url: amberGrabImg, frames: 2, dur: 4, loop: false, w: 195, h: 197, scale: 1.165 },
  throw: { url: amberThrowImg, frames: 6, dur: 4, loop: false, w: 378, h: 278 },
  slam: { url: amberSlamImg, frames: 6, dur: 5, loop: false, w: 147, h: 257 },
  carry: { url: amberCarryImg, frames: 4, dur: 9, loop: true, w: 119, h: 234 },
  // reactions, tags, taunts (A: the mom look, B: wink and #1 patch) and victory
  hitLight: { url: amberHitLightImg, frames: 2, dur: 6, loop: false, w: 183, h: 229 },
  hurt: { url: amberHitLightImg, frames: 2, dur: 6, loop: false, w: 183, h: 229 },
  hitHeavy: { url: amberHitHeavyImg, frames: 3, dur: 6, loop: false, w: 208, h: 235 },
  knockdown: { url: amberKnockdownImg, frames: 4, dur: 7, loop: false, w: 211, h: 192 },
  // the lying strip is 90 px tall; sizing clamps strips under 128 px to 1, so without this it draws 1.4x bigger per pixel than her standing art
  down: { url: amberDownImg, frames: 2, dur: 24, loop: true, w: 258, h: 90, scale: 90 / 128 },
  getUp: { url: amberGetUpImg, frames: 3, dur: 7, loop: false, w: 283, h: 229 },
  tagIn: { url: amberTagInImg, frames: 3, dur: 6, loop: false, w: 191, h: 205, scale: 1.162 },
  tagOut: { url: amberTagOutImg, frames: 3, dur: 6, loop: false, w: 148, h: 224 },
  taunt: { url: amberTauntAImg, frames: 3, dur: 12, loop: true, w: 124, h: 219 },
  tauntB: { url: amberTauntBImg, frames: 3, dur: 10, loop: true, w: 116, h: 238 },
  victory: { url: amberVictoryImg, frames: 2, dur: 16, loop: true, w: 138, h: 276, scale: 0.828 }
};

// Stan Lee (Lone Wolf, the Rolling Ruin): drummer, sumo-style tank. Full set.
const STAN_SHEETS = {
  stickJump: { url: stanStickJumpImg, frames: 4, dur: 5, loop: false, w: 267, h: 266 },
  drumDive: { url: stanDrumDiveImg, frames: 4, dur: 5, loop: false, w: 419, h: 244 },
  airSwing: { url: stanAirSwingImg, frames: 4, dur: 5, loop: false, w: 198, h: 269 },
  idle: { url: stanIdleImg, frames: 6, dur: 10, loop: true, w: 144, h: 226 },
  walk: { url: stanWalkImg, frames: 6, dur: 6, loop: true, w: 142, h: 225 },
  run: { url: stanRunImg, frames: 6, dur: 5, loop: true, w: 136, h: 214 },
  dash: { url: stanDashImg, frames: 4, dur: 4, loop: false, w: 198, h: 209 },
  jumpStart: { url: stanJumpStartImg, frames: 1, dur: 5, loop: false, w: 155, h: 198, scale: 1.144 },
  jumpAir: { url: stanJumpAirImg, frames: 3, dur: 7, loop: true, w: 174, h: 217 },
  jump: { url: stanJumpAirImg, frames: 3, dur: 7, loop: true, w: 174, h: 217 },
  jumpLand: { url: stanJumpLandImg, frames: 1, dur: 5, loop: false, w: 171, h: 176, scale: 1.291 },
  crouch: { url: stanCrouchImg, frames: 3, dur: 12, loop: true, w: 206, h: 199 },
  crouchIdle: { url: stanCrouchImg, frames: 3, dur: 12, loop: true, w: 206, h: 199 },
  crouchEnter: { url: stanCrouchImg, frames: 3, dur: 2, loop: false, w: 206, h: 199 },
  block: { url: stanBlockImg, frames: 3, dur: 8, loop: true, w: 166, h: 208, scale: 1.094 },
  lightAttack: { url: stanLightAttackImg, frames: 3, dur: 4, loop: false, w: 219, h: 210 },
  lightAttack2: { url: stanLightAttack2Img, frames: 3, dur: 4, loop: false, w: 210, h: 210 },
  lightAttack3: { url: stanLightAttack3Img, frames: 4, dur: 4, loop: false, w: 164, h: 231 },
  heavyAttack: { url: stanHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 195, h: 209 },
  kick: { url: stanKickImg, frames: 4, dur: 4, loop: false, w: 193, h: 217 },
  crouchLight: { url: stanCrouchLightImg, frames: 3, dur: 4, loop: false, w: 254, h: 199 },
  crouchHeavy: { url: stanCrouchHeavyImg, frames: 4, dur: 4, loop: false, w: 169, h: 251 },
  sweep: { url: stanSweepImg, frames: 4, dur: 4, loop: false, w: 259, h: 178 },
  jumpPunch: { url: stanJumpPunchImg, frames: 3, dur: 5, loop: false, w: 247, h: 284 },
  jumpAttack: { url: stanJumpAttackImg, frames: 3, dur: 5, loop: false, w: 326, h: 231 },
  jumpKick: { url: stanJumpKickImg, frames: 3, dur: 5, loop: false, w: 290, h: 251 },
  blastBeat: { url: stanBlastBeatImg, frames: 6, dur: 3, loop: false, w: 143, h: 226 },
  rollingRuin: { url: stanRollingRuinImg, frames: 9, dur: 4, loop: false, w: 181, h: 238 },
  // Rolling Ruin split into its parts: the crouch windup (0-2), the tucked ball that bounces (3-6), and the stand-up (7-8)
  rollingRuinWindup: { url: stanRollingRuinWindupImg, frames: 3, dur: 6, loop: false, w: 181, h: 238 },
  rollingRuinBall: { url: stanRollingRuinBallImg, frames: 4, dur: 2, loop: true, w: 181, h: 238 },
  rollingRuinUp: { url: stanRollingRuinUpImg, frames: 2, dur: 7, loop: false, w: 181, h: 238 },
  floorTom: { url: stanFloorTomImg, frames: 5, dur: 5, loop: false, w: 268, h: 276 },
  special2: { url: stanSpecial2Img, frames: 8, dur: 6, loop: false, w: 188, h: 246 },
  grab: { url: stanGrabImg, frames: 3, dur: 4, loop: false, w: 174, h: 208, scale: 1.099 },
  carry: { url: stanCarryImg, frames: 4, dur: 8, loop: true, w: 144, h: 210, scale: 1.099 },
  throw: { url: stanThrowImg, frames: 4, dur: 4, loop: false, w: 172, h: 222 },
  slam: { url: stanSlamImg, frames: 4, dur: 5, loop: false, w: 160, h: 263 },
  // hit reactions, KO, get-up, tag, taunts and victory
  hitLight: { url: stanRHitLightImg, frames: 2, dur: 6, loop: false, w: 203, h: 219 },
  hurt: { url: stanRHitLightImg, frames: 2, dur: 6, loop: false, w: 203, h: 219 },
  hitHeavy: { url: stanRHitHeavyImg, frames: 3, dur: 7, loop: false, w: 241, h: 243 },
  knockdown: { url: stanRKnockdownImg, frames: 4, dur: 8, loop: false, w: 262, h: 229 },
  down: { url: stanRDownImg, frames: 2, dur: 30, loop: true, w: 233, h: 76, scale: 0.7 },
  getUp: { url: stanRGetUpImg, frames: 4, dur: 7, loop: false, w: 250, h: 239 },
  tagIn: { url: stanRTagInImg, frames: 3, dur: 6, loop: false, w: 148, h: 227 },
  tagOut: { url: stanRTagOutImg, frames: 4, dur: 6, loop: false, w: 177, h: 227 },
  taunt: { url: stanRTauntImg, frames: 4, dur: 10, loop: true, w: 169, h: 222 },
  tauntB: { url: stanRTauntBImg, frames: 4, dur: 7, loop: true, w: 144, h: 220, scale: 1.096 },
  victory: { url: stanRVictoryImg, frames: 4, dur: 12, loop: true, w: 157, h: 245 }
};

// Bird (Joint Pain, the Unhinged Frontman): metal-loving brawler with a corded mic. Full set.
const BIRD_SHEETS = {
  cableDrop: { url: birdCableDropImg, frames: 4, dur: 5, loop: false, w: 249, h: 272 },
  crowdSurf: { url: birdCrowdSurfImg, frames: 4, dur: 5, loop: false, w: 285, h: 258 },
  idle: { url: birdIdleImg, frames: 6, dur: 10, loop: true, w: 126, h: 215 },
  walk: { url: birdWalkImg, frames: 8, dur: 6, loop: true, w: 131, h: 236, scale: 0.909 },
  run: { url: birdRunImg, frames: 6, dur: 5, loop: true, w: 183, h: 195, scale: 1.099 },
  dash: { url: birdDashImg, frames: 4, dur: 4, loop: false, w: 202, h: 192 },
  jumpStart: { url: birdJumpStartImg, frames: 1, dur: 5, loop: false, w: 151, h: 203 },
  jumpAir: { url: birdJumpAirImg, frames: 3, dur: 7, loop: true, w: 159, h: 248, scale: 0.925 },
  jumpLand: { url: birdJumpLandImg, frames: 1, dur: 5, loop: false, w: 150, h: 181, scale: 1.186 },
  crouch: { url: birdCrouchImg, frames: 3, dur: 12, loop: true, w: 167, h: 226 },
  block: { url: birdBlockImg, frames: 3, dur: 8, loop: true, w: 147, h: 227 },
  lightAttack: { url: birdLightAttackImg, frames: 3, dur: 4, loop: false, w: 194, h: 227 },
  lightAttack3: { url: birdLightAttack3Img, frames: 4, dur: 4, loop: false, w: 189, h: 267 },
  heavyAttack: { url: birdHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 195, h: 229 },
  jump: { url: birdJumpAirImg, frames: 3, dur: 7, loop: true, w: 159, h: 248, scale: 0.925 },
  crouchIdle: { url: birdCrouchImg, frames: 3, dur: 12, loop: true, w: 167, h: 226 },
  crouchEnter: { url: birdCrouchImg, frames: 3, dur: 2, loop: false, w: 167, h: 226 },
  lightAttack2: { url: birdLightAttack2Img, frames: 3, dur: 5, loop: false, w: 218, h: 227 },
  victory: { url: birdVictoryImg, frames: 4, dur: 12, loop: true, w: 150, h: 256, scale: 0.897 },
  tauntB: { url: birdTauntBImg, frames: 4, dur: 9, loop: true, w: 143, h: 257, scale: 0.881 },
  taunt: { url: birdTauntImg, frames: 4, dur: 10, loop: true, w: 148, h: 258, scale: 0.861 },
  tagOut: { url: birdTagOutImg, frames: 3, dur: 7, loop: false, w: 160, h: 237, scale: 0.901 },
  tagIn: { url: birdTagInImg, frames: 4, dur: 6, loop: false, w: 203, h: 244, scale: 0.92 },
  getUp: { url: birdGetUpImg, frames: 4, dur: 7, loop: false, w: 260, h: 264 },
  down: { url: birdDownImg, frames: 2, dur: 30, loop: true, w: 254, h: 98, scale: 0.82 },
  knockdown: { url: birdKnockdownImg, frames: 4, dur: 8, loop: false, w: 273, h: 228 },
  hitHeavy: { url: birdHitHeavyImg, frames: 3, dur: 7, loop: false, w: 223, h: 254, scale: 0.868 },
  hitLight: { url: birdHitLightImg, frames: 2, dur: 6, loop: false, w: 209, h: 238, scale: 0.923 },
  slam: { url: birdSlamImg, frames: 4, dur: 5, loop: false, w: 246, h: 258 },
  throw: { url: birdThrowImg, frames: 4, dur: 4, loop: false, w: 192, h: 228 },
  carry: { url: birdCarryImg, frames: 4, dur: 8, loop: true, w: 141, h: 242, scale: 0.911 },
  grab: { url: birdGrabImg, frames: 3, dur: 4, loop: false, w: 236, h: 227 },
  special2: { url: birdSpecial2Img, frames: 8, dur: 6, loop: false, w: 277, h: 264 },
  stageDive: { url: birdStageDiveImg, frames: 5, dur: 5, loop: false, w: 320, h: 231 },
  cordSnag: { url: birdCordSnagImg, frames: 6, dur: 4, loop: false, w: 357, h: 227 },
  micWhip: { url: birdMicWhipImg, frames: 6, dur: 4, loop: false, w: 218, h: 298 },
  sweep: { url: birdSweepImg, frames: 4, dur: 4, loop: false, w: 333, h: 226 },
  hurt: { url: birdHitLightImg, frames: 2, dur: 6, loop: false, w: 209, h: 238, scale: 0.923 },
  // Open Mic (Bird's Q ultimate, openMic.js): frame timings match the cinematic's phase lengths
  openMicRun: { url: birdOpenMicRunImg, frames: 6, dur: 4, loop: true, w: 180, h: 215 },
  openMicCordWrap: { url: birdOpenMicCordWrapImg, frames: 4, dur: 4, loop: false, w: 122, h: 215 },
  openMicCordLift: { url: birdOpenMicCordLiftImg, frames: 4, dur: 9, loop: false, w: 142, h: 215 },
  openMicPunch: { url: birdOpenMicPunchImg, frames: 3, dur: 3, loop: false, w: 192, h: 215 },
  openMicKick: { url: birdOpenMicKickImg, frames: 3, dur: 3, loop: false, w: 192, h: 215 },
  openMicUppercut: { url: birdOpenMicUppercutImg, frames: 3, dur: 3, loop: false, w: 119, h: 215 },
  openMicKnee: { url: birdOpenMicKneeImg, frames: 3, dur: 3, loop: false, w: 145, h: 215 },
  openMicCordCutJump: { url: birdOpenMicCordCutJumpImg, frames: 4, dur: 5, loop: false, w: 125, h: 215 },
  openMicElbowDive: { url: birdOpenMicElbowDiveImg, frames: 1, dur: 5, loop: false, w: 256, h: 215 },
  openMicElbowDrop: { url: birdOpenMicElbowDropImg, frames: 3, dur: 4, loop: false, w: 192, h: 215 },
  kick: { url: birdKickImg, frames: 4, dur: 4, loop: false, w: 210, h: 239 },
  crouchLight: { url: birdCrouchLightImg, frames: 3, dur: 4, loop: false, w: 234, h: 227 },
  crouchHeavy: { url: birdCrouchHeavyImg, frames: 4, dur: 5, loop: false, w: 161, h: 303 },
  jumpPunch: { url: birdJumpPunchImg, frames: 3, dur: 5, loop: false, w: 185, h: 228 },
  jumpKick: { url: birdJumpKickImg, frames: 3, dur: 5, loop: false, w: 214, h: 228 },
  jumpAttack: { url: birdJumpAttackImg, frames: 3, dur: 5, loop: false, w: 166, h: 249 }
};

const SPRITE_SHEETS = { Zach: { victory: { url: spritesZachVictoryImg, frames: 2, dur: 16, loop: true, w: 186, h: 128 }, getUp: { url: spritesZachGetUpImg, frames: 3, dur: 7, loop: false, w: 186, h: 128 }, taunt: { url: spritesZachTauntImg, frames: 2, dur: 10, loop: true, w: 186, h: 128 }, tagOut: { url: spritesZachTagOutImg, frames: 3, dur: 6, loop: false, w: 186, h: 128 }, groundSlam: { url: spritesZachGroundSlamImg, frames: 6, dur: 5, loop: false, w: 186, h: 128 }, special: { url: spritesZachSpecialImg, frames: 6, dur: 5, loop: false, w: 186, h: 128 }, down: { url: spritesZachDownImg, frames: 1, dur: 30, loop: true, w: 186, h: 128, scale: 0.8 }, walk: { url: spritesZachWalkImg, frames: 8, dur: 6, loop: true, w: 186, h: 128 }, run: { url: spritesZachRunImg, frames: 4, dur: 5, loop: true, w: 186, h: 128 }, dash: { url: spritesZachDashImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, crouch: { url: spritesZachCrouchImg, frames: 2, dur: 12, loop: true, w: 186, h: 128 }, crouchIdle: { url: spritesZachCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 186, h: 128 }, slam: { url: spritesZachSlamImg, frames: 4, dur: 5, loop: false, w: 186, h: 128 }, special2: { url: spritesZachSpecial2Img, frames: 6, dur: 5, loop: false, w: 186, h: 128 }, knockdown: { url: spritesZachKnockdownImg, frames: 6, dur: 6, loop: false, w: 186, h: 128 }, tauntB: { url: spritesZachTauntBImg, frames: 3, dur: 10, loop: true, w: 186, h: 128 }, hurt: { url: spritesZachHurtImg, frames: 2, dur: 8, loop: false, w: 186, h: 128 }, hitLight: { url: spritesZachHitLightImg, frames: 2, dur: 6, loop: false, w: 186, h: 128 }, hitHeavy: { url: spritesZachHitHeavyImg, frames: 2, dur: 8, loop: false, w: 186, h: 128 }, block: { url: spritesZachBlockImg, frames: 2, dur: 8, loop: true, w: 186, h: 128, scale: 0.87 }, tagIn: { url: spritesZachTagInImg, frames: 3, dur: 6, loop: false, w: 186, h: 128 }, sweep: { url: spritesZachSweepImg, frames: 3, dur: 5, loop: false, w: 186, h: 128 }, crouchEnter: { url: spritesZachCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, crouchExit: { url: spritesZachCrouchExitImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, backKick: { url: spritesZachBackKickImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, carry: { url: spritesZachCarryImg, frames: 2, dur: 8, loop: true, w: 186, h: 128 }, slamBearHug: { url: spritesZachSlamBearHugImg, frames: 4, dur: 5, loop: false, w: 186, h: 128 }, slamBackdrop: { url: spritesZachSlamBackdropImg, frames: 4, dur: 5, loop: false, w: 186, h: 128 }, hairWhip: { url: spritesZachHairWhipImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, bicycleKick: { url: spritesZachBicycleKickImg, frames: 4, dur: 5, loop: false, w: 186, h: 128, scale: 128 / 170 }, stageDive: { url: spritesZachStageDiveImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, grab: { url: spritesZachGrabImg, frames: 2, dur: 4, loop: false, w: 186, h: 128 }, throw: { url: spritesZachThrowImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, jumpStart: { url: spritesZachJumpStartImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, jumpLand: { url: spritesZachJumpLandImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, dingDing: { url: spritesZachDingDingImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, dingDingTaunt: { url: spritesZachDingDingImg, frames: 3, dur: 4, loop: true, w: 186, h: 128 }, jumpKick: { url: spritesZachJumpKickImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, risingKnee: { url: spritesZachRisingKneeImg, frames: 2, dur: 4, loop: false, w: 186, h: 128 }, egoUppercut: { url: spritesZachEgoUppercutImg, frames: 3, dur: 5, loop: false, w: 186, h: 128 }, crescentKick: { url: spritesZachCrescentKickImg, frames: 2, dur: 4, loop: false, w: 186, h: 128 }, jumpAir: { url: spritesZachJumpAirImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, jumpPunch: { url: spritesZachJumpPunchImg, frames: 2, dur: 4, loop: false, w: 186, h: 128 }, jumpAttack: { url: spritesZachJumpAttackImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, crouchLight: { url: spritesZachCrouchLightImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, crouchHeavy: { url: spritesZachCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, heavyAttack: { url: spritesZachHeavyAttackImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, kick: { url: spritesZachKickImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, idle: { url: spritesZachIdleImg, frames: 4, dur: 12, loop: true, w: 186, h: 128 }, lightAttack: { url: spritesZachLightAttackImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, lightAttack2: { url: spritesZachLightAttack2Img, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, lightAttack3: { url: spritesZachLightAttack3Img, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, axeKick: { url: spritesZachAxeKickImg, frames: 3, dur: 4, loop: false, w: 80, h: 128 }, backstrumHop: { url: spritesZachBackstrumHopImg, frames: 4, dur: 5, loop: false, w: 76, h: 128 } }, Hew: { idle: { url: spritesHewIdleImg, frames: 4, dur: 12, loop: true, w: 65, h: 148 }, walk: { url: spritesHewWalkImg, frames: 8, dur: 6, loop: true, w: 59, h: 130 }, run: { url: spritesHewRunImg, frames: 4, dur: 5, loop: true, w: 228, h: 148 }, dash: { url: spritesHewDashImg, frames: 3, dur: 4, loop: false, w: 88, h: 148 }, jumpStart: { url: spritesHewJumpStartImg, frames: 1, dur: 5, loop: false, w: 228, h: 148, scale: 1 }, jumpAir: { url: spritesHewJumpAirImg, frames: 2, dur: 8, loop: true, w: 228, h: 148, scale: 1 }, jump: { url: spritesHewJumpImg, frames: 2, dur: 8, loop: true, w: 228, h: 148, scale: 1 }, jumpLand: { url: spritesHewJumpLandImg, frames: 1, dur: 5, loop: false, w: 228, h: 148, scale: 1 }, jumpKick: { url: spritesHewJumpKickImg, frames: 2, dur: 5, loop: false, w: 228, h: 148, scale: 1 }, jumpAttack: { url: spritesHewJumpAttackImg, frames: 2, dur: 5, loop: false, w: 228, h: 148 }, crouch: { url: spritesHewCrouchImg, frames: 2, dur: 12, loop: true, w: 228, h: 148 }, crouchIdle: { url: spritesHewCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 228, h: 148 }, crouchEnter: { url: spritesHewCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 228, h: 148 }, crouchExit: { url: spritesHewCrouchExitImg, frames: 1, dur: 4, loop: false, w: 228, h: 148 }, lightAttack: { url: spritesHewLightAttackImg, frames: 4, dur: 4, loop: false, w: 228, h: 148 }, jabCombo: { url: spritesHewJabComboImg, frames: 6, dur: 3, loop: false, w: 165, h: 200 }, lightAttack2: { url: spritesHewLightAttack2Img, frames: 3, dur: 4, loop: false, w: 78, h: 148 }, lightAttack3: { url: spritesHewLightAttack3Img, frames: 3, dur: 4, loop: false, w: 88, h: 148 }, heavyAttack: { url: spritesHewHeavyAttackImg, frames: 8, dur: 3, loop: false, w: 228, h: 148 }, kick: { url: spritesHewKickFixedImg, frames: 4, dur: 3, loop: false, w: 228, h: 148 }, sweep: { url: spritesHewSweepFixedImg, frames: 6, dur: 3, loop: false, w: 228, h: 148 }, block: { url: spritesHewBlockImg, frames: 2, dur: 8, loop: true, w: 228, h: 148 }, hurt: { url: spritesHewHurtImg, frames: 2, dur: 6, loop: false, w: 228, h: 148 }, hitLight: { url: spritesHewHitLightImg, frames: 2, dur: 6, loop: false, w: 228, h: 148 }, hitHeavy: { url: spritesHewHitHeavyImg, frames: 2, dur: 8, loop: false, w: 228, h: 148 }, knockdown: { url: spritesHewKnockdownImg, frames: 6, dur: 6, loop: false, w: 101, h: 130 }, down: { url: spritesHewDownImg, frames: 1, dur: 30, loop: true, w: 116, h: 130, scale: 0.55 }, getUp: { url: spritesHewGetUpImg, frames: 3, dur: 7, loop: false, w: 228, h: 148, frameScale: [1, 1, 0.8] }, tagIn: { url: spritesHewTagInImg, frames: 3, dur: 6, loop: false, w: 228, h: 148 }, tagOut: { url: spritesHewTagOutImg, frames: 3, dur: 6, loop: false, w: 228, h: 148 }, taunt: { url: spritesHewTauntImg, frames: 2, dur: 10, loop: true, w: 228, h: 148 }, tauntB: { url: spritesHewTauntBImg, frames: 3, dur: 10, loop: true, w: 228, h: 148 }, victory: { url: spritesHewVictoryImg, frames: 2, dur: 16, loop: true, w: 69, h: 148 }, special: { url: spritesHewSpecialImg, frames: 6, dur: 5, loop: false, w: 228, h: 148 }, special2: { url: spritesHewSpecial2Img, frames: 6, dur: 5, loop: false, w: 228, h: 148 }, grab: { url: spritesHewGrabImg, frames: 2, dur: 4, loop: false, w: 228, h: 148 }, crouchLight: { url: spritesHewCrouchLightFixedImg, frames: 2, dur: 4, loop: false, w: 228, h: 148 }, crouchHeavy: { url: spritesHewCrouchHeavyImg, frames: 2, dur: 5, loop: false, w: 228, h: 148 }, jumpPunch: { url: spritesHewJumpPunchImg, frames: 2, dur: 5, loop: false, w: 228, h: 148 }, groundSlam: { url: spritesHewGroundSlamImg, frames: 6, dur: 5, loop: false, w: 228, h: 148 }, bassToss: { url: spritesHewBassTossImg, frames: 1, dur: 8, loop: false, w: 146, h: 195, scale: 1.087 }, tossEmpty: { url: hewTossEmptyImg, frames: 1, dur: 30, loop: true, w: 143, h: 195 }, bassSpin: { url: spritesHewBassSpinImg, frames: 4, dur: 5, loop: false, w: 228, h: 148 }, throw: { url: spritesHewThrowImg, frames: 6, dur: 4, loop: false, w: 228, h: 148 }, supermanPunch: { url: spritesHewSupermanPunchImg, frames: 4, dur: 3, loop: false, w: 228, h: 148 }, risingKnee: { url: spritesHewRisingKneeImg, frames: 1, dur: 999, loop: false, w: 228, h: 148, scale: 1 }, uppercut: { url: spritesHewUppercutImg, frames: 2, dur: 5, loop: false, w: 228, h: 148 }, karateKick: { url: spritesHewKarateKickImg, frames: 2, dur: 5, loop: false, w: 228, h: 148 }, slam: { url: b3HewSlamImg, frames: 6, dur: 5, loop: false, w: 84, h: 148 }, carry: { url: b3HewCarryImg, frames: 4, dur: 9, loop: true, w: 58, h: 148 }, bassDrop: { url: spritesHewBassDropImg, frames: 4, dur: 5, loop: false, w: 270, h: 269, scale: 0.93 }, feedbackHop: { url: spritesHewFeedbackHopImg, frames: 4, dur: 5, loop: false, w: 285, h: 240, scale: 0.93 }, hewRush: { url: spritesHewRushImg, frames: 4, dur: 5, loop: true, w: 251, h: 210 }, hewDrill: { url: spritesHewDrillImg, frames: 4, dur: 4, loop: false, w: 186, h: 197 }, hewMerchTee: { url: spritesHewMerchTeeImg, frames: 3, dur: 5, loop: true, w: 74, h: 63 }, hewBike: { url: spritesHewBikeImg, frames: 1, dur: 999, loop: false, w: 340, h: 210 } }, Donny: { idle: { url: spritesDonnyIdleImg, frames: 6, dur: 9, loop: true, w: 176, h: 128 }, walk: { url: spritesDonnyWalkImg, frames: 8, dur: 5, loop: true, w: 76, h: 130 }, run: { url: spritesDonnyRunImg, frames: 6, dur: 5, loop: true, w: 176, h: 128 }, dash: { url: spritesDonnyDashImg, frames: 3, dur: 5, loop: false, w: 176, h: 128 }, jumpStart: { url: spritesDonnyJumpStartImg, frames: 2, dur: 5, loop: false, w: 176, h: 128 }, jumpAir: { url: spritesDonnyJumpAirImg, frames: 2, dur: 8, loop: true, w: 176, h: 128 }, jump: { url: spritesDonnyJumpImg, frames: 2, dur: 8, loop: true, w: 176, h: 128 }, jumpLand: { url: spritesDonnyJumpLandImg, frames: 2, dur: 5, loop: false, w: 176, h: 128 }, jumpKick: { url: spritesDonnyJumpKickImg, frames: 2, dur: 8, loop: false, w: 176, h: 128 }, jumpAttack: { url: spritesDonnyJumpAttackImg, frames: 3, dur: 5, loop: false, w: 176, h: 128 }, crouch: { url: spritesDonnyCrouchImg, frames: 2, dur: 10, loop: true, w: 176, h: 128 }, crouchIdle: { url: spritesDonnyCrouchIdleImg, frames: 2, dur: 10, loop: true, w: 176, h: 128 }, crouchEnter: { url: spritesDonnyCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 176, h: 128 }, crouchExit: { url: spritesDonnyCrouchExitImg, frames: 2, dur: 4, loop: false, w: 176, h: 128 }, lightAttack: { url: spritesDonnyLightAttackImg, frames: 3, dur: 4, loop: false, w: 176, h: 128 }, lightAttack2: { url: spritesDonnyLightAttack2Img, frames: 2, dur: 4, loop: false, w: 176, h: 128 }, lightAttack3: { url: spritesDonnyLightAttack3Img, frames: 3, dur: 4, loop: false, w: 176, h: 128 }, heavyAttack: { url: spritesDonnyHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 115, h: 130 }, kick: { url: spritesDonnyKickImg, frames: 2, dur: 5, loop: false, w: 176, h: 128 }, sweep: { url: spritesDonnySweepImg, frames: 4, dur: 5, loop: false, w: 176, h: 128, frameScale: [0.78, 0.78, 0.78, 0.78] }, special1: { url: spritesDonnySpecial1Img, frames: 3, dur: 5, loop: false, w: 176, h: 128 }, special2: { url: spritesDonnySpecial2Img, frames: 6, dur: 6, loop: false, w: 114, h: 130 }, encoreDash: { url: spritesDonnyEncoreDashImg, frames: 3, dur: 5, loop: false, w: 176, h: 128 }, block: { url: spritesDonnyBlockImg, frames: 3, dur: 8, loop: true, w: 176, h: 128, scale: 1.195 }, hurt: { url: spritesDonnyHurtImg, frames: 2, dur: 6, loop: false, w: 176, h: 128 }, hitLight: { url: spritesDonnyHitLightImg, frames: 2, dur: 6, loop: false, w: 176, h: 128 }, hitHeavy: { url: spritesDonnyHitHeavyImg, frames: 3, dur: 8, loop: false, w: 176, h: 128 }, knockdown: { url: spritesDonnyKnockdownImg, frames: 3, dur: 9, loop: false, w: 176, h: 128 }, down: { url: spritesDonnyDownImg, frames: 2, dur: 10, loop: true, w: 176, h: 128 }, getUp: { url: spritesDonnyGetUpImg, frames: 5, dur: 7, loop: false, w: 176, h: 128 }, tagIn: { url: spritesDonnyTagInImg, frames: 3, dur: 6, loop: false, w: 176, h: 128, scale: 1.095 }, tagOut: { url: spritesDonnyTagOutImg, frames: 3, dur: 6, loop: false, w: 176, h: 128 }, taunt: { url: spritesDonnyTauntImg, frames: 3, dur: 10, loop: true, w: 176, h: 128 }, tauntB: { url: spritesDonnyTauntBImg, frames: 2, dur: 10, loop: true, w: 176, h: 128 }, victory: { url: spritesDonnyVictoryImg, frames: 4, dur: 14, loop: true, w: 176, h: 128 }, crouchLight: { url: spritesDonnyCrouchLightImg, frames: 4, dur: 4, loop: false, w: 176, h: 128 }, crouchHeavy: { url: spritesDonnyCrouchHeavyImg, frames: 4, dur: 5, loop: false, w: 176, h: 128 }, scream: { url: spritesDonnyScreamImg, frames: 6, dur: 5, loop: false, w: 176, h: 128 }, wave: { url: spritesDonnyWaveImg, frames: 5, dur: 4, loop: false, w: 176, h: 128 }, spinKick: { url: spritesDonnySpinKickImg, frames: 8, dur: 5, loop: false, w: 176, h: 128 }, grab: { url: spritesDonnyGrabImg, frames: 2, dur: 4, loop: false, w: 176, h: 128 }, throw: { url: spritesDonnyThrowImg, frames: 4, dur: 4, loop: false, w: 176, h: 128 }, hatThrow: { url: spritesDonnyHatThrowImg, frames: 4, dur: 4, loop: false, w: 176, h: 128, scale: 0.92 }, uppercut: { url: spritesDonnyUppercutImg, frames: 5, dur: 4, loop: false, w: 176, h: 128 }, karateKick: { url: spritesDonnyKarateKickImg, frames: 3, dur: 5, loop: false, w: 176, h: 128, scale: 0.85 }, micStandSlam: { url: spritesDonnyMicStandSlamImg, frames: 4, dur: 5, loop: false, w: 210, h: 256 }, rockItFuel: { url: spritesDonnyRockItFuelImg, frames: 5, dur: 10, loop: false, w: 61, h: 128 }, backflipKick: { url: spritesDonnyBackflipKickImg, frames: 4, dur: 5, loop: false, w: 220, h: 289, scale: 0.8 }, jumpPunch: { url: b3DonnyJumpPunchImg, frames: 2, dur: 5, loop: false, w: 79, h: 130 }, slam: { url: b3DonnySlamImg, frames: 6, dur: 5, loop: false, w: 117, h: 130 }, carry: { url: b3DonnyCarryImg, frames: 4, dur: 8, loop: true, w: 63, h: 130 } }, Dummy: { idle: { url: spritesDummyIdleImg, frames: 4, dur: 12, loop: true, w: 186, h: 128 }, crouchIdle: { url: spritesDummyCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 186, h: 128 }, crouch: { url: spritesDummyCrouchImg, frames: 2, dur: 12, loop: true, w: 186, h: 128 }, crouchEnter: { url: spritesDummyCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, crouchExit: { url: spritesDummyCrouchExitImg, frames: 1, dur: 4, loop: false, w: 186, h: 128 }, block: { url: spritesDummyBlockImg, frames: 2, dur: 10, loop: true, w: 186, h: 128 }, hurt: { url: spritesDummyHurtImg, frames: 2, dur: 6, loop: false, w: 186, h: 128 }, hitLight: { url: spritesDummyHitLightImg, frames: 3, dur: 6, loop: false, w: 186, h: 128 }, hitHeavy: { url: spritesDummyHitHeavyImg, frames: 3, dur: 8, loop: false, w: 186, h: 128, scale: 1.227 }, knockdown: { url: spritesDummyKnockdownImg, frames: 3, dur: 8, loop: false, w: 186, h: 128 }, down: { url: spritesDummyDownImg, frames: 1, dur: 10, loop: true, w: 186, h: 128 }, getUp: { url: spritesDummyGetUpImg, frames: 5, dur: 7, loop: false, w: 186, h: 128 }, tagIn: { url: spritesDummyTagInImg, frames: 5, dur: 6, loop: false, w: 186, h: 128 }, tagOut: { url: spritesDummyTagOutImg, frames: 3, dur: 6, loop: false, w: 186, h: 128 }, taunt: { url: spritesDummyTauntImg, frames: 4, dur: 10, loop: true, w: 186, h: 128 }, victory: { url: spritesDummyVictoryImg, frames: 2, dur: 16, loop: true, w: 186, h: 128 }, walk: { url: spritesDummyWalkImg, frames: 4, dur: 8, loop: true, w: 186, h: 128 }, run: { url: spritesDummyRunImg, frames: 4, dur: 6, loop: true, w: 186, h: 128 }, lightAttack: { url: spritesDummyLightAttackImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, lightAttack2: { url: spritesDummyLightAttack2Img, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, lightAttack3: { url: spritesDummyLightAttack3Img, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, heavyAttack: { url: spritesDummyHeavyAttackImg, frames: 4, dur: 6, loop: false, w: 186, h: 128 }, airbagRoll: { url: spritesDummyAirbagRollImg, frames: 4, dur: 5, loop: false, w: 186, h: 128 }, crashTestRoll: { url: spritesDummyCrashTestRollImg, frames: 4, dur: 5, loop: false, w: 104, h: 128 }, throw: { url: spritesDummyThrowImg, frames: 4, dur: 5, loop: false, w: 186, h: 128 }, special2: { url: spritesDummySpecial2Img, frames: 6, dur: 5, loop: false, w: 186, h: 128 }, tauntB: { url: spritesDummyTauntBImg, frames: 3, dur: 10, loop: true, w: 186, h: 128 }, slam: { url: spritesDummyKneeSlamImg, frames: 5, dur: 5, loop: false, w: 186, h: 128 }, jumpStart: { url: spritesDummyJumpStartImg, frames: 1, dur: 5, loop: false, w: 186, h: 128 }, jumpLand: { url: spritesDummyJumpLandImg, frames: 1, dur: 5, loop: false, w: 186, h: 128 }, kick: { url: spritesDummyKickImg, frames: 4, dur: 4, loop: false, w: 186, h: 128 }, crouchLight: { url: spritesDummyCrouchLightImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, crouchHeavy: { url: spritesDummyCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 186, h: 128 }, jumpKick: { url: spritesDummyJumpKickImg, frames: 2, dur: 5, loop: false, w: 186, h: 128 }, sweep: { url: spritesDummySweepImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 }, jumpAttack: { url: spritesDummyJumpAttackImg, frames: 3, dur: 5, loop: false, w: 186, h: 128 }, jumpPunch: { url: spritesDummyJumpPunchImg, frames: 3, dur: 4, loop: false, w: 186, h: 128 } }, JT: { idle: { url: spritesJtIdleImg, frames: 4, dur: 12, loop: true, w: 176, h: 136 }, walk: { url: spritesJtWalkImg, frames: 6, dur: 6, loop: true, w: 176, h: 136, scale: 1.33 }, run: { url: spritesJtRunImg, frames: 6, dur: 4, loop: true, w: 176, h: 136, scale: 1.43 }, dash: { url: spritesJtDashImg, frames: 3, dur: 4, loop: false, w: 176, h: 136, scale: 1.43 }, jumpStart: { url: spritesJtJumpStartImg, frames: 1, dur: 5, loop: false, w: 176, h: 136, scale: 1.38 }, jumpAir: { url: spritesJtJumpAirImg, frames: 3, dur: 7, loop: true, w: 176, h: 136, scale: 1.24 }, jump: { url: spritesJtJumpImg, frames: 3, dur: 7, loop: true, w: 176, h: 136, scale: 1.24 }, jumpLand: { url: spritesJtJumpLandImg, frames: 1, dur: 5, loop: false, w: 176, h: 136, scale: 1.48 }, crouchIdle: { url: spritesJtCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 176, h: 128 }, crouch: { url: spritesJtCrouchImg, frames: 2, dur: 12, loop: true, w: 176, h: 128 }, crouchEnter: { url: spritesJtCrouchEnterImg, frames: 1, dur: 4, loop: false, w: 176, h: 128 }, crouchExit: { url: spritesJtCrouchExitImg, frames: 2, dur: 4, loop: false, w: 176, h: 128 }, victory: { url: jtNewVictoryImg, frames: 2, dur: 16, loop: true, w: 106, h: 180, frameScale: [0.897, 0.762] }, crouchLight: { url: spritesJtCrouchLightImg, frames: 3, dur: 4, loop: false, w: 176, h: 128 }, crouchHeavy: { url: spritesJtCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 176, h: 128 }, block: { url: spritesJtBlockImg, frames: 2, dur: 8, loop: true, w: 176, h: 128, scale: 1.299 }, lightAttack: { url: jtNewLightAttackImg, frames: 3, dur: 4, loop: false, w: 161, h: 131 }, lightAttack2: { url: jtNewLightAttack2Img, frames: 3, dur: 4, loop: false, w: 176, h: 129 }, lightAttack3: { url: jtNewLightAttack3Img, frames: 4, dur: 4, loop: false, w: 182, h: 136 }, heavyAttack: { url: jtNewHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 105, h: 149, frameScale: [0.929, 1, 1, 1] }, kick: { url: jtNewKickImg, frames: 3, dur: 4, loop: false, w: 166, h: 137 }, sweep: { url: jtNewSweepImg, frames: 3, dur: 4, loop: false, w: 198, h: 128 }, jumpPunch: { url: jtNewJumpPunchImg, frames: 2, dur: 5, loop: false, w: 174, h: 135 }, jumpAttack: { url: jtNewJumpAttackImg, frames: 3, dur: 5, loop: false, w: 139, h: 148 }, jumpKick: { url: jtNewJumpKickImg, frames: 2, dur: 5, loop: false, w: 181, h: 134 }, cymbalLeap: { url: jtNewCymbalLeapImg, frames: 3, dur: 5, loop: false, w: 130, h: 163, frameScale: [0.845, 0.942, 1] }, kickRush: { url: jtNewKickRushImg, frames: 3, dur: 5, loop: false, w: 151, h: 137 }, stickThrow: { url: jtNewStickThrowImg, frames: 4, dur: 4, loop: false, w: 147, h: 141 }, crashSlam: { url: jtB4CrashSlamImg, frames: 4, dur: 5, loop: false, w: 82, h: 158, frameScale: [0.923, 0.897, 1, 1] }, holyLight: { url: jtNewHolyLightImg, frames: 7, dur: 6, loop: false, w: 275, h: 178 }, hitLight: { url: jtNewHitLightImg, frames: 2, dur: 5, loop: false, w: 149, h: 155, frameScale: [0.949, 0.891] }, hitHeavy: { url: jtB4HitHeavyImg, frames: 2, dur: 6, loop: false, w: 129, h: 139 }, hurt: { url: jtNewHitLightImg, frames: 2, dur: 5, loop: false, w: 149, h: 155, frameScale: [0.949, 0.891] }, knockdown: { url: jtNewKnockdownImg, frames: 3, dur: 10, loop: false, w: 145, h: 141 }, down: { url: jtNewDownImg, frames: 1, dur: 30, loop: false, w: 145, h: 141 }, getUp: { url: jtNewGetUpImg, frames: 3, dur: 8, loop: false, w: 134, h: 143 }, taunt: { url: jtNewTauntImg, frames: 2, dur: 14, loop: true, w: 170, h: 139 }, tauntB: { url: jtB4TauntBImg, frames: 3, dur: 8, loop: true, w: 88, h: 139 }, tagIn: { url: jtB4TagInImg, frames: 3, dur: 6, loop: false, w: 107, h: 139 }, tagOut: { url: jtB4TagOutImg, frames: 2, dur: 6, loop: false, w: 89, h: 139 } , grab: { url: jtB4GrabImg, frames: 2, dur: 4, loop: false, w: 105, h: 139 }, throw: { url: jtB4ThrowImg, frames: 4, dur: 4, loop: false, w: 98, h: 139 }, carry: { url: jtB4CarryImg, frames: 4, dur: 8, loop: true, w: 86, h: 139 }, slam: { url: jtB4SlamImg, frames: 6, dur: 5, loop: false, w: 85, h: 139 }, rimshotDrop: { url: jtNewRimshotDropImg, frames: 4, dur: 5, loop: false, w: 135, h: 187, frameScale: [0.879, 0.84, 1, 1] }, backbeatHop: { url: jtNewBackbeatHopImg, frames: 4, dur: 5, loop: false, w: 203, h: 171, frameScale: [0.942, 1, 0.916, 0.916] } }, Jackson: JACKSON_SHEETS, Greg: GREG_SHEETS, Johnny: JOHNNY_SHEETS, Amber: AMBER_SHEETS, "Stan Lee": STAN_SHEETS, Bird: BIRD_SHEETS };

// Halvorsen (locked until beaten in arcade): green-screen strips from tools/sprites/halvorsen_cut.py
const HALVORSEN_SHEETS = {
  idle: { url: spritesHalvorsenIdleImg, frames: 4, dur: 12, loop: true, w: 62, h: 128 },
  walk: { url: spritesHalvorsenWalkImg, frames: 6, dur: 6, loop: true, w: 58, h: 128 },
  run: { url: spritesHalvorsenRunImg, frames: 4, dur: 5, loop: true, w: 79, h: 128 },
  dash: { url: spritesHalvorsenDashImg, frames: 3, dur: 4, loop: false, w: 106, h: 128 },
  jumpStart: { url: spritesHalvorsenJumpStartImg, frames: 2, dur: 4, loop: false, w: 80, h: 128, scale: 1.12 },
  tauntB: { url: spritesHalvorsenTauntBImg, frames: 2, dur: 10, loop: true, w: 77, h: 128 },
  jumpAir: { url: spritesHalvorsenJumpAirImg, frames: 2, dur: 8, loop: true, w: 83, h: 128 },
  jumpLand: { url: spritesHalvorsenJumpLandImg, frames: 2, dur: 5, loop: false, w: 105, h: 128, scale: 1.144 },
  jumpKick: { url: spritesHalvorsenJumpKickImg, frames: 2, dur: 4, loop: false, w: 120, h: 128 },
  jumpAttack: { url: spritesHalvorsenJumpAttackImg, frames: 3, dur: 5, loop: false, w: 97, h: 128 },
  lightAttack2: { url: spritesHalvorsenLightAttack2Img, frames: 2, dur: 4, loop: false, w: 110, h: 128 },
  crouchEnter: { url: spritesHalvorsenCrouchEnterImg, frames: 2, dur: 5, loop: false, w: 94, h: 128 },
  crouch: { url: spritesHalvorsenCrouchImg, frames: 2, dur: 10, loop: true, w: 104, h: 128 },
  crouchIdle: { url: spritesHalvorsenCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 115, h: 128 },
  crouchExit: { url: spritesHalvorsenCrouchExitImg, frames: 2, dur: 5, loop: false, w: 99, h: 128 },
  crouchHeavy: { url: spritesHalvorsenCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 111, h: 128 },
  crouchLight: { url: spritesHalvorsenCrouchLightImg, frames: 3, dur: 4, loop: false, w: 115, h: 128 },
  kick: { url: spritesHalvorsenKickImg, frames: 2, dur: 4, loop: false, w: 96, h: 128 },
  sweep: { url: spritesHalvorsenSweepImg, frames: 4, dur: 4, loop: false, w: 125, h: 128 },
  uppercut: { url: spritesHalvorsenUppercutImg, frames: 3, dur: 5, loop: false, w: 89, h: 128 },
  special1: { url: spritesHalvorsenSpecial1Img, frames: 4, dur: 5, loop: false, w: 86, h: 128 },
  special2: { url: spritesHalvorsenSpecial2Img, frames: 6, dur: 5, loop: false, w: 75, h: 128 },
  grab: { url: spritesHalvorsenGrabImg, frames: 2, dur: 4, loop: false, w: 112, h: 128 },
  throw: { url: spritesHalvorsenThrowImg, frames: 4, dur: 5, loop: false, w: 99, h: 128 },
  block: { url: spritesHalvorsenBlockImg, frames: 3, dur: 8, loop: true, w: 99, h: 128 },
  hurt: { url: spritesHalvorsenHurtImg, frames: 2, dur: 5, loop: false, w: 86, h: 128 },
  hitLight: { url: spritesHalvorsenHitLightImg, frames: 2, dur: 4, loop: false, w: 80, h: 128 },
  lightAttack: { url: spritesHalvorsenLightAttackImg, frames: 3, dur: 4, loop: false, w: 113, h: 128 },
  heavyAttack: { url: spritesHalvorsenHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 183, h: 128 },
  tagOut: { url: spritesHalvorsenTagOutImg, frames: 4, dur: 6, loop: false, w: 62, h: 128 },
  victory: { url: spritesHalvorsenVictoryImg, frames: 3, dur: 14, loop: true, w: 94, h: 128 },
  hitHeavy: { url: spritesHalvorsenHitHeavyImg, frames: 2, dur: 8, loop: false, w: 91, h: 128 },
  knockdown: { url: spritesHalvorsenKnockdownImg, frames: 3, dur: 8, loop: false, w: 114, h: 128 },
  down: { url: spritesHalvorsenDownImg, frames: 2, dur: 10, loop: true, w: 102, h: 128 },
  getUp: { url: spritesHalvorsenGetUpImg, frames: 5, dur: 7, loop: false, w: 82, h: 128 },
  taunt: { url: spritesHalvorsenTauntImg, frames: 2, dur: 10, loop: true, w: 64, h: 128 },
  hatOff: { url: spritesHalvorsenHatOffImg, frames: 3, dur: 8, loop: false, w: 72, h: 128 }, hatOffTaunt: { url: spritesHalvorsenHatOffImg, frames: 3, dur: 8, loop: true, w: 72, h: 128 },
  tagIn: { url: spritesHalvorsenTagInImg, frames: 3, dur: 6, loop: false, w: 84, h: 128 },
  carry: { url: spritesHalvorsenCarryImg, frames: 3, dur: 8, loop: true, w: 99, h: 128 },
  jumpPunch: { url: spritesHalvorsenJumpPunchImg, frames: 2, dur: 5, loop: false, w: 111, h: 128 },
  slam: { url: spritesHalvorsenSlamImg, frames: 3, dur: 5, loop: false, w: 96, h: 128 },
  crescentSlash: { url: spritesHalvorsenHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 183, h: 128 },
  tabletSlam: { url: spritesHalvorsenSlamImg, frames: 3, dur: 5, loop: false, w: 96, h: 128 },
  lightAttack3: { url: spritesHalvorsenLightAttack3Img, frames: 1, dur: 4, loop: false, w: 101, h: 128 },
  jump: { url: spritesHalvorsenJumpImg, frames: 2, dur: 8, loop: true, w: 87, h: 128 },
};

// Buddy Harley (The Coded Rebel): movement, block, crouch, attack, kick, sweep and jump punch/attack sheets so far, cut from the green-screen sheets.
// The rest of his set is still to come, and he stays locked on the select screen.
const BUDDY_SHEETS = {
  idle: { url: buddyIdleImg, frames: 6, dur: 10, loop: true, w: 181, h: 226 },
  walk: { url: buddyWalkImg, frames: 6, dur: 6, loop: true, w: 183, h: 227 },
  run: { url: buddyRunImg, frames: 6, dur: 5, loop: true, w: 194, h: 224 },
  dash: { url: buddyDashImg, frames: 4, dur: 4, loop: false, w: 234, h: 224 },
  // Air and landing sizes are matched to the 222 px standing figure (idle): the figure is 215 px in jumpStart, 216 in jumpLand and 240 in the
  // air strip, so each gets a scale. Without it he grew back to full size when he landed.
  jumpStart: { url: buddyJumpStartImg, frames: 1, dur: 5, loop: false, w: 178, h: 220, scale: 1.033 },
  jumpAir: { url: buddyJumpAirImg, frames: 3, dur: 7, loop: true, w: 182, h: 245, scale: 0.925 },
  jump: { url: buddyJumpAirImg, frames: 3, dur: 7, loop: true, w: 182, h: 245, scale: 0.925 },
  jumpLand: { url: buddyJumpLandImg, frames: 1, dur: 5, loop: false, w: 180, h: 220, scale: 1.028 },
  block: { url: buddyBlockImg, frames: 2, dur: 8, loop: true, w: 195, h: 253, scale: 0.892 },
  crouch: { url: buddyCrouchImg, frames: 6, dur: 4, loop: false, w: 187, h: 234 },
  crouchEnter: { url: buddyCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 180, h: 228 },
  crouchIdle: { url: buddyCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 159, h: 188 },
  crouchExit: { url: buddyCrouchExitImg, frames: 2, dur: 4, loop: false, w: 187, h: 234 },
  crouchLight: { url: buddyCrouchLightImg, frames: 3, dur: 4, loop: false, w: 313, h: 229 },
  crouchHeavy: { url: buddyCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 387, h: 273 },
  lightAttack: { url: buddyLightAttackImg, frames: 4, dur: 4, loop: false, w: 283, h: 232 },
  // jabCombo: the A-button jab combo, six frames at 3 ticks each (left jab frames 2-3, right cross frames 5-6). The figure is 224 tall, like the rest.
  jabCombo: { url: buddyJabComboImg, frames: 6, dur: 3, loop: false, w: 181, h: 232 },
  // kickCombo: the X-button kick combo, six frames at 3 ticks each (left high kick frame 3, right high kick frames 5-6). The figure is 224 tall.
  kickCombo: { url: buddyKickComboImg, frames: 6, dur: 3, loop: false, w: 195, h: 232 },
  // Rubik's cube (↓← + X): the throw (4 frames, 3 ticks each), the flying cube (4 frames, tumbles, drawn in projectiles.js)
  // and the ice block (3 frames, drawn over a frozen fighter in drawIceBlock). The cube and ice sheets belong to Buddy.
  rubiksThrow: { url: buddyRubiksThrowImg, frames: 4, dur: 3, loop: false, w: 211, h: 232 },
  rubiksCube: { url: buddyRubiksCubeImg, frames: 4, dur: 2, loop: true, w: 88, h: 88 },
  iceCube: { url: buddyIceCubeImg, frames: 3, dur: 10, loop: true, w: 197, h: 268 },
  // lightAttack2 frame 3 had no guitar body in the source. Its body is composited in from the ready frame, rotated to the neck.
  lightAttack2: { url: buddyLightAttack2Img, frames: 4, dur: 4, loop: false, w: 269, h: 231 },
  lightAttack3: { url: buddyLightAttack3Img, frames: 5, dur: 4, loop: false, w: 298, h: 288 },
  heavyAttack: { url: buddyHeavyAttackImg, frames: 4, dur: 5, loop: false, w: 301, h: 264 },
  kick: { url: buddyKickImg, frames: 3, dur: 4, loop: false, w: 296, h: 232 },
  sweep: { url: buddySweepImg, frames: 3, dur: 4, loop: false, w: 355, h: 212 },
  jumpPunch: { url: buddyJumpPunchImg, frames: 3, dur: 4, loop: false, w: 280, h: 268 },
  // jumpAttack's middle frame had no guitar body in the source. Its guitar is the overhead guitar mirrored, so the body leads the swing.
  jumpAttack: { url: buddyJumpAttackImg, frames: 3, dur: 5, loop: false, w: 295, h: 288, scale: 0.82 },
  // the next batch, cut from the green-screen sheets: each sheet is scaled from its own standing frames
  // jumpKick and slam had no standing frames to scale from, so they were too big; re-cut to the 219 px body of the idle
  jumpKick: { url: buddyJumpKickImg, frames: 3, dur: 4, loop: false, w: 253, h: 227 },
  // Punk Rock 101 (↓→ + A, moves.js): the guitar burst. Harley is not a drummer, so this is the power-chord sheet, not a drum fill.
  punkRock101: { url: buddyPunkRock101Img, frames: 5, dur: 5, loop: false, w: 261, h: 285 },
  // Binary Time (↓← + A, moves.js): he kneels and slaps the floor, the binary tiles light up along it
  binaryTime: { url: buddyBinaryTimeImg, frames: 6, dur: 5, loop: false, w: 183, h: 232 },
  // the Ultimate sheet (glitch takeover)
  special2: { url: buddySpecial2Img, frames: 6, dur: 5, loop: false, w: 172, h: 231 },
  grab: { url: buddyGrabImg, frames: 4, dur: 4, loop: false, w: 280, h: 230 },
  // the next batch, in the order they are used: carry, throw, slam, hit light. Carry has no opponent drawn on his shoulder yet.
  carry: { url: buddyCarryImg, frames: 4, dur: 8, loop: true, w: 171, h: 228 },
  throw: { url: buddyThrowImg, frames: 4, dur: 4, loop: false, w: 200, h: 267 },
  slam: { url: buddySlamImg, frames: 4, dur: 5, loop: false, w: 272, h: 270 },
  // Peggy Sue (↑ + B jump-in): the cut keeps his standing body at the 222 px idle size in every frame. The leap's guitar and the landing ring extend the strip, not the body.
  peggySue: { url: buddyPeggySueImg, frames: 5, dur: 6, loop: false, w: 266, h: 363 },
  // Format C: digital wind-up (↓← + B). Solid to ghost in 4 frames; the digital texture is painted over him for the five seconds after.
  digitalWindup: { url: buddyDigitalWindupImg, frames: 4, dur: 7, loop: false, w: 182, h: 227 },
  // Satellite Hijack (Q): the glitch-out, the reappear out of harm's way, and the watch press before each laser shot
  hackVanish: { url: buddyHackVanishImg, frames: 4, dur: 6, loop: false, w: 176, h: 226 },
  hackReappear: { url: buddyHackReappearImg, frames: 4, dur: 6, loop: false, w: 165, h: 235 },
  watchPress: { url: buddyWatchPressImg, frames: 4, dur: 6, loop: false, w: 161, h: 226 },
  // Spin Kick (↓→ + X). spinFrames is [wind-up, turn, landing, end] as 0-based strip indexes: the turn is frame 6 (index 5).
  spinKick: { url: buddySpinKickImg, frames: 8, dur: 5, loop: false, w: 211, h: 268, spinFrames: [1, 5, 6, 7] },
  // Spinning Uppercut (↓→ + B). The spinning guitar is frame 3 (index 2), at the apex of the rise.
  uppercut: { url: buddyUppercutImg, frames: 4, dur: 4, loop: false, w: 217, h: 316 },
  hitLight: { url: buddyHitLightImg, frames: 2, dur: 6, loop: false, w: 223, h: 232 },
  // the next batch: hit heavy, knock down, down, get up, taunt. The cream pickguard is filled with the body blue on every sheet that shows it.
  hitHeavy: { url: buddyHitHeavyImg, frames: 3, dur: 8, loop: false, w: 221, h: 246 },
  knockdown: { url: buddyKnockdownImg, frames: 2, dur: 6, loop: false, w: 471, h: 230 },
  down: { url: buddyDownImg, frames: 2, dur: 10, loop: true, w: 408, h: 170, scale: 0.6 }, // lying figure was ~190 px long vs ~110-120 for the rest of the cast; 0.6 brings it in line
  getUp: { url: buddyGetUpImg, frames: 4, dur: 7, loop: false, w: 234, h: 238 },
  taunt: { url: buddyTauntImg, frames: 4, dur: 10, loop: true, w: 157, h: 228 },
  // the groove taunt, the victory pose, and the tag in / tag out steps (all cut to the same 219 px body as the idle)
  tauntB: { url: buddyTauntBImg, frames: 3, dur: 10, loop: true, w: 170, h: 233 },
  victory: { url: buddyVictoryImg, frames: 3, dur: 14, loop: true, w: 178, h: 230 },
  tagIn: { url: buddyTagInImg, frames: 3, dur: 6, loop: false, w: 203, h: 228 },
  tagOut: { url: buddyTagOutImg, frames: 4, dur: 6, loop: false, w: 170, h: 229 },
};

// Phil (locked on the select screen for now). Every strip is sized against the idle sprite: each source image was drawn at its
// own scale, so each one is scaled so its head is the same size as idle's head (tools/sprites/phil/cut.py). The feet sit on
// the baseline in every frame. A cell is taller than 232 when a frame is taller than the idle figure (jump, hurt, crouch).
// The jump's height comes from physics, not from the art.
// Round 4 (tools/sprites/phil/cut_r4.py): crouch, jump, Psycho Crusher, bonfire, jab, Phildozer, back kick and jump kick.
// Each is sized so its standing figure is about 223 px (matching idle). Crouch and jump kick are sized by head.
// Sheets that are a move's frames only (not wired to a move yet): phildoCrusher, bonfire, burningLog, bonfireFire,
// phildozer, jumpLand. Frame 4 of phildoCrusher is the spin, levelled so it flies horizontally at the opponent.
const PHIL_SHEETS = {
  idle: { url: philIdleImg, frames: 4, dur: 10, loop: true, w: 147, h: 232 },
  walk: { url: philWalkImg, frames: 6, dur: 6, loop: true, w: 144, h: 237 },
  jumpAir: { url: philJumpAirImg, frames: 3, dur: 7, loop: true, w: 228, h: 251 },
  jump: { url: philJumpAirImg, frames: 3, dur: 7, loop: true, w: 228, h: 251 },
  jumpLand: { url: philJumpLandImg, frames: 1, dur: 4, loop: false, w: 194, h: 232, scale: 1.143 },
  hitLight: { url: philHitLightImg, frames: 2, dur: 6, loop: false, w: 216, h: 269, scale: 0.87 },
  crouchEnter: { url: philCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 251, h: 282, scale: 0.85 },
  crouchIdle: { url: philCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 170, h: 232 },
  crouchExit: { url: philCrouchExitImg, frames: 2, dur: 4, loop: false, w: 194, h: 264 },
  crouchLight: { url: philCrouchLightImg, frames: 3, dur: 4, loop: false, w: 299, h: 272, scale: 0.85 },
  // the dash art was cut at about 0.6 of the standing size (the figure is about 132 px): scale 1.69 brings it to the standing 223 px
  dash: { url: philDashImg, frames: 6, dur: 4, loop: false, w: 170, h: 232, scale: 1.69 },
  // the back dash art was cut small too (the figure is about 141 px): scale 1.58 brings it to 223 px
  backDash: { url: philBackDashImg, frames: 6, dur: 4, loop: false, w: 148, h: 232, scale: 1.58 },
  lightAttack: { url: philLightAttackImg, frames: 3, dur: 4, loop: false, w: 208, h: 232 }, // jab (3 frames), then the uppercut
  uppercut: { url: philUppercutImg, frames: 4, dur: 4, loop: false, w: 138, h: 230, scale: 1.16 }, // the second hit of the jab combo, plays after every jab; scale 1.16 brings the body to 223 px like the jab (the raised fist goes above it)
  coinPunch: { url: philCoinPunchImg, frames: 7, dur: 4, loop: false, w: 211, h: 232 }, // round 4's 7-frame coin punch, not wired to a move yet
  guitarStrike: { url: philGuitarStrikeImg, frames: 3, dur: 4, loop: false, w: 205, h: 280 }, // shrunk to 0.912: the standing body is 223 px
  lightAttack2: { url: philLightAttack2Img, frames: 3, dur: 5, loop: false, w: 258, h: 264 },
  kick: { url: philKickImg, frames: 4, dur: 4, loop: false, w: 267, h: 232 }, // back kick, ground
  jumpKick: { url: philJumpKickImg, frames: 3, dur: 4, loop: false, w: 265, h: 237 }, // back kick, air (jump kick)
  // Round 12 (the combo chain, PROMPTS.md Round 12). Cut at the standing 223 px, so no scale. Played by the Phil combo tree (moves.js, PHIL_COMBO_TREE)
  philKick2: { url: philKick2Img, frames: 3, dur: 4, loop: false, w: 268, h: 232 }, // second back kick (combo K, K): the back leg pulled in, kicked out behind him, back under him
  philKick3: { url: philKick3Img, frames: 4, dur: 4, loop: false, w: 271, h: 232 }, // spinning back kick, third hit (combo K, K, K): the wind-up, the turn over the front leg, full extension with a spark
  philHeadbutt: { url: philHeadbuttImg, frames: 4, dur: 4, loop: false, w: 193, h: 242 }, // headbutt heavy ender (combo P, P, H): head pulled back, the headbutt lands with a spark at the forehead
  philShoulder: { url: philShoulderImg, frames: 3, dur: 4, loop: false, w: 284, h: 232 }, // shoulder charge heavy ender (combo P, K, H): crouched low, driving in shoulder first, a spark at the impact
  philHeelStomp: { url: philHeelStompImg, frames: 3, dur: 5, loop: false, w: 223, h: 240 }, // heel stomp heavy ender (combo K, K, H): front leg lifted high, the heel driven down, dust on the floor
  phildoCrusher: { url: philPhildoCrusherImg, frames: 6, dur: 4, loop: false, w: 280, h: 274 },
  bonfire: { url: philBonfireImg, frames: 4, dur: 4, loop: false, w: 241, h: 277 },
  burningLog: { url: philBurningLogImg, frames: 1, dur: 1, loop: true, w: 374, h: 232 },
  bonfireFire: { url: philBonfireFireImg, frames: 2, dur: 6, loop: true, w: 193, h: 232 },
  phildozer: { url: philPhildozerImg, frames: 9, dur: 4, loop: false, w: 404, h: 241 },
  // Arrow Retreat (arrowUlt.js): lock-in (2 frames), aim low/mid/high (3, the frame is picked by the aim), fire (3).
  // Cut to the standing figure's 223 px (cut_ult.py). The arrow is one frame, drawn at the figures' scale (projectiles.js).
  ultLock: { url: philUltLockImg, frames: 2, dur: 10, loop: false, w: 190, h: 261 },
  ultAim: { url: philUltAimImg, frames: 3, dur: 4, loop: false, w: 202, h: 286 },
  ultFire: { url: philUltFireImg, frames: 3, dur: 4, loop: false, w: 246, h: 277, scale: 0.92 },
  arrow: { url: philArrowImg, frames: 1, dur: 1, loop: true, w: 113, h: 21 },
  // Round 9 (scratch cut_r8.py): block (guitar across the chest, 2 frames, looping shake), run (4 frames, body leaning, guitar bouncing),
  // jumpStart (the rising strip: knees bent, then knees tucked with the feet off the floor; frame 2 sits 26 px above frame 1's
  // floor line), sweep (the dash kick: a lean into the dash, then the leg sweeping flat to the floor). All sized to the standing 223 px.
  block: { url: philBlockImg, frames: 2, dur: 8, loop: true, w: 229, h: 232 },
  run: { url: philRunImg, frames: 4, dur: 4, loop: true, w: 329, h: 232 },
  jumpStart: { url: philJumpStartImg, frames: 2, dur: 6, loop: false, w: 180, h: 243 },
  sweep: { url: philSweepImg, frames: 2, dur: 4, loop: false, w: 313, h: 232 },
  // Round 9: tagOut (the jog back to the bench, 2 frames, looping while the tag runs), tagIn = the dash sheet (as asked),
  // lightAttack3 (the third jab, 3 frames; a third light press asks for it), victory (4 frames, kneeling, arms up; sized to the jab's scale).
  tagOut: { url: philTagOutImg, frames: 2, dur: 6, loop: true, w: 215, h: 232 },
  tagIn: { url: philDashImg, frames: 6, dur: 4, loop: false, w: 170, h: 232, scale: 1.69 },
  lightAttack3: { url: philLightAttack3Img, frames: 3, dur: 4, loop: false, w: 207, h: 232 },
  victory: { url: philVictoryImg, frames: 4, dur: 8, loop: false, w: 184, h: 232, scale: 1.231 },
  // Round 10 (scratch cut_r10.py): hitHeavy = the knockback (4 frames: stagger, lean back, fall, sitting; the frames share one floor line),
  // getUp (4 frames: lying, sitting up, kneeling, standing; sized to the standing frame's 223 px; 4 x 4 ticks fits the floorTimer < 16 window),
  // down = frame 1 of getUp (lying on the back, one frame, as asked), taunt = the laugh (4 frames, looping), tauntB = the point (4 frames, looping; grooveActive).
  hitHeavy: { url: philHitHeavyImg, frames: 4, dur: 4, loop: false, w: 293, h: 235, scale: 1.093 },
  getUp: { url: philGetUpImg, frames: 4, dur: 4, loop: false, w: 218, h: 238 },
  down: { url: philDownImg, frames: 1, dur: 1, loop: true, w: 218, h: 238 },
  taunt: { url: philTauntImg, frames: 4, dur: 8, loop: true, w: 171, h: 232 },
  tauntB: { url: philTauntBImg, frames: 4, dur: 8, loop: true, w: 189, h: 232 },
  // Round 11 (scratch cut_r11.py): jumpAttack = the air attack (3 frames: guitar raised in the air, swing, landing smash; the frames share the landing's floor line;
  // the raised guitar makes frame 1 taller than 223, the body is standing size). guitarSmash = the guitar smash (4 frames; not bound to a move yet).
  jumpAttack: { url: philJumpAttackImg, frames: 3, dur: 5, loop: false, w: 353, h: 344, scale: 0.87 },
  guitarSmash: { url: philGuitarSmashImg, frames: 4, dur: 4, loop: false, w: 244, h: 289 },
  // Round 11: the powerbomb (slamPowerbomb, 4 frames: crouch, arms up, arms overhead, bent forward; standing 223 px). Also the carry (loops) and grab art.
  slamPowerbomb: { url: philSlamPowerbombImg, frames: 4, dur: 6, loop: false, w: 153, h: 232 },
  carry: { url: philSlamPowerbombImg, frames: 4, dur: 6, loop: true, w: 153, h: 232, scale: 1.273 },
  grab: { url: philSlamPowerbombImg, frames: 4, dur: 6, loop: false, w: 153, h: 232, scale: 1.273 },
  // Round 12: jumpLight = the strum sheet (3 frames, arm moving), Phil's air light, which fires music notes (moves.js PHIL_NOTE). The old crouchIdle art is still in the folder, unused.
  jumpLight: { url: philStrumImg, frames: 3, dur: 3, loop: true, w: 190, h: 241, scale: 1.09 }, // the strum body was 204 px: scale 1.09 brings it to 223
  // Round 12: heavyAttack = the overhead smash to the floor (3 frames, dust at impact). Phil's ground heavy (moves.js).
  heavyAttack: { url: philHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 296, h: 289, scale: 0.82 },
  // Round 12: knockdown = falls back, then lies flat. Shown while airborne after a launch with floorTimer (animator.js).
  knockdown: { url: philKnockdownImg, frames: 2, dur: 6, loop: false, w: 321, h: 286 },
  // Round 12: slamDriver = the driver slam (carry B): hoisted over the head, then driven down in front. Replaces guitarStrike for slamPhil only.
  slamDriver: { url: philSlamDriverImg, frames: 3, dur: 4, loop: false, w: 199, h: 387, scale: 0.83 },
  // Round 12: turn = a turn-around (4 frames, last frame back view). Not triggered yet; the engine has no turn state.
  turn: { url: philTurnImg, frames: 4, dur: 6, loop: true, w: 184, h: 237 },
  // Round 11: coinThrow = frames 3 to 6 of the Unemployed sheet (coinPunch), the coin spray. The coins fly as projectiles (moves.js PHIL_COINS).
  coinThrow: { url: philCoinThrowImg, frames: 4, dur: 4, loop: false, w: 211, h: 232 },
};

// J.E.D. (locked on the select screen for now). Cut by tools/sprites/jed/cut.py: each strip stands its figure 223 px tall,
// feet on the baseline at y 227 in a 232 px cell. The medium, heavy, smash and air attacks are wired (JED_MOVES, moves.js), and so is
// the grasshopper projectile below. The Dec 14 specials (profaneHumor, southernDraw, spinningBackhand) use the same standing size; the
// Southern Draw and spinning sheets are 280 px tall cells so the raised guitar fits (feet at 275, the same 5 px gap as in a 232 px cell).
// The crouch sheets are shrunk to 140 px (63% of standing, cut.py CROUCH_H): the crouch idle and crouch attack images have no standing figure.
// The crouch exit keeps its own standing frame at full size. The engine plays only crouchIdle while he crouches (animator.js).
const JED_SHEETS = {
  idle: { url: jedIdleImg, frames: 4, dur: 10, loop: true, w: 206, h: 232 },
  walk: { url: jedWalkImg, frames: 6, dur: 6, loop: true, w: 208, h: 232 },
  jumpAir: { url: jedJumpAirImg, frames: 3, dur: 7, loop: true, w: 251, h: 232 },
  hitLight: { url: jedHitLightImg, frames: 2, dur: 6, loop: false, w: 230, h: 232 },
  crouchEnter: { url: jedCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 255, h: 232 },
  crouchIdle: { url: jedCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 226, h: 232 },
  crouchExit: { url: jedCrouchExitImg, frames: 2, dur: 4, loop: false, w: 274, h: 232 },
  crouchLight: { url: jedCrouchLightImg, frames: 3, dur: 3, loop: false, w: 226, h: 232 },
  dash: { url: jedDashImg, frames: 6, dur: 4, loop: false, w: 295, h: 232 },
  lightAttack: { url: jedLightAttackImg, frames: 6, dur: 3, loop: false, w: 240, h: 232 }, // the jab with recovery; the guitar is on the strap in frame 3 only
  lightAttack2: { url: jedLightAttack2Img, frames: 3, dur: 4, loop: false, w: 324, h: 232 }, // the medium swing: wind-up, arc, spark on the guitar body
  heavyAttack: { url: jedHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 346, h: 232 }, // the overhead chop: guitar over the shoulder, down to a spark on the floor
  guitarSmash: { url: jedGuitarSmashImg, frames: 4, dur: 5, loop: false, w: 325, h: 232 }, // the big smash: raised high, driven down with sparks, lifted back up
  jumpAttack: { url: jedJumpAttackImg, frames: 3, dur: 5, loop: false, w: 282, h: 232 }, // the air swing: leap with the guitar up, swing down, land on the hit
  grasshopper: { url: jedGrasshopperImg, frames: 4, dur: 4, loop: true, w: 102, h: 232 }, // the Grasshoppers projectile (↓← + B): a low swarm that hops. projectiles.js draws it from this sheet
  beerPuddle: { url: jedBeerPuddleImg, frames: 4, dur: 60, loop: false, w: 152, h: 232 }, // Muddy Rails' beer puddle (the hazard): splash, full, glossy rim, drying. projectiles.js plays it at spec.frameTicks a frame
  profaneHumor: { url: jedProfaneHumorImg, frames: 6, dur: 6, loop: false, w: 241, h: 232 }, // the point and laugh (↓→ + A): arm out on frames 2 to 3, gold sparkles on frames 5 and 6 (baked in)
  southernDraw: { url: jedSouthernDrawImg, frames: 10, dur: 5, loop: false, w: 290, h: 280 }, // the ultimate (Q): scream with rings, guitar back, swing through, the bonk on frames 9 and 10
  spinningBackhand: { url: jedSpinningBackhandImg, frames: 6, dur: 4, loop: false, w: 263, h: 280 }, // the spin (↓→ + X): hit on frames 3 and 4, the spark on frame 4
  muddyRails: { url: jedMuddyRailsImg, frames: 8, dur: 6, loop: false, w: 200, h: 232 }, // the Muddy Rails beer (↓← + X): drinks on frames 1 and 2, spits on frames 3 and 4 (the hit), can tossed on 5 and 6, puddle on 7 and 8 (baked in)
  taunt: { url: jedTauntImg, frames: 4, dur: 10, loop: true, w: 230, h: 232 }, // the taunt: a laugh, head back and mouth open, a small bob
  tauntB: { url: jedTauntBImg, frames: 4, dur: 10, loop: true, w: 243, h: 232 }, // the point taunt (groove): guitar in one hand, arm pointing out, chin up
  hitHeavy: { url: jedHitHeavyImg, frames: 4, dur: 8, loop: false, w: 258, h: 232, scale: 1.127 }, // the knockback: arching back with the sunglasses flying, the furthest point, landing on the heels with a hand down
  getUp: { url: jedGetUpImg, frames: 4, dur: 4, loop: false, w: 255, h: 232 }, // the get up: lying, rolling onto one side, on one knee, standing (the engine shows getUp for its last 16 ticks)
  victory: { url: jedVictoryImg, frames: 4, dur: 14, loop: true, w: 192, h: 320, scale: 0.843 }, // the victory: rock stance, guitar raised overhead, a loud cheer (320 px cell for the raised guitar)
  down: { url: jedDownImg, frames: 2, dur: 10, loop: true, w: 348, h: 232, scale: 0.78 }, // down: lying on his back, guitar beside him, a small shift
  turn: { url: jedTurnImg, frames: 4, dur: 6, loop: false, w: 217, h: 232 }, // the turn around (fighter.js TURN_TICKS): the guitar swings across as he turns
  knockdown: { url: jedKnockdownImg, frames: 2, dur: 6, loop: false, w: 331, h: 280 }, // the knockdown: falling backward with the guitar flying up, then lying flat (the down sheet takes over)
  jedLeftHook: { url: jedLeftHookImg, frames: 3, dur: 3, loop: false, w: 275, h: 232 }, // the left hook (combo step 1): fist cocked by the chin, the far fist swinging across, a spark at the fist
  jedRightHook: { url: jedRightHookImg, frames: 3, dur: 4, loop: false, w: 332, h: 232 }, // the right hook (combo step 2), the second redo: the riverboat arm cocked back, swinging round in a hook, a spark at the fist; the skull arm guards
  jedKnee: { url: jedKneeImg, frames: 3, dur: 4, loop: false, w: 244, h: 232 }, // the knee (combo kick step 2, PK and KK): the front knee driving up into the body, a spark at the knee
  jedBootStomp: { url: jedBootStompImg, frames: 4, dur: 5, loop: false, w: 255, h: 232 }, // the boot stomp (kick ender, PPK, PKK, KKK): the leg snapping out, the boot driven down, sparks and dust at the floor
  jedHeadstockBash: { url: jedHeadstockBashImg, frames: 4, dur: 4, loop: false, w: 302, h: 232 }, // the headstock bash (punch heavy ender, PPH): the guitar swung round at head height, a spark and gold rings at the headstock
  jedAirKick: { url: jedAirKickImg, frames: 3, dur: 5, loop: false, w: 287, h: 232 }, // the air kick (kick in the air): the leg kicked out level mid-air, a spark at the boot, then the landing legs
  feedback: { url: jedFeedbackImg, frames: 4, dur: 4, loop: true, w: 132, h: 232 }, // the feedback wave projectile (→ → + K): the red and white sonic rings grow across the screen, a spark at the front. Hooked to → → + K (moves.js JED_FORWARD_SPECIALS): the rings are the projectile, speed 7, damage 6, centred at chest height by artDy
  bottleToss: { url: jedBottleTossImg, frames: 3, dur: 5, loop: true, w: 53, h: 232 }, // the bottle toss projectile (↓↙← + P): the beer bottle spins end over end with tan droplets. Hooked to ↓← + A (JED_BACK_SPECIALS.light): the bottle hits for 5 and flies at the upper body (hitbox over the hurtbox, artDy lifts the low art). The wind-up is jedBottleThrow
  kick: { url: jedKickImg, frames: 3, dur: 5, loop: false, w: 320, h: 232 }, // the standing kick (X): a front kick from the stance, the leg snapping out, a spark at the boot
  jedCrouchKick: { url: jedCrouchKickImg, frames: 3, dur: 5, loop: false, w: 187, h: 232 }, // the low kick (Crouch + X): from the crouch, the leg sweeps out low along the floor, a spark at the foot
  crouchHeavy: { url: jedCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 235, h: 232 }, // the low chop (Crouch + B): from the crouch, the guitar swung down low, a spark and dust where it hits the floor
  jedJumpKick: { url: jedJumpKickImg, frames: 3, dur: 5, loop: false, w: 303, h: 232 }, // the jump kick (Up + X): a jump-in from the stance, the leg kicked out in the air, landing legs
  jedWindmill: { url: jedWindmillImg, frames: 4, dur: 4, loop: false, w: 247, h: 232 }, // the windmill heavy ender (P, K, then H): guitar raised overhead, swung level, a low circle with a spark, back on the shoulder
  jedLowSlam: { url: jedLowSlamImg, frames: 3, dur: 5, loop: false, w: 362, h: 232 }, // the low slam heavy ender (K, K, then H): standing, guitar swept low, slammed on the floor with a spark and dust
  jedBottleThrow: { url: jedBottleThrowImg, frames: 3, dur: 4, loop: false, w: 326, h: 232 }, // the bottle toss wind-up (↓← + light): the riverboat arm holds the bottle, cocks it back over his head, then throws. The release lands on frame 3 (dur 4 = the 8-tick startup). The bottle in frame 3 is drawn in the air, so it doubles with the bottleToss projectile
  lightAttack3: { url: jedLightAttack3Img, frames: 3, dur: 5, loop: false, w: 292, h: 340, scale: 0.86 }, // the uppercut (combo step 3): knees bent, fist driving up, a spark at full height (340 px cell for the raised fist)
  grasshopperShot: { url: jedGrasshopperShotImg, frames: 3, dur: 9, loop: false, w: 252, h: 232 }, // the Grasshoppers wind-up (↓← + B): fist cocked, the strum sweep, then the strum hit with sparks at the bridge (the swarm is the grasshopper sheet)
  // the grab (Y, all stances): the guitar swung behind him, both hands reaching and closing on the foe. 3 frames; the grab move's timing sets the pace
  grab: { url: jedGrabImg, frames: 3, dur: 4, loop: false, w: 288, h: 232 },
  // the carry (walking with a foe slung over the shoulder): a walk cycle that loops. The foe is drawn by the engine, so the shoulder stays clear
  carry: { url: jedCarryImg, frames: 4, dur: 8, loop: true, w: 166, h: 232 },
  // the throw (the shove on A, and the behind toss for other fighters): braced with the foe, arm swung up, the arm thrown forward with a spark at the hands on frame 3, then recovery
  throw: { url: jedThrowImg, frames: 4, dur: 4, loop: false, w: 321, h: 232 },
  // the guitar slam (B while carrying, jedSlam): hoisted over the shoulder, driven down in front on frame 3. The carrier's pace is the slam's cd (28 ticks)
  jedSlam: { url: jedSlamImg, frames: 4, dur: 7, loop: false, w: 270, h: 232 },
  // the back suplex (Y while carrying, jedSupplex): lifted, arched over the head on frame 3, dropped behind him on frame 4. A 280 px cell for the raised arms
  jedSupplex: { url: jedSupplexImg, frames: 4, dur: 7, loop: false, w: 334, h: 280 },
  // the tag in (tagRush, a 14-tick run in from off-screen): the stride, then the stop in a fighting stance
  tagIn: { url: jedTagInImg, frames: 3, dur: 5, loop: false, w: 292, h: 232 },
  // the tag out (tagOutTimer, 18 ticks): the push off, the hop back at the top of the arc, the landing with hands up
  tagOut: { url: jedTagOutImg, frames: 3, dur: 6, loop: false, w: 283, h: 232 },
  // the Southern Draw finisher: he drinks the beer, raises the can and smashes it on his head. The module sets moveTotal to 0 here, so dur sets the pace (8 ticks a frame)
  beerSmash: { url: jedBeerSmashImg, frames: 4, dur: 8, loop: false, w: 249, h: 280 },
  // the Jedro Driver (→ → + B, a flying dive): frame 3 turns him in toward the opponent, and the box starts there (tick 8). The move sets the pace (4 ticks a frame)
  psychoDriver: { url: jedPsychoDriverImg, frames: 5, dur: 4, loop: false, w: 398, h: 232 },
  // the yellow bolt (Southern Draw): a projectile sheet that loops, drawn at spec.drawW (96 px) by the projectile draw
  southernBolt: { url: jedSouthernBoltImg, frames: 3, dur: 4, loop: true, w: 100, h: 232 },
};

let spritesInstalled = false;

// Trent (locked on the select screen until his sheets are in). Cut by tools/sprites/trent/cut.py from the green-screen rows:
// each standing figure is 222 px tall in a 232 px cell, feet on the same line.
// Don Yeti (locked on the select screen until his sheets are in). Cut by tools/sprites/don-yeti/cut.py: the standing figure is 222 px in a 232 px cell.
const DON_YETI_SHEETS = {
  idle: { url: donYetiIdleImg, frames: 4, dur: 10, loop: true, w: 152, h: 232 },
  walk: { url: donYetiWalkImg, frames: 6, dur: 6, loop: true, w: 142, h: 232 },
  victory: { url: donYetiVictoryImg, frames: 4, dur: 8, loop: false, w: 151, h: 232 },
  run: { url: donYetiRunImg, frames: 4, dur: 4, loop: true, w: 163, h: 232 },
  block: { url: donYetiBlockImg, frames: 2, dur: 8, loop: true, w: 128, h: 232 },
  jumpStart: { url: donYetiJumpStartImg, frames: 2, dur: 6, loop: false, w: 153, h: 232 },
  jumpAir: { url: donYetiJumpAirImg, frames: 3, dur: 7, loop: true, w: 196, h: 232 },
  dash: { url: donYetiDashImg, frames: 6, dur: 4, loop: false, w: 196, h: 232 },
  hitLight: { url: donYetiHitLightImg, frames: 2, dur: 6, loop: false, w: 154, h: 232 },
  hitHeavy: { url: donYetiHitHeavyImg, frames: 4, dur: 4, loop: false, w: 203, h: 232 },
  jumpLand: { url: donYetiJumpLandImg, frames: 1, dur: 5, loop: false, w: 148, h: 232, scale: 1.11 },
  knockdown: { url: donYetiKnockdownImg, frames: 2, dur: 6, loop: false, w: 231, h: 232 },
  down: { url: donYetiDownImg, frames: 1, dur: 6, loop: false, w: 230, h: 232 },
  getUp: { url: donYetiGetUpImg, frames: 4, dur: 4, loop: false, w: 170, h: 232 },
  backDash: { url: donYetiBackDashImg, frames: 6, dur: 4, loop: false, w: 155, h: 232 },
  turn: { url: donYetiTurnImg, frames: 4, dur: 6, loop: true, w: 152, h: 232 },
  tagIn: { url: donYetiTagInImg, frames: 2, dur: 6, loop: false, w: 189, h: 232, scale: 1.14 },
  tagOut: { url: donYetiTagOutImg, frames: 2, dur: 6, loop: true, w: 153, h: 232 },
  taunt: { url: donYetiTauntImg, frames: 4, dur: 8, loop: true, w: 153, h: 232 },
  tauntB: { url: donYetiTauntBImg, frames: 3, dur: 8, loop: true, w: 173, h: 232 },
  crouchEnter: { url: donYetiCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 155, h: 232 },
  crouchIdle: { url: donYetiCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 159, h: 232 },
  crouchExit: { url: donYetiCrouchExitImg, frames: 2, dur: 4, loop: false, w: 160, h: 232 },
  crouchLight: { url: donYetiCrouchLightImg, frames: 3, dur: 4, loop: false, w: 158, h: 232 },
  crouchHeavy: { url: donYetiCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 153, h: 232 },
  crouchKick: { url: donYetiCrouchKickImg, frames: 3, dur: 4, loop: false, w: 166, h: 232 },
  lightAttack: { url: donYetiLightAttackImg, frames: 3, dur: 4, loop: false, w: 217, h: 232 },
  lightAttack2: { url: donYetiLightAttack2Img, frames: 3, dur: 5, loop: false, w: 230, h: 232 },
  lightAttack3: { url: donYetiLightAttack3Img, frames: 4, dur: 4, loop: false, w: 208, h: 232, scale: 1.19 },
  heavyAttack: { url: donYetiHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 275, h: 232 },
  kick: { url: donYetiKickImg, frames: 4, dur: 4, loop: false, w: 213, h: 232 },
  jumpLight: { url: donYetiJumpLightImg, frames: 3, dur: 3, loop: true, w: 208, h: 232 },
  jumpAttack: { url: donYetiJumpAttackImg, frames: 3, dur: 5, loop: false, w: 214, h: 232 },
  jumpKick: { url: donYetiJumpKickImg, frames: 3, dur: 4, loop: false, w: 239, h: 232 },
  // Grabs and slams (batch 5). Slam 1 is the hurricanrana; slamBack is the slam behind him.
  grab: { url: donYetiGrabImg, frames: 4, dur: 4, loop: false, w: 214, h: 232 },
  carry: { url: donYetiCarryImg, frames: 4, dur: 8, loop: true, w: 175, h: 232 },
  slamHurricanrana: { url: donYetiSlamHurricanranaImg, frames: 5, dur: 5, loop: false, w: 180, h: 232 },
  slamBack: { url: donYetiSlamBackImg, frames: 4, dur: 6, loop: false, w: 210, h: 232, scale: 1.106 },
  // Strum Wave caster (↓→ + A); the flying wave art is still to come
  donStrum: { url: donYetiDonStrumImg, frames: 4, dur: 5, loop: false, w: 185, h: 232 },
  // Spin Kick (↓→ + X). spinFrames is [wind-up, turn, landing, end] as 0-based strip indexes: the turn is the kick frame (index 4).
  spinKick: { url: donYetiSpinKickImg, frames: 7, dur: 5, loop: false, w: 163, h: 232, scale: 1.02, spinFrames: [1, 4, 5, 6] },
  // Neck Thrust (the first special1 art); the Spinning Uppercut (↓→ + B) art is still to come
  special1: { url: donYetiSpecial1Img, frames: 4, dur: 5, loop: false, w: 262, h: 232 },
  // Capo Slide (↓← + A)
  special2: { url: donYetiSpecial2Img, frames: 4, dur: 5, loop: false, w: 219, h: 232 },
  // Rush and spin, →→ + A and →→ + X
  donRush: { url: donYetiDonRushImg, frames: 4, dur: 3, loop: false, w: 254, h: 232 },
  donSpin: { url: donYetiDonSpinImg, frames: 6, dur: 3, loop: false, w: 156, h: 232 },
  // The Strum Wave projectile (flying art, centred in the cell, loops)
  donStrumWave: { url: donYetiDonStrumWaveImg, frames: 4, dur: 5, loop: true, w: 131, h: 232 },
  // Circle of Fifths (ultimate): composed from his own frames by tools/sprites/don-yeti/ultimate_compose.py (strum flurry, Neck Thrust, then the rose finish). The ring FX is drawn over it.
  // Flip Kick (↓← + B): the hurricanrana frames, composed by ultimate_compose.py
  flipKick: { url: donYetiFlipKickImg, frames: 5, dur: 4, loop: false, w: 180, h: 232 },
  ultimate: { url: donYetiUltimateImg, frames: 12, dur: 5, loop: false, w: 262, h: 232 },
  // Record Player (↓→ + B): a flying guitar spin. Stand-in art, to be redone. Spins like the spin kick (fighter.js): spinFrames is [wind-up, turn, landing, end], the turn is the centre frame.
  recordPlayer: { url: donYetiRecordPlayerImg, frames: 3, dur: 5, loop: false, w: 163, h: 232, spinFrames: [0, 1, 2, 2] },
};

const TRENT_SHEETS = {
  idle: { url: trentIdleImg, frames: 4, dur: 10, loop: true, w: 152, h: 232 },
  walk: { url: trentWalkImg, frames: 6, dur: 6, loop: true, w: 142, h: 232 },
  run: { url: trentRunImg, frames: 4, dur: 4, loop: true, w: 212, h: 232 },
  block: { url: trentBlockImg, frames: 2, dur: 8, loop: true, w: 196, h: 232 },
  jumpStart: { url: trentJumpStartImg, frames: 2, dur: 6, loop: false, w: 185, h: 232 },
  jumpAir: { url: trentJumpAirImg, frames: 3, dur: 7, loop: true, w: 174, h: 232 },
  jumpLand: { url: trentJumpLandImg, frames: 1, dur: 4, loop: false, w: 245, h: 232 },
  hitLight: { url: trentHitLightImg, frames: 2, dur: 6, loop: false, w: 192, h: 232 },
  dash: { url: trentDashImg, frames: 6, dur: 4, loop: false, w: 231, h: 232 },
  backDash: { url: trentBackDashImg, frames: 6, dur: 4, loop: false, w: 182, h: 232 },
  hitHeavy: { url: trentHitHeavyImg, frames: 4, dur: 4, loop: false, w: 238, h: 232 },
  knockdown: { url: trentKnockdownImg, frames: 2, dur: 6, loop: false, w: 311, h: 232 },
  down: { url: trentDownImg, frames: 1, dur: 30, loop: true, w: 551, h: 232, scale: 0.5 },
  getUp: { url: trentGetUpImg, frames: 4, dur: 4, loop: false, w: 221, h: 232 },
  turn: { url: trentTurnImg, frames: 4, dur: 6, loop: true, w: 130, h: 232 },
  tagIn: { url: trentTagInImg, frames: 2, dur: 6, loop: false, w: 226, h: 232 },
  tagOut: { url: trentTagOutImg, frames: 2, dur: 6, loop: true, w: 200, h: 232 },
  taunt: { url: trentTauntImg, frames: 4, dur: 8, loop: true, w: 150, h: 232 },
  tauntB: { url: trentTauntBImg, frames: 3, dur: 8, loop: true, w: 168, h: 232 },
  crouchEnter: { url: trentCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 195, h: 232 },
  crouchIdle: { url: trentCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 213, h: 232 },
  crouchExit: { url: trentCrouchExitImg, frames: 2, dur: 4, loop: false, w: 174, h: 232 },
  crouchLight: { url: trentCrouchLightImg, frames: 3, dur: 4, loop: false, w: 174, h: 232 },
  crouchHeavy: { url: trentCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 187, h: 232 },
  crouchKick: { url: trentCrouchKickImg, frames: 3, dur: 4, loop: false, w: 163, h: 232 },
  lightAttack: { url: trentLightAttackImg, frames: 3, dur: 4, loop: false, w: 196, h: 232 },
  // the medium row is the second press of A, so the game plays it as lightAttack2
  lightAttack2: { url: trentLightAttack2Img, frames: 3, dur: 5, loop: false, w: 193, h: 232 },
  heavyAttack: { url: trentHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 175, h: 232 },
  kick: { url: trentKickImg, frames: 4, dur: 4, loop: false, w: 194, h: 232 },
  jumpLight: { url: trentJumpLightImg, frames: 3, dur: 3, loop: true, w: 197, h: 232 },
  // the air heavy: the bass is held over the head, so the cell is sized to fit it
  jumpAttack: { url: trentJumpAttackImg, frames: 3, dur: 5, loop: false, w: 177, h: 232 },
  jumpKick: { url: trentJumpKickImg, frames: 3, dur: 4, loop: false, w: 226, h: 232 },
  grab: { url: trentGrabImg, frames: 4, dur: 6, loop: false, w: 170, h: 232 },
  carry: { url: trentCarryImg, frames: 4, dur: 6, loop: true, w: 134, h: 232 },
  slamForward: { url: trentSlamForwardImg, frames: 3, dur: 4, loop: false, w: 195, h: 232 },
  slamBack: { url: trentSlamBackImg, frames: 4, dur: 6, loop: false, w: 195, h: 232 },
  bassPulse: { url: trentBassPulseImg, frames: 2, dur: 4, loop: true, w: 220, h: 232 },
  groovePull: { url: trentGroovePullImg, frames: 2, dur: 4, loop: true, w: 302, h: 232 },
  bassSlide: { url: trentBassSlideImg, frames: 4, dur: 4, loop: false, w: 255, h: 232 },
  bassPop: { url: trentBassPopImg, frames: 3, dur: 4, loop: false, w: 209, h: 232 },
  rhythmBreaker: { url: trentRhythmBreakerImg, frames: 4, dur: 4, loop: false, w: 192, h: 232 },
  // timing still to set for the ultimate (the prompt leaves it open); dur 5 is a placeholder
  bassDominance: { url: trentBassDominanceImg, frames: 10, dur: 5, loop: false, w: 183, h: 232 },
  lightAttack3: { url: trentLightAttack3Img, frames: 4, dur: 4, loop: false, w: 181, h: 232 },
  // Bass Rush (→→ + A) and Spinning Bass Swing (→→ + X): cut from the 4-frame and 6-frame rows (tools/sprites/trent/cut.py)
  trentBassRush: { url: trentBassRushImg, frames: 4, dur: 3, loop: false, w: 177, h: 232 },
  trentBassSpin: { url: trentBassSpinImg, frames: 6, dur: 3, loop: false, w: 140, h: 232 },
  victory: { url: trentVictoryImg, frames: 4, dur: 8, loop: false, w: 159, h: 232 },
};

// Sam (locked on the select screen until his moves and lines are in). Cut by tools/sprites/sam/cut.py from the green-screen rows
// of PROMPTS.md batches 1 and 3. Batch 1 rows are sized to the idle figure, so the block and the wind-ups match the stance.
// Batch 3 sources are drawn at a larger zoom, so each of those rows sets its own standing figure to 222 px; the jump rows sit on the
// same baseline as the rest because the game lifts the fighter in the air.
const SAM_SHEETS = {
  idle: { url: samIdleImg, frames: 4, dur: 10, loop: true, w: 114, h: 232 },
  walk: { url: samWalkImg, frames: 6, dur: 6, loop: true, w: 112, h: 232, scale: 1.26 },
  run: { url: samRunImg, frames: 4, dur: 5, loop: true, w: 133, h: 232, scale: 1.52 },
  block: { url: samBlockImg, frames: 2, dur: 8, loop: true, w: 175, h: 232, scale: 1.06 },
  lightAttack: { url: samLightAttackImg, frames: 3, dur: 4, loop: false, w: 182, h: 232, scale: 1.17 },
  heavyAttack: { url: samHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 178, h: 232, scale: 1.32, frameScale: [0.782, 1.0, 1.0] },
  kick: { url: samKickImg, frames: 4, dur: 4, loop: false, w: 162, h: 232, scale: 1.51 },
  hitLight: { url: samHitLightImg, frames: 2, dur: 6, loop: false, w: 164, h: 232 },
  jumpStart: { url: samJumpStartImg, frames: 2, dur: 6, loop: false, w: 188, h: 232, scale: 1.08, frameScale: [1.0, 0.926] },
  jumpAir: { url: samJumpAirImg, frames: 3, dur: 7, loop: true, w: 181, h: 232, scale: 1.09, frameScale: [0.917, 1.0, 1.0] },
  jumpLand: { url: samJumpLandImg, frames: 1, dur: 5, loop: false, w: 266, h: 232 },
  dash: { url: samDashImg, frames: 6, dur: 4, loop: false, w: 206, h: 232, scale: 1.05, frameScale: [1.0, 1.0, 1.0, 1.0, 1.0, 0.952] },
  hitHeavy: { url: samHitHeavyImg, frames: 4, dur: 4, loop: false, w: 180, h: 232 },
  knockdown: { url: samKnockdownImg, frames: 2, dur: 6, loop: false, w: 409, h: 232, scale: 0.7 },
  getUp: { url: samGetUpImg, frames: 4, dur: 4, loop: false, w: 196, h: 232 },
  turn: { url: samTurnImg, frames: 4, dur: 6, loop: true, w: 150, h: 232 },
  down: { url: samDownImg, frames: 1, dur: 6, loop: false, w: 732, h: 232, scale: 0.28 },
  tagIn: { url: samTagInImg, frames: 2, dur: 6, loop: false, w: 204, h: 232 },
  tagOut: { url: samTagOutImg, frames: 2, dur: 6, loop: true, w: 138, h: 232 },
  taunt: { url: samTauntImg, frames: 4, dur: 8, loop: true, w: 126, h: 232 },
  tauntB: { url: samTauntBImg, frames: 3, dur: 8, loop: true, w: 136, h: 232 },
  victory: { url: samVictoryImg, frames: 4, dur: 8, loop: false, w: 115, h: 232 },
  jumpLight: { url: samJumpLightImg, frames: 3, dur: 3, loop: true, w: 164, h: 232, scale: 1.12, frameScale: [1.0, 1.0, 0.893] },
  jumpAttack: { url: samJumpAttackImg, frames: 3, dur: 5, loop: false, w: 164, h: 232, scale: 1.15, frameScale: [0.87, 1.0, 1.0] },
  crouchEnter: { url: samCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 127, h: 232 },
  crouchIdle: { url: samCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 119, h: 232 },
  crouchExit: { url: samCrouchExitImg, frames: 2, dur: 4, loop: false, w: 112, h: 232 },
  crouchLight: { url: samCrouchLightImg, frames: 3, dur: 4, loop: false, w: 180, h: 232 },
  jumpKick: { url: samJumpKickImg, frames: 3, dur: 4, loop: false, w: 233, h: 232 },
  grab: { url: samGrabImg, frames: 4, dur: 6, loop: false, w: 141, h: 232 },
  carry: { url: samCarryImg, frames: 4, dur: 6, loop: true, w: 138, h: 232 },
  slamForward: { url: samSlamForwardImg, frames: 3, dur: 4, loop: false, w: 196, h: 232 },
  slamBack: { url: samSlamBackImg, frames: 4, dur: 6, loop: false, w: 147, h: 232 },
  crouchHeavy: { url: samCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 149, h: 232 },
  crouchKick: { url: samCrouchKickImg, frames: 3, dur: 4, loop: false, w: 178, h: 232 },
  lightAttack2: { url: samLightAttack2Img, frames: 3, dur: 5, loop: false, w: 177, h: 232 },
  lightAttack3: { url: samLightAttack3Img, frames: 4, dur: 4, loop: false, w: 147, h: 232 },
  special1: { url: samSpecial1Img, frames: 3, dur: 4, loop: false, w: 176, h: 232, scale: 1.04, frameScale: [1.0, 1.0, 0.962] },
  // Drum Solo's fall and stick spin (drumFall.js drives these frames by hand, so dur only matters if they play on their own)
  ultFall: { url: samUltFallImg, frames: 4, dur: 4, loop: true, w: 130, h: 232 },
  ultSpin: { url: samUltSpinImg, frames: 6, dur: 6, loop: false, w: 148, h: 232 },
  // Throw poses for Cymbal Toss and Stick Throw (moves.js SAM_SPECIALS)
  samCymbalThrow: { url: samCymbalThrowImg, frames: 3, dur: 4, loop: false, w: 262, h: 232 },
  samStickThrow: { url: samStickThrowImg, frames: 3, dur: 4, loop: false, w: 173, h: 232 },
  // Rush and spin, →→ + A and →→ + X (moves.js FORWARD_SPECIALS)
  samDrumRush: { url: samDrumRushImg, frames: 4, dur: 3, loop: false, w: 198, h: 232 },
  samCymbalSpin: { url: samCymbalSpinImg, frames: 6, dur: 3, loop: false, w: 190, h: 232 },
  // back specials (moves.js BACK_SPECIALS.Sam), built from his own frames: Cool Down (↓← + A) is a taunt into the shrug and flurry,
  // Back Slam (↓← + B) is a crouch, the overhead swing and the slam with its dust, then up
  samCoolDown: { url: samCoolDownImg, frames: 4, dur: 4, loop: false, w: 200, h: 232 },
  samBackHeavy: { url: samBackHeavyImg, frames: 4, dur: 5, loop: false, w: 200, h: 232 },
  special2: { url: samSpecial2Img, frames: 3, dur: 4, loop: false, w: 172, h: 232 },
  ultimate: { url: samUltimateImg, frames: 4, dur: 5, loop: false, w: 141, h: 232 },
};

// Ninja is not a roster fighter yet (playable or gauntlet-only is still open), so the sheets are registered
// but not in the preload list. Add "Ninja" to that list when the fighter is added to the roster.
const NINJA_SHEETS = {
  idle: { url: ninjaIdleImg, frames: 4, dur: 10, loop: true, w: 174, h: 232 },
  walk: { url: ninjaWalkImg, frames: 6, dur: 6, loop: true, w: 175, h: 232 },
  run: { url: ninjaRunImg, frames: 4, dur: 5, loop: true, w: 227, h: 232 },
  block: { url: ninjaBlockImg, frames: 2, dur: 8, loop: true, w: 191, h: 232 },
  jumpStart: { url: ninjaJumpStartImg, frames: 2, dur: 5, loop: false, w: 173, h: 232 },
  jumpAir: { url: ninjaJumpAirImg, frames: 3, dur: 6, loop: true, w: 244, h: 276, scale: 0.838 },
  jumpLand: { url: ninjaJumpLandImg, frames: 1, dur: 4, loop: false, w: 237, h: 232 },
  dash: { url: ninjaDashImg, frames: 6, dur: 3, loop: false, w: 177, h: 232 },
  hitLight: { url: ninjaHitLightImg, frames: 2, dur: 5, loop: false, w: 183, h: 232 },
  hitHeavy: { url: ninjaHitHeavyImg, frames: 4, dur: 4, loop: false, w: 240, h: 232 },
  knockdown: { url: ninjaKnockdownImg, frames: 2, dur: 6, loop: false, w: 336, h: 232 },
  down: { url: ninjaDownImg, frames: 1, dur: 6, loop: false, w: 584, h: 232 },
  getUp: { url: ninjaGetUpImg, frames: 4, dur: 4, loop: false, w: 283, h: 232 },
  turn: { url: ninjaTurnImg, frames: 4, dur: 5, loop: true, w: 184, h: 232 },
  tagIn: { url: ninjaTagInImg, frames: 2, dur: 6, loop: false, w: 218, h: 239 },
  tagOut: { url: ninjaTagOutImg, frames: 2, dur: 6, loop: true, w: 176, h: 232 },
  taunt: { url: ninjaTauntImg, frames: 4, dur: 8, loop: true, w: 177, h: 257 },
  tauntB: { url: ninjaTauntBImg, frames: 3, dur: 8, loop: true, w: 132, h: 279, scale: 0.835 },
  victory: { url: ninjaVictoryImg, frames: 4, dur: 8, loop: false, w: 161, h: 232 },
  crouchEnter: { url: ninjaCrouchEnterImg, frames: 2, dur: 4, loop: false, w: 190, h: 232 },
  crouchIdle: { url: ninjaCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 216, h: 232 },
  crouchKick: { url: ninjaCrouchKickImg, frames: 3, dur: 4, loop: false, w: 315, h: 232 },
  lightAttack: { url: ninjaLightAttackImg, frames: 3, dur: 3, loop: false, w: 409, h: 232 },
  lightAttack2: { url: ninjaLightAttack2Img, frames: 3, dur: 4, loop: false, w: 349, h: 232 },
  lightAttack3: { url: ninjaLightAttack3Img, frames: 4, dur: 4, loop: false, w: 232, h: 320 },
  heavyAttack: { url: ninjaHeavyAttackImg, frames: 3, dur: 5, loop: false, w: 262, h: 232 },
  kick: { url: ninjaKickImg, frames: 4, dur: 4, loop: false, w: 241, h: 232 },
  jumpLight: { url: ninjaJumpLightImg, frames: 3, dur: 3, loop: true, w: 276, h: 232 },
  jumpAttack: { url: ninjaJumpAttackImg, frames: 3, dur: 5, loop: false, w: 232, h: 272 },
  jumpKick: { url: ninjaJumpKickImg, frames: 3, dur: 4, loop: false, w: 290, h: 232 },
  grab: { url: ninjaGrabImg, frames: 4, dur: 5, loop: false, w: 211, h: 232 },
  carry: { url: ninjaCarryImg, frames: 4, dur: 6, loop: true, w: 172, h: 232 },
  ninjaShuriken: { url: ninjaShurikenImg, frames: 3, dur: 4, loop: false, w: 204, h: 232 },
  slamBack: { url: ninjaSlamBackImg, frames: 4, dur: 6, loop: false, w: 249, h: 259 },
  ninjaSmoke: { url: ninjaSmokeImg, frames: 4, dur: 4, loop: false, w: 242, h: 265 },
  ninjaBlinkCut: { url: ninjaBlinkCutImg, frames: 4, dur: 3, loop: false, w: 322, h: 260 },
  ninjaSpinCut: { url: ninjaSpinCutImg, frames: 6, dur: 3, loop: false, w: 197, h: 236 },
  // Blade Storm plays its six frames forward and back (11 steps), so the 58-tick move has enough motion
  ninjaBladeStorm: { url: ninjaBladeStormImg, frames: 11, dur: 3, loop: false, w: 223, h: 274 },
  // White Ninja's own ultimate, White Storm: the blink-cut frames played forward and back (7 steps)
  ninjaWhiteStorm: { url: ninjaWhiteStormImg, frames: 7, dur: 3, loop: false, w: 322, h: 260 },
  crouchLight: { url: ninjaCrouchLightImg, frames: 3, dur: 4, loop: false, w: 312, h: 232 },
  crouchExit: { url: ninjaCrouchExitImg, frames: 2, dur: 4, loop: false, w: 177, h: 232 },
  crouchHeavy: { url: ninjaCrouchHeavyImg, frames: 3, dur: 5, loop: false, w: 290, h: 232 },
  slamForward: { url: ninjaSlamForwardImg, frames: 3, dur: 4, loop: false, w: 222, h: 232 },
};

// the White Ninja (the final gauntlet boss): the same frames as NINJA_SHEETS with the outfit recoloured white
const NINJA_WHITE_URLS = {
  idle: ninjaWhiteIdleImg,
  walk: ninjaWhiteWalkImg,
  run: ninjaWhiteRunImg,
  block: ninjaWhiteBlockImg,
  jumpStart: ninjaWhiteJumpStartImg,
  jumpAir: ninjaWhiteJumpAirImg,
  jumpLand: ninjaWhiteJumpLandImg,
  dash: ninjaWhiteDashImg,
  hitLight: ninjaWhiteHitLightImg,
  hitHeavy: ninjaWhiteHitHeavyImg,
  knockdown: ninjaWhiteKnockdownImg,
  down: ninjaWhiteDownImg,
  getUp: ninjaWhiteGetUpImg,
  turn: ninjaWhiteTurnImg,
  tagIn: ninjaWhiteTagInImg,
  tagOut: ninjaWhiteTagOutImg,
  taunt: ninjaWhiteTauntImg,
  tauntB: ninjaWhiteTauntBImg,
  victory: ninjaWhiteVictoryImg,
  crouchEnter: ninjaWhiteCrouchEnterImg,
  crouchIdle: ninjaWhiteCrouchIdleImg,
  crouchKick: ninjaWhiteCrouchKickImg,
  lightAttack: ninjaWhiteLightAttackImg,
  lightAttack2: ninjaWhiteLightAttack2Img,
  lightAttack3: ninjaWhiteLightAttack3Img,
  heavyAttack: ninjaWhiteHeavyAttackImg,
  kick: ninjaWhiteKickImg,
  jumpLight: ninjaWhiteJumpLightImg,
  jumpAttack: ninjaWhiteJumpAttackImg,
  jumpKick: ninjaWhiteJumpKickImg,
  grab: ninjaWhiteGrabImg,
  carry: ninjaWhiteCarryImg,
  ninjaShuriken: ninjaWhiteShurikenImg,
  slamBack: ninjaWhiteSlamBackImg,
  ninjaSmoke: ninjaWhiteSmokeImg,
  ninjaBlinkCut: ninjaWhiteBlinkCutImg,
  ninjaSpinCut: ninjaWhiteSpinCutImg,
  ninjaBladeStorm: ninjaWhiteBladeStormImg,
  ninjaWhiteStorm: ninjaWhiteStormImg,
  crouchLight: ninjaWhiteCrouchLightImg,
  crouchExit: ninjaWhiteCrouchExitImg,
  crouchHeavy: ninjaWhiteCrouchHeavyImg,
  slamForward: ninjaWhiteSlamForwardImg,
};
const NINJA_WHITE_SHEETS = Object.fromEntries(
  Object.entries(NINJA_SHEETS).map(([anim, s]) => [anim, { ...s, url: NINJA_WHITE_URLS[anim] }]),
);

function installSprites() {
  if (!spritesInstalled) {
    spritesInstalled = true;
    // JT is fully on his new sprite set (the old v3 set is retired)
    Object.assign(FIGHTER_ANIMS.JT, SPRITE_SHEETS.JT);
    FIGHTER_ANIMS.Hew = SPRITE_SHEETS.Hew;
    FIGHTER_ANIMS.Donny = SPRITE_SHEETS.Donny;
    // Ronny: his own cut sheets (tools/sprites/ronny/cut.py). 256 px cells like Donny's, so he draws at Donny's size with BODY_SCALE 0.585.
    // Anything not listed in this block still inherits Donny's frames; the rows listed here are his own.
    // Ronny has his own art only: no Donny sheets are spread in (they showed Donny's hat throw, mic stand, wave and scream on Ronny)
    FIGHTER_ANIMS.Ronny = {
      idle: { url: ronnyIdleImg, frames: 4, dur: 10, loop: true, w: 137, h: 256 },
      walk: { url: ronnyWalkImg, frames: 6, dur: 6, loop: true, w: 120, h: 256 },
      jumpAir: { url: ronnyJumpAirImg, frames: 3, dur: 7, loop: true, w: 169, h: 256 },
      hitLight: { url: ronnyHitLightImg, frames: 2, dur: 6, loop: false, w: 173, h: 256 },
      hitHeavy: { url: ronnyHitHeavyImg, frames: 2, dur: 4, loop: false, w: 192, h: 256 },
      knockdown: { url: ronnyKnockdownImg, frames: 2, dur: 6, loop: false, w: 194, h: 256 },
      down: { url: ronnyDownImg, frames: 1, dur: 6, loop: false, w: 200, h: 256 },
      getUp: { url: ronnyGetUpImg, frames: 3, dur: 4, loop: false, w: 184, h: 256 },
      block: { url: ronnyBlockImg, frames: 2, dur: 8, loop: true, w: 169, h: 256 },
      victory: { url: ronnyVictoryImg, frames: 2, dur: 16, loop: true, w: 149, h: 256 },
      lightAttack: { url: ronnyLightAttackImg, frames: 3, dur: 4, loop: false, w: 179, h: 256 },
      lightAttack2: { url: ronnyLightAttack2Img, frames: 3, dur: 4, loop: false, w: 184, h: 256 },
      lightAttack3: { url: ronnyLightAttack3Img, frames: 3, dur: 4, loop: false, w: 193, h: 256 },
      heavyAttack: { url: ronnyHeavyAttackImg, frames: 3, dur: 4, loop: false, w: 170, h: 256 },
      kick: { url: ronnyKickImg, frames: 3, dur: 4, loop: false, w: 190, h: 256 },
      ronnyNoise: { url: ronnyNoiseImg, frames: 4, dur: 4, loop: false, w: 211, h: 256 },
      ronnyZoning: { url: ronnyZoningImg, frames: 4, dur: 4, loop: false, w: 183, h: 256 },
      ronnyClosure: { url: ronnyClosureImg, frames: 6, dur: 4, loop: false, w: 163, h: 256 },
      ronnyDividend: { url: ronnyDividendImg, frames: 4, dur: 4, loop: false, w: 210, h: 256 },
      ronnyLevitate: { url: ronnyLevitateImg, frames: 4, dur: 6, loop: true, w: 162, h: 256 },
      // Tornado Eviction: the spin is the wind-up (1), the kick turning in the air (3), coming down (6), recovering (7)
      ronnyTornado: { url: ronnyTornadoImg, frames: 8, dur: 5, loop: false, w: 155, h: 256, spinFrames: [1, 3, 6, 7] },
      // the throw (the grab move plays the grab key): arms out to take hold, the hold, the throw, back out
      grab: { url: ronnyGrabImg, frames: 4, dur: 4, loop: false, w: 164, h: 256 },
      // the taunt: the base intro taunt, a smug sway with the keytar
      taunt: { url: ronnyTauntImg, frames: 4, dur: 8, loop: true, w: 142, h: 256 },
      // the second half of the intro taunt (animator.js TAUNT_EXTRA): one standing pose
      ronnyTaunt: { url: ronnyTauntPoseImg, frames: 1, dur: 8, loop: true, w: 142, h: 256 },
      // Coin Toss (↓← + A): the hand into the pocket, the flick, the arm out, back to the keytar
      ronnyCoinToss: { url: ronnyCoinTossImg, frames: 4, dur: 4, loop: false, w: 175, h: 256 },
      // the crouch rows and the low sweep: a crouch is 156 px tall (Donny's crouch height), not a stand's 184
      crouchIdle: { url: ronnyCrouchIdleImg, frames: 2, dur: 12, loop: true, w: 153, h: 256 },
      crouchLight: { url: ronnyCrouchLightImg, frames: 3, dur: 4, loop: false, w: 174, h: 256 },
      crouchHeavy: { url: ronnyCrouchHeavyImg, frames: 3, dur: 4, loop: false, w: 178, h: 256 },
      sweep: { url: ronnySweepImg, frames: 3, dur: 4, loop: false, w: 213, h: 256 },
      // the air rows: the punch, and the belly drop (the heavy)
      jumpPunch: { url: ronnyJumpPunchImg, frames: 3, dur: 4, loop: false, w: 200, h: 256 },
      jumpAttack: { url: ronnyJumpAttackImg, frames: 3, dur: 4, loop: false, w: 183, h: 256 },
      // the groove taunt, played while the groove is up (animator.js)
      tauntB: { url: ronnyTauntBImg, frames: 4, dur: 8, loop: true, w: 174, h: 256 },
      // the carry (holding a foe after a grab): arms out at the waist, bouncing a little
      carry: { url: ronnyCarryImg, frames: 2, dur: 8, loop: true, w: 184, h: 256 },
      // the tag-out: one arm up to the partner, turning away, walking off
      tagOut: { url: ronnyTagOutImg, frames: 3, dur: 6, loop: false, w: 169, h: 256 },
      // the tag-in: running in low, sliding in on one knee, standing ready
      tagIn: { url: ronnyTagInImg, frames: 3, dur: 6, loop: false, w: 205, h: 256 },
      // the air kick: knee tucked, the leg kicked out in the air, pulling back
      jumpKick: { url: ronnyJumpKickImg, frames: 3, dur: 4, loop: false, w: 219, h: 256 },
      // belly body slam (B while carrying): jumps with the foe, lets go, belly drop on frame 3, kneels on frame 4
      slamBelly: { url: ronnySlamBellyImg, frames: 4, dur: 8, loop: false, w: 247, h: 256 },
      // back suplex (Y while carrying): hooks him at the waist, lifts overhead, arches back and drops the foe behind
      slamSuplex: { url: ronnySlamSuplexImg, frames: 3, dur: 10, loop: false, w: 203, h: 256 },
    };
    // the moves that have a sheet of his own in the same pose; any other animation with no sheet falls back to his idle (animator.js)
    FIGHTER_ANIMS.Ronny.run = FIGHTER_ANIMS.Ronny.walk;
    FIGHTER_ANIMS.Ronny.dash = FIGHTER_ANIMS.Ronny.walk;
    FIGHTER_ANIMS.Ronny.jump = FIGHTER_ANIMS.Ronny.jumpAir;
    FIGHTER_ANIMS.Ronny.jumpStart = FIGHTER_ANIMS.Ronny.jumpAir;
    FIGHTER_ANIMS.Ronny.hurt = FIGHTER_ANIMS.Ronny.hitLight;
    FIGHTER_ANIMS.Ronny.throw = FIGHTER_ANIMS.Ronny.grab;
    FIGHTER_ANIMS.Ronny.crouch = FIGHTER_ANIMS.Ronny.crouchIdle;
    FIGHTER_ANIMS.Ronny.crouchEnter = FIGHTER_ANIMS.Ronny.crouchIdle;
    FIGHTER_ANIMS.Ronny.crouchExit = FIGHTER_ANIMS.Ronny.crouchIdle;
    FIGHTER_ANIMS.Dummy = SPRITE_SHEETS.Dummy;
    FIGHTER_ANIMS.Jackson = SPRITE_SHEETS.Jackson;
    FIGHTER_ANIMS.Greg = SPRITE_SHEETS.Greg;
    FIGHTER_ANIMS.Johnny = SPRITE_SHEETS.Johnny;
    FIGHTER_ANIMS.Amber = SPRITE_SHEETS.Amber;
    FIGHTER_ANIMS["Stan Lee"] = SPRITE_SHEETS["Stan Lee"];
    FIGHTER_ANIMS.Bird = SPRITE_SHEETS.Bird;
    FIGHTER_ANIMS["Buddy Harley"] = BUDDY_SHEETS;
    FIGHTER_ANIMS.Phil = PHIL_SHEETS;
    FIGHTER_ANIMS["J.E.D."] = JED_SHEETS;
    FIGHTER_ANIMS.Trent = TRENT_SHEETS;
    FIGHTER_ANIMS["Don Yeti"] = DON_YETI_SHEETS;
    FIGHTER_ANIMS.Sam = SAM_SHEETS;
    FIGHTER_ANIMS.Ninja = NINJA_SHEETS;
    FIGHTER_ANIMS["White Ninja"] = NINJA_WHITE_SHEETS;
    FIGHTER_ANIMS.Zach = SPRITE_SHEETS.Zach;
    FIGHTER_ANIMS.Halvorsen = HALVORSEN_SHEETS;
    ["JT", "Hew", "Donny", "Dummy", "Jackson", "Greg", "Johnny", "Amber", "Stan Lee", "Bird", "Zach", "Buddy Harley", "Phil", "J.E.D.", "Trent", "Sam", "Don Yeti", "Ninja", "White Ninja"].forEach((id) => preloadFighter(id));
  }
}

installSprites();
