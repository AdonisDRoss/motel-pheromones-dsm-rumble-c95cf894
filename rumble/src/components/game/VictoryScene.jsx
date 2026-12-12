import { useEffect, useState } from "react";
import "../../game/sprites/sheets"; // fills FIGHTER_ANIMS with each fighter's victory strip
import { FIGHTER_ANIMS, PORTRAIT_ART } from "../../game/sprites/manifest";
import { pickVictoryLine } from "../../game/victoryLines";
import { SIGN_TEXT, STANDING_HEIGHT, STANDING_LINE, sceneFor } from "../../game/victoryScenes";

// The arcade ending. SceneController fades the screen to black and then mounts this, which fades back up on the winner's room
// while the title theme plays. Every room keeps its own proportions, and the figures are sized from the same rule (victoryScenes.js).
const FRAME_MS = 170;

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

function Winner({ player, x }) {
  const style = place(x, STANDING_LINE, STANDING_HEIGHT);
  const victory = FIGHTER_ANIMS[player]?.victory;
  if (victory) {
    return <Strip url={victory.url} frames={victory.frames} fw={victory.w} fh={victory.h} style={style} />;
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
      return <Winner player={player} x={f.x} />;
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

export function VictoryScene({ player, onDone, doneLabel = "BACK TO TITLE" }) {
  const scene = sceneFor(player);
  const { room } = scene;
  const [line] = useState(() => pickVictoryLine(player));
  const [ready, setReady] = useState(false);

  // the button and the keys work once the fade has finished, so a held key from the fight cannot skip it
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!ready) {
      return undefined;
    }
    const onKey = (e) => {
      if (["Enter", "Space", "Escape", "KeyF", "KeyJ", "KeyB"].includes(e.code)) {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, onDone]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-ink p-3 text-paper">
      <div
        className="relative overflow-hidden rounded border-4 border-ink"
        style={{ width: `min(100%, calc(70vh * ${room.w / room.h}))`, aspectRatio: `${room.w} / ${room.h}` }}
      >
        <img src={room.src} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
        {scene.figures.map((f, i) => (
          <Figure key={i} player={player} f={f} />
        ))}
      </div>
      <div className="font-display text-sm text-electric-yellow">{scene.title}</div>
      <p className="font-display text-lg text-center max-w-xl">&ldquo;{line}&rdquo;</p>
      <button
        type="button"
        disabled={!ready}
        onClick={onDone}
        className="border-2 border-hot-pink bg-hot-pink text-ink px-6 py-2 font-display text-lg hover:bg-ink hover:text-hot-pink disabled:opacity-40"
      >
        {doneLabel}
      </button>
      <div className="fixed inset-0 z-50 bg-black pointer-events-none" style={{ animation: "mpr-fade-from-black 1.2s ease-out forwards" }} />
    </div>
  );
}
