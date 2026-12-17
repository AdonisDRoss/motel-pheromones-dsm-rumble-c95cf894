import { useEffect, useState } from "react";

// the gauntlet's screens: the card before each round (its round and fighters), the lose screen with its choices,
// and the win screen that unlocks Ninja. A spectated run (watch) has no unlock and no character select.

const PINK = "hsl(330 95% 58%)";
const YELLOW = "hsl(52 100% 55%)";
const PAPER = "#f5f0e1";
const BANGERS = "Bangers, Impact, sans-serif";
// the confirm keys wait a beat, so a button still held from the fight does not skip the screen
const ARM_MS = 600;
const CONFIRM_KEYS = ["Enter", "Space", "KeyF", "KeyJ", "KeyG", "KeyK"];

// the screen fills the viewport and scrolls if its content is taller (a phone in landscape); the content sits in the middle when it fits
const screenStyle = {
  height: "100vh",
  boxSizing: "border-box",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  padding: "clamp(12px, 3vh, 24px)",
  color: PAPER,
  background: "radial-gradient(ellipse at center, #1f1030 0%, #0a0a12 70%)",
};

const contentStyle = {
  margin: "auto",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "clamp(6px, 1.8vh, 14px)",
};

const choiceStyle = (on) => ({
  width: 320,
  padding: "12px 0",
  fontFamily: BANGERS,
  fontSize: 30,
  letterSpacing: 2,
  whiteSpace: "nowrap",
  background: on ? YELLOW : "#141414",
  color: on ? "#0a0a0a" : PAPER,
  border: `3px solid ${on ? PINK : "rgba(245,240,225,0.5)"}`,
  cursor: "pointer",
});

function useArmed() {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), ARM_MS);
    return () => clearTimeout(t);
  }, []);
  return armed;
}

// the card before each round: the round, how many fighters it has, and their names in the order they fight (the boss last)
export function GauntletRound({ round, fighters, boss, names, watch, onFight }) {
  const armed = useArmed();
  useEffect(() => {
    const onKey = (e) => {
      if (armed && CONFIRM_KEYS.includes(e.code)) {
        e.preventDefault();
        onFight();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [armed, onFight]);
  return (
    <div style={screenStyle}>
      <div style={contentStyle}>
      {watch && (
        <div style={{ fontFamily: "monospace", fontSize: 13, letterSpacing: 2, color: "rgba(245,240,225,0.7)" }}>SPECTATING · CPU VS CPU</div>
      )}
      <div style={{ fontFamily: BANGERS, fontSize: "clamp(36px, min(8vw, 14vh), 84px)", lineHeight: 1, letterSpacing: 2, color: boss ? PINK : YELLOW, textShadow: "4px 4px 0 #000" }}>
        {boss ? "FINAL BOSS" : `ROUND ${round}`}
      </div>
      <div style={{ fontFamily: BANGERS, fontSize: 26, letterSpacing: 1, color: "rgba(245,240,225,0.85)" }}>
        {fighters} {fighters === 1 ? "FIGHTER" : "FIGHTERS"}
      </div>
      <div style={{ fontFamily: BANGERS, fontSize: "clamp(18px, 3.5vh, 30px)", letterSpacing: 1, lineHeight: 1.25, maxWidth: 560, textAlign: "center", color: PAPER, textShadow: "3px 3px 0 #000" }}>
        {names.join(" · ")}
      </div>
      <button type="button" onClick={() => armed && onFight()} className="neon-edge" style={{ ...choiceStyle(true), marginTop: 8 }}>FIGHT</button>
      </div>
    </div>
  );
}

// the run is over: restart the gauntlet, go to the main menu, or pick a fighter again
export function GauntletLose({ round, fighters, boss, beatenBy, watch, onRestart, onMainMenu, onCharacterSelect }) {
  const armed = useArmed();
  const choices = [
    { label: watch ? "RESTART" : "RESTART GAUNTLET", run: onRestart },
    { label: "MAIN MENU", run: onMainMenu },
    { label: "CHARACTER SELECT", run: onCharacterSelect },
  ];
  const [sel, setSel] = useState(0);
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        setSel((v) => (v + choices.length - 1) % choices.length);
      } else if (["ArrowDown", "KeyS"].includes(e.code)) {
        e.preventDefault();
        setSel((v) => (v + 1) % choices.length);
      } else if (armed && CONFIRM_KEYS.includes(e.code)) {
        e.preventDefault();
        choices[sel].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // choices is rebuilt each render, so the listener always sees the latest callbacks
  });
  return (
    <div style={screenStyle}>
      <div style={contentStyle}>
      <div style={{ fontFamily: BANGERS, fontSize: "clamp(36px, min(8vw, 14vh), 84px)", lineHeight: 1, letterSpacing: 2, color: PINK, textShadow: "4px 4px 0 #000" }}>
        GAUNTLET OVER
      </div>
      <div style={{ fontFamily: BANGERS, fontSize: 22, letterSpacing: 1, color: "rgba(245,240,225,0.85)" }}>
        BEATEN BY {beatenBy}
      </div>
      <div style={{ fontFamily: "monospace", fontSize: 14, color: "rgba(245,240,225,0.7)" }}>ROUND {round}</div>
      <div style={{ fontFamily: "monospace", fontSize: 14, color: "rgba(245,240,225,0.7)" }}>
        {fighters} {fighters === 1 ? "FIGHTER" : "FIGHTERS"}{boss ? " · FINAL BOSS" : ""}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginTop: 8 }}>
        {choices.map((c, i) => (
          <button
            key={c.label}
            type="button"
            onClick={() => armed && c.run()}
            onPointerEnter={() => setSel(i)}
            className={sel === i ? "neon-edge" : undefined}
            style={choiceStyle(sel === i)}
          >
            {c.label}
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}

// the final fight is won: the gauntlet is cleared, and a player's clear unlocks Ninja
export function GauntletWin({ watch, onDone }) {
  const armed = useArmed();
  useEffect(() => {
    const onKey = (e) => {
      if (armed && CONFIRM_KEYS.includes(e.code)) {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [armed, onDone]);
  return (
    <div style={screenStyle}>
      <div style={contentStyle}>
      <div style={{ fontFamily: BANGERS, fontSize: "clamp(36px, min(8vw, 14vh), 84px)", lineHeight: 1, letterSpacing: 2, color: YELLOW, textShadow: "4px 4px 0 #000" }}>
        GAUNTLET CLEARED
      </div>
      <div style={{ fontFamily: BANGERS, fontSize: 26, letterSpacing: 1, color: "rgba(245,240,225,0.85)" }}>
        {watch ? "THE CPU BEAT THE WHITE NINJA" : "THE WHITE NINJA IS DOWN · NINJA IS UNLOCKED"}
      </div>
      <button type="button" onClick={() => armed && onDone()} className="neon-edge" style={{ ...choiceStyle(true), marginTop: 8 }}>TITLE</button>
      </div>
    </div>
  );
}
