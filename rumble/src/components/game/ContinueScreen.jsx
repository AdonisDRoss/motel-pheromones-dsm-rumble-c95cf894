import { useEffect, useState } from "react";

// after losing an arcade fight: count down to CONTINUE (replays the same fight), or pick TITLE to end the run
export const CONTINUE_SECONDS = 10;

const PINK = "hsl(330 95% 58%)";
const YELLOW = "hsl(52 100% 55%)";
const PAPER = "#f5f0e1";

const choiceStyle = (on) => ({
  width: 300,
  padding: "12px 0",
  fontFamily: "Bangers, Impact, sans-serif",
  fontSize: 30,
  letterSpacing: 2,
  whiteSpace: "nowrap",
  background: on ? YELLOW : "#141414",
  color: on ? "#0a0a0a" : PAPER,
  border: `3px solid ${on ? PINK : "rgba(245,240,225,0.5)"}`,
  cursor: "pointer",
});

export function ContinueScreen({ opponent, venueName, continuesLeft, onContinue, onTitle }) {
  const canContinue = continuesLeft > 0;
  const [left, setLeft] = useState(CONTINUE_SECONDS);
  const [sel, setSel] = useState(0); // 0 CONTINUE, 1 TITLE
  // the confirm keys wait a beat, so a button still held from the fight does not skip the choice
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 600);
    return () => clearTimeout(t);
  }, []);

  // the countdown runs only while a continue is on offer; at zero the run ends at the title
  useEffect(() => {
    if (!canContinue) {
      return undefined;
    }
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, [canContinue]);

  useEffect(() => {
    if (canContinue && left === 0) {
      onTitle();
    }
  }, [canContinue, left, onTitle]);

  const choose = (i) => {
    if (!armed) {
      return;
    }
    if (i === 0 && canContinue) {
      onContinue();
    } else {
      onTitle();
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (["Escape", "KeyB"].includes(e.code)) {
        e.preventDefault();
        onTitle();
      } else if (canContinue && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD", "KeyW", "KeyS"].includes(e.code)) {
        e.preventDefault();
        setSel((v) => (v === 0 ? 1 : 0));
      } else if (["Enter", "Space", "KeyF", "KeyJ", "KeyG", "KeyK"].includes(e.code)) {
        e.preventDefault();
        choose(canContinue ? sel : 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel, armed, canContinue, onContinue, onTitle]);

  const selected = canContinue ? sel : 1;

  return (
    <div style={{ minHeight: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, color: PAPER, background: "radial-gradient(ellipse at center, #1f1030 0%, #0b0814 70%)" }}>
      <div style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: "clamp(44px, 8vw, 84px)", lineHeight: 1, letterSpacing: 2, color: canContinue ? YELLOW : PINK, textShadow: "4px 4px 0 #000" }}>
        {canContinue ? "CONTINUE?" : "GAME OVER"}
      </div>
      <div style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: 22, letterSpacing: 1, color: "rgba(245,240,225,0.85)" }}>
        {opponent.toUpperCase()} BEAT YOU AT {venueName.toUpperCase()}
      </div>
      {canContinue ? (
        <>
          <div aria-live="polite" style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: 120, lineHeight: 1, color: PINK, textShadow: "5px 5px 0 #000" }}>{left}</div>
          <div style={{ fontFamily: "monospace", fontSize: 14, color: "rgba(245,240,225,0.7)" }}>CONTINUES LEFT: {continuesLeft}</div>
        </>
      ) : (
        <div style={{ fontFamily: "Bangers, Impact, sans-serif", fontSize: 22, letterSpacing: 1, color: "rgba(245,240,225,0.7)" }}>NO CONTINUES LEFT</div>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 8 }}>
        {canContinue && <button type="button" onClick={() => choose(0)} onPointerEnter={() => setSel(0)} className={selected === 0 ? "neon-edge" : undefined} style={choiceStyle(selected === 0)}>CONTINUE</button>}
        <button type="button" onClick={() => choose(1)} onPointerEnter={() => canContinue && setSel(1)} className={selected === 1 ? "neon-edge" : undefined} style={choiceStyle(selected === 1)}>TITLE</button>
      </div>
    </div>
  );
}
