import { useEffect, useRef, useState } from "react";
import "../../game/sprites/sheets"; // fills FIGHTER_ANIMS with each fighter's victory strip
import { FIGHTER_ANIMS, PORTRAIT_ART } from "../../game/sprites/manifest";
import { pickVictoryLine } from "../../game/victoryLines";
import { storyFor } from "../../game/victoryStories";
import { SIGN_TEXT, STANDING_HEIGHT, STANDING_LINE, sceneFor } from "../../game/victoryScenes";

// The arcade ending. SceneController fades the screen to black and then mounts this, which fades back up on the winner's room
// while the title theme plays. Every room keeps its own proportions, and the figures are sized from the same rule (victoryScenes.js).
const FRAME_MS = 170;
const CLIP_DELAY_MS = 2200; // the still holds this long, then the scene's clip (if it has one) plays over the room
const CRAWL_PX_PER_S = 26; // how fast the story scrolls up when the scene is not timed
const CRAWL_MASK = "linear-gradient(to bottom, transparent, #000 16%, #000 84%, transparent)";
const CRAWL_END_PAD = 28; // px kept between the last line and the bottom of the box, which the mask fades
const ROOM_VH = 54; // the room's height as a share of the screen, leaving space under it for the story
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

function Figure({ player, f }) {
  switch (f.kind) {
    case "winner":
      return <Winner player={player} x={f.x} bottom={f.bottom} height={f.height} scale={f.scale} pixel={f.pixel} />;
    case "member":
      return <Winner player={f.name} x={f.x} bottom={f.bottom} height={f.height} />;
    case "still":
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
// the scene is timed); otherwise it scrolls at CRAWL_PX_PER_S.
function Crawl({ paragraphs, go, seconds, width }) {
  const boxRef = useRef(null);
  const textRef = useRef(null);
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
      const to = Math.min(0, from - text.offsetHeight - CRAWL_END_PAD); // and stops with its last line just above the faded bottom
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
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [go, paragraphs, seconds]);
  return (
    <div ref={boxRef} className="relative overflow-hidden" style={{ width, height: "clamp(80px, 20vh, 150px)", WebkitMaskImage: CRAWL_MASK, maskImage: CRAWL_MASK }}>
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
  const [ready, setReady] = useState(false);
  // a scene can have a short silent clip (clips/<name>.mp4, see victoryScenes.js). The still holds first: the clip loads from
  // the start but stays hidden until CLIP_DELAY_MS, then starts, and covers the room only once its first frame is playing.
  // Then it freezes on its last frame and the scene can be left. A missing or broken file is skipped.
  const [clipOn, setClipOn] = useState(false); // the clip's time has come, so it is started
  const [clipShowing, setClipShowing] = useState(false); // its first frame is playing, so it covers the still
  const [clipDone, setClipDone] = useState(!clip);
  const videoRef = useRef(null);
  const roomWidth = `min(100%, calc(${ROOM_VH}vh * ${room.w / room.h}))`;

  // the button and the keys work once the fade has finished, so a held key from the fight cannot skip it
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, []);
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
        onDone();
      } else {
        skipClip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, clipDone, clipShowing, onDone]);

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
      <Crawl paragraphs={storyFor(player)} go={ready} seconds={ride?.seconds} width={roomWidth} />
      <button
        type="button"
        disabled={!ready || !clipDone}
        onClick={onDone}
        className="border-2 border-hot-pink bg-hot-pink text-ink px-6 py-2 font-display text-lg hover:bg-ink hover:text-hot-pink disabled:opacity-40"
      >
        {doneLabel}
      </button>
      <div className="fixed inset-0 z-50 bg-black pointer-events-none" style={{ animation: "mpr-fade-from-black 1.2s ease-out forwards" }} />
    </div>
  );
}
