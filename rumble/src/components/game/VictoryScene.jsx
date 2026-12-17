import { useEffect, useRef, useState } from "react";
import "../../game/sprites/sheets"; // fills FIGHTER_ANIMS with each fighter's victory strip
import { FIGHTER_ANIMS, PORTRAIT_ART } from "../../game/sprites/manifest";
import { sfxGiggle } from "../../game/audio/sfx";
import { pickVictoryLine } from "../../game/victoryLines";
import { storyFor } from "../../game/victoryStories";
import { SIGN_TEXT, STANDING_HEIGHT, STANDING_LINE, sceneFor } from "../../game/victoryScenes";

// The arcade ending. SceneController fades the screen to black and then mounts this, which fades back up on the winner's room
// while the title theme plays. Every room keeps its own proportions, and the figures are sized from the same rule (victoryScenes.js).
const FRAME_MS = 170;
const CLIP_DELAY_MS = 2200; // the still holds this long, then the scene's clip (if it has one) plays over the room
const CRAWL_PX_PER_S = 26; // how fast the story scrolls up when the scene is not timed
const CRAWL_MASK = "linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent)"; // a soft edge, so the story reads right to the top and bottom
const CRAWL_END_PAD = 28; // px kept between the story and the top or bottom of the box, which the mask fades (at least a tenth of the box)
const ROOM_VH = 44; // the room's height as a share of the screen, leaving space under it for the story
const HOLD_MS = 4000; // once the story is read and the clip has ended, the last frame holds this long
const FADE_MS = 1000; // then the screen fades to black (mpr-fade-to-black, 1 s) and the title comes up
const KEYS = ["Enter", "Space", "Escape", "KeyF", "KeyJ", "KeyB"];

// absolutely placed figure: x is the centre (percent across), bottom is the feet line (percent down), height is percent of the room
const place = (x, bottom, height) => ({
  position: "absolute",
  left: `${x}%`,
  bottom: `${100 - bottom}%`,
  height: `${height}%`,
  transform: "translateX(-50%)",
});

// a strip of frames side by side, stepped through in turn
function Strip({ url, frames, fw, fh, pixel, style }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (frames < 2) {
      return undefined;
    }
    const t = setInterval(() => setFrame((f) => (f + 1) % frames), FRAME_MS);
    return () => clearInterval(t);
  }, [frames]);
  return (
    <div
      style={{
        ...style,
        aspectRatio: `${fw} / ${fh}`,
        backgroundImage: `url(${url})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${frames * 100}% 100%`,
        backgroundPosition: `${(frame / Math.max(frames - 1, 1)) * 100}% 0`,
        imageRendering: pixel ? "pixelated" : undefined,
      }}
    />
  );
}

// a fighter's victory pose: their own victory strip, or their portrait if they have none
function Winner({ player, x, bottom = STANDING_LINE, height = STANDING_HEIGHT, scale = 1, pixel }) {
  const style = place(x, bottom, height * scale);
  const victory = FIGHTER_ANIMS[player]?.victory;
  if (victory) {
    return <Strip url={victory.url} frames={victory.frames} fw={victory.w} fh={victory.h} pixel={pixel} style={style} />;
  }
  const portrait = PORTRAIT_ART[player];
  return portrait ? <img src={portrait} alt="" draggable={false} style={style} /> : null;
}

// the highway sign: an SVG, so the lettering scales with the sign
function HighwaySign({ x, bottom, height }) {
  return (
    <svg viewBox="0 0 200 100" role="img" aria-label={SIGN_TEXT.join(" ")} style={{ ...place(x, bottom, height), aspectRatio: "2 / 1" }}>
      <rect x="2" y="2" width="196" height="96" rx="6" fill="#1d5b3a" stroke="#f4f4f4" strokeWidth="4" />
      <text x="100" y="40" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="22" fill="#f4f4f4">
        {SIGN_TEXT[0]}
      </text>
      <text x="100" y="80" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="30" fill="#f4f4f4">
        {SIGN_TEXT[1]}
      </text>
    </svg>
  );
}

// a car still with a SOLD card in the windshield: the card is an SVG laid over the sprite, so it scales with the car
function SoldCar({ src, x, bottom, height }) {
  return (
    <div style={place(x, bottom, height)}>
      <img src={src} alt="" draggable={false} style={{ display: "block", height: "100%", width: "auto" }} />
      <svg viewBox="0 0 120 56" role="img" aria-label="Sold" style={{ position: "absolute", left: "28%", top: "19%", width: "21%" }}>
        <rect x="3" y="3" width="114" height="50" rx="4" fill="#ffffff" stroke="#111111" strokeWidth="4" transform="rotate(-6 60 28)" />
        <text x="60" y="41" textAnchor="middle" fontFamily="Arial Black, Arial, Helvetica, sans-serif" fontWeight="900" fontSize="34" fill="#c8102e" transform="rotate(-6 60 28)">
          SOLD
        </text>
      </svg>
    </div>
  );
}

function Figure({ player, f }) {
  switch (f.kind) {
    case "winner":
      return <Winner player={player} x={f.x} bottom={f.bottom} height={f.height} scale={f.scale} pixel={f.pixel} />;
    case "member":
      return <Winner player={f.name} x={f.x} bottom={f.bottom} height={f.height} />;
    case "still":
      if (f.sold) {
        return <SoldCar src={f.src} x={f.x} bottom={f.bottom} height={f.height} />;
      }
      return (
        <img
          src={f.src}
          alt=""
          draggable={false}
          style={{ ...place(f.x, f.bottom, f.height), width: "auto", imageRendering: f.pixel ? "pixelated" : undefined }}
        />
      );
    case "cycle":
      return <Strip url={f.src} frames={f.frames} fw={f.fw} fh={f.fh} pixel={f.pixel} style={place(f.x, f.bottom, f.height)} />;
    case "sign":
      return <HighwaySign x={f.x} bottom={f.bottom} height={f.height} />;
    default:
      return null;
  }
}

// the bike rides across the room, left to right, and the scene ends once it is out of frame. ride.seconds is the crossing time.
function Ride({ ride, room, go, onEnd }) {
  const ref = useRef(null);
  const sheet = FIGHTER_ANIMS[ride.sprite]?.[ride.anim];
  // the bike's width as a share of the room's width, worked out from its height as a share of the room's height
  const width = ride.height * (room.h / room.w) * (sheet ? sheet.w / sheet.h : 1.6);
  useEffect(() => {
    if (!go) {
      return undefined;
    }
    let raf = 0;
    let startAt = null;
    let finished = false;
    const frame = (now) => {
      if (startAt === null) {
        startAt = now;
      }
      const t = Math.min(1, (now - startAt) / (ride.seconds * 1000));
      if (ref.current) {
        ref.current.style.left = `${-width + (100 + width) * t}%`;
      }
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else if (!finished) {
        finished = true;
        onEnd();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [go]);
  return (
    <img
      ref={ref}
      src={sheet?.url}
      alt=""
      draggable={false}
      style={{ position: "absolute", bottom: `${100 - ride.bottom}%`, left: `${-width}%`, height: `${ride.height}%`, width: "auto" }}
    />
  );
}

// the story: it scrolls up under the room and stops with its last line showing. `seconds` times the whole crawl (used when
// the scene is timed); otherwise it scrolls at CRAWL_PX_PER_S. `fill`: the box is the whole height of its parent. `exitTop`: the story
// scrolls until it is fully above the top, not just until its last line shows (the arcade invite uses both).
export function Crawl({ paragraphs, go, seconds, width, onFinish, fill = false, exitTop = false }) {
  const boxRef = useRef(null);
  const textRef = useRef(null);
  // the latest onFinish, read when the crawl ends (kept out of the effect's deps so a re-render doesn't restart the scroll)
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  useEffect(() => {
    let raf = 0;
    let startAt = null;
    const frame = (now) => {
      const box = boxRef.current;
      const text = textRef.current;
      if (!box || !text) {
        return;
      }
      const from = box.clientHeight; // the text starts just below the box
      // the mask fades the top and bottom tenth of the box, so the story stops clear of both: a short story sits centred, and a
      // long one stops with its last line just above the faded bottom
      const pad = Math.max(CRAWL_END_PAD, from * 0.1);
      const room = from - text.offsetHeight;
      const to = exitTop ? -text.offsetHeight : (room >= 2 * pad ? room / 2 : room - pad);
      if (!go) {
        text.style.transform = `translateY(${from}px)`;
        raf = requestAnimationFrame(frame);
        return;
      }
      if (startAt === null) {
        startAt = now;
      }
      const ms = seconds ? seconds * 1000 : ((from - to) / CRAWL_PX_PER_S) * 1000;
      const t = Math.min(1, (now - startAt) / ms);
      text.style.transform = `translateY(${from + (to - from) * t}px)`;
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        finishRef.current?.(); // the whole story has scrolled past: every line has been on screen
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [go, paragraphs, seconds]);
  return (
    <div ref={boxRef} className="relative overflow-hidden" style={{ width, height: fill ? "100%" : "clamp(150px, 32vh, 280px)", WebkitMaskImage: CRAWL_MASK, maskImage: CRAWL_MASK }}>
      <div ref={textRef} className="absolute left-0 right-0 top-0 text-center text-paper leading-relaxed" style={{ transform: "translateY(100%)" }}>
        {paragraphs.map((p, i) => (
          <p key={i} style={{ margin: "0 0 0.8em" }}>
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

export function VictoryScene({ player, onDone, doneLabel = "BACK TO TITLE" }) {
  const scene = sceneFor(player);
  const { room, clip, ride } = scene;
  const [line] = useState(() => pickVictoryLine(player));
  // Phil giggles when his win line comes up
  useEffect(() => {
    if (player === "Phil") {
      sfxGiggle();
    }
  }, []);
  const [ready, setReady] = useState(false);
  // a scene can have a short silent clip (clips/<name>.mp4, see victoryScenes.js). The still holds first: the clip loads from
  // the start but stays hidden until CLIP_DELAY_MS, then starts, and covers the room only once its first frame is playing.
  // Then it freezes on its last frame and the scene can be left. A missing or broken file is skipped.
  const [clipOn, setClipOn] = useState(false); // the clip's time has come, so it is started
  const [clipShowing, setClipShowing] = useState(false); // its first frame is playing, so it covers the still
  const [clipDone, setClipDone] = useState(!clip);
  const [crawlDone, setCrawlDone] = useState(false); // the whole story has scrolled past, so it has all been readable
  const [leaving, setLeaving] = useState(false); // the screen is fading to black, then onDone takes it to the next screen
  const videoRef = useRef(null);
  const roomWidth = `min(100%, calc(${ROOM_VH}vh * ${room.w / room.h}))`;
  // onDone is read when the fade ends (kept out of the timer's deps, so a re-render of the parent doesn't restart it)
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // the button and the keys work once the fade has finished, so a held key from the fight cannot skip it
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, []);
  // the last frame holds while the story is read, then HOLD_MS more once both the story and the clip are done
  useEffect(() => {
    if (!ready || !crawlDone || !clipDone || leaving) {
      return undefined;
    }
    const t = setTimeout(() => setLeaving(true), HOLD_MS);
    return () => clearTimeout(t);
  }, [ready, crawlDone, clipDone, leaving]);
  useEffect(() => {
    if (!leaving) {
      return undefined;
    }
    const t = setTimeout(() => doneRef.current(), FADE_MS);
    return () => clearTimeout(t);
  }, [leaving]);
  // leaving early (the button or a key) fades the same way; it is only offered once the clip has ended
  const leave = () => setLeaving(true);
  useEffect(() => {
    if (!clip) {
      return undefined;
    }
    const t = setTimeout(() => setClipOn(true), CLIP_DELAY_MS);
    return () => clearTimeout(t);
  }, [clip]);

  // the clip is not shown: it is dropped, and the scene can be left
  const dropClip = () => {
    setClipOn(false);
    setClipShowing(false);
    setClipDone(true);
  };
  useEffect(() => {
    const v = videoRef.current;
    if (!clipOn || !v) {
      return;
    }
    v.play()?.catch(dropClip);
  }, [clipOn]);

  // a key during the clip jumps it to the end. That needs the browser to be able to seek (HTTP range support); when it
  // cannot, or the clip has not started yet, the clip is dropped instead so the scene is never stuck with a disabled button.
  const skipClip = () => {
    const v = videoRef.current;
    const canSeek = clipShowing && v && Number.isFinite(v.duration) && v.seekable.length > 0 && v.seekable.end(0) >= v.duration - 0.1;
    if (canSeek) {
      v.currentTime = v.duration - 0.05;
    } else {
      v?.pause();
      dropClip();
    }
  };
  useEffect(() => {
    if (!ready) {
      return undefined;
    }
    const onKey = (e) => {
      if (!KEYS.includes(e.code)) {
        return;
      }
      e.preventDefault();
      if (clipDone) {
        leave();
      } else {
        skipClip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, clipDone, clipShowing]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-ink p-3 text-paper">
      <div className="relative overflow-hidden rounded border-4 border-ink" style={{ width: roomWidth, aspectRatio: `${room.w} / ${room.h}` }}>
        <img src={room.src} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
        {scene.figures.map((f, i) => (
          <Figure key={i} player={player} f={f} />
        ))}
        {ride && <Ride ride={ride} room={room} go={ready} onEnd={onDone} />}
        {clip && (
          <video
            ref={videoRef}
            src={clip.src}
            muted
            playsInline
            preload="auto"
            onPlaying={() => setClipShowing(true)}
            onEnded={() => setClipDone(true)}
            onError={dropClip}
            style={{ opacity: clipShowing ? 1 : 0 }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </div>
      <div className="font-display text-sm text-electric-yellow">{scene.title}</div>
      <p className="font-display text-lg text-center max-w-xl">&ldquo;{line}&rdquo;</p>
      <Crawl paragraphs={storyFor(player)} go={ready} seconds={ride?.seconds} width={roomWidth} onFinish={() => setCrawlDone(true)} />
      <button
        type="button"
        disabled={!ready || !clipDone || leaving}
        onClick={leave}
        className="border-2 border-hot-pink bg-hot-pink text-ink px-6 py-2 font-display text-lg hover:bg-ink hover:text-hot-pink disabled:opacity-40"
      >
        {doneLabel}
      </button>
      <div className="fixed inset-0 z-50 bg-black pointer-events-none" style={{ animation: "mpr-fade-from-black 1.2s ease-out forwards" }} />
      {leaving && <div className="fixed inset-0 z-50 bg-black pointer-events-none" style={{ animation: `mpr-fade-to-black ${FADE_MS}ms ease-in forwards` }} />}
    </div>
  );
}
