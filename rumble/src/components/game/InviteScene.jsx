import { useEffect, useRef, useState } from "react";
import { INVITE_PARAGRAPHS, INVITE_SECONDS } from "../../game/inviteStory";
import { Crawl } from "./VictoryScene";

// The arcade invite: after character select, the intro clip plays once, then the story scrolls up over the looping Des Moines clip,
// then the arcade map opens. A clip that fails to load goes straight to the story.
// It can be skipped with the SKIP button, Enter, Space or Escape.
export function InviteScene({ onDone }) {
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  // the story waits until the intro clip has played through
  const [introDone, setIntroDone] = useState(false);

  // the invite ends once, whichever comes first: the story scrolling past, or a skip
  const finish = () => {
    if (doneRef.current) {
      return;
    }
    doneRef.current = true;
    onDoneRef.current();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      {introDone ? (
        <video src="clips/invite-skyline.mp4" autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <video
          src="clips/ronny-intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={() => setIntroDone(true)}
          onError={() => setIntroDone(true)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
      {introDone && <div className="absolute inset-0 bg-black/25" />}
      {/* the story is a centred column, the full height of the screen, so it scrolls from the bottom edge to past the top; it waits for the intro clip */}
      <div className="absolute inset-0 flex justify-center" style={{ fontSize: "clamp(20px, 3.2vh, 34px)" }}>
        <div style={{ width: "min(780px, 76%)", height: "100%" }}>
          <Crawl paragraphs={INVITE_PARAGRAPHS} go={introDone} seconds={INVITE_SECONDS} width="100%" fill exitTop onFinish={finish} />
        </div>
      </div>
      <button
        type="button"
        onClick={finish}
        className="border border-paper text-paper"
        style={{ position: "absolute", right: 16, bottom: 16, padding: "4px 12px", fontSize: 14, letterSpacing: "0.15em", background: "transparent" }}
      >
        SKIP
      </button>
    </div>
  );
}
