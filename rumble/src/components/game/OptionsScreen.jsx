import { useEffect, useState } from "react";
import titleArt from "../../assets/title.jpg";
import { DIFFICULTIES, getSettings, onSettingsChange, stepDifficulty, updateSettings } from "../../game/settings";
import { sfxJab, unlockAudio } from "../../game/audio/sfx";
import { getRelayUrl, setRelayUrl } from "../../game/net";

const PINK = "hsl(var(--hot-pink))";
const YELLOW = "hsl(var(--electric-yellow))";

// Arrow row: "◀ value ▶". Used on the options screen and in the pause menu.
export function DifficultyPicker({ compact = false }) {
  const [s, setS] = useState(getSettings());
  useEffect(() => onSettingsChange(setS), []);
  const idx = DIFFICULTIES.findIndex((d) => d.id === s.difficulty);
  const btn = { background: "none", border: "none", color: YELLOW, cursor: "pointer", font: "inherit", padding: "0 0.3em" };
  return <span style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}>
    <button type="button" aria-label="Easier" style={{ ...btn, opacity: idx === 0 ? 0.3 : 1 }} onClick={() => stepDifficulty(-1)}>{"◀"}</button>
    <span style={{ minWidth: compact ? "6.2em" : "7em", textAlign: "center", color: "#fff" }}>{DIFFICULTIES[idx].label}</span>
    <button type="button" aria-label="Harder" style={{ ...btn, opacity: idx === DIFFICULTIES.length - 1 ? 0.3 : 1 }} onClick={() => stepDifficulty(1)}>{"▶"}</button>
  </span>;
}

function VolumeBar({ value, onChange }) {
  return <span style={{ display: "inline-flex", gap: "0.18em", alignItems: "flex-end" }}>
    {Array.from({ length: 10 }, (_, i) => <span key={i} onClick={() => onChange(value === i + 1 ? i : i + 1)} style={{ display: "inline-block", width: "0.45em", height: `${0.5 + i * 0.07}em`, background: i < value ? PINK : "rgba(255,255,255,0.18)", border: "1px solid #000", cursor: "pointer" }} />)}
  </span>;
}

export function OptionsScreen({ onBack, onVictoryTest }) {
  const [s, setS] = useState(getSettings());
  const [sel, setSel] = useState(0);
  useEffect(() => onSettingsChange(setS), []);
  const vol = (key, dir) => {
    updateSettings({ [key]: Math.max(0, Math.min(10, getSettings()[key] + dir)) });
    if (key === "sfx") {
      unlockAudio();
      sfxJab();
    }
  };
  // online play over mobile data goes through a TURN relay; paste your own (free Metered account) here
  const [relay, setRelay] = useState(getRelayUrl());
  const editRelay = () => {
    const v = window.prompt("Online relay: paste your Metered TURN credentials URL (https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=...). Leave empty to use the built-in free relay.", getRelayUrl());
    if (v !== null) {
      const u = v.trim();
      setRelayUrl(/^https:\/\//.test(u) ? u : "");
      setRelay(getRelayUrl());
    }
  };
  const rows = [
    { label: "DIFFICULTY", left: () => stepDifficulty(-1), right: () => stepDifficulty(1), value: <DifficultyPicker /> },
    { label: "MUSIC", left: () => vol("music", -1), right: () => vol("music", 1), value: <VolumeBar value={s.music} onChange={(v) => updateSettings({ music: v })} /> },
    { label: "SOUND FX", left: () => vol("sfx", -1), right: () => vol("sfx", 1), value: <VolumeBar value={s.sfx} onChange={(v) => { updateSettings({ sfx: v }); unlockAudio(); sfxJab(); }} /> },
    { label: "ONLINE RELAY", run: editRelay, value: <span style={{ color: "#fff" }}>{relay ? "MY OWN" : "BUILT-IN"}</span> },
    // TEST ONLY: watch the victory scenes (see VictoryPicker.jsx). Remove this row with that file.
    ...(onVictoryTest ? [{ label: "VICTORY SCENES", run: onVictoryTest, value: <span style={{ color: "#fff" }}>TEST</span> }] : []),
    { label: "BACK", run: onBack },
  ];
  useEffect(() => {
    const onKey = (e) => {
      const row = rows[sel];
      if (["ArrowDown", "KeyS"].includes(e.code)) {
        setSel((n) => (n + 1) % rows.length);
      } else if (["ArrowUp", "KeyW"].includes(e.code)) {
        setSel((n) => (n + rows.length - 1) % rows.length);
      } else if (["ArrowLeft", "KeyA"].includes(e.code)) {
        row.left?.();
      } else if (["ArrowRight", "KeyD"].includes(e.code)) {
        row.right?.();
      } else if (["Enter", "Space", "KeyF", "KeyJ"].includes(e.code)) {
        e.preventDefault();
        (row.run ?? row.right)?.();
      } else if (["Escape", "Backspace", "KeyG", "KeyK"].includes(e.code)) {
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const desc = {
    easy: "CPU is slow to react, rarely blocks and drops its guard.",
    normal: "A fair fight. CPU blocks sometimes and punishes big mistakes.",
    hard: "CPU spaces well, blocks often and punishes whiffs.",
    veryhard: "CPU reads everything, blocks on reaction and fires ultimates.",
  }[s.difficulty];
  return <div className={`
      relative w-full max-w-[1024px] mx-auto bg-ink text-paper overflow-hidden
      aspect-[1024/576] border-4 border-ink rounded-md shadow-2xl
      [@media(pointer:coarse)]:aspect-auto [@media(pointer:coarse)]:w-screen [@media(pointer:coarse)]:max-w-none
      [@media(pointer:coarse)]:border-0 [@media(pointer:coarse)]:rounded-none [@media(pointer:coarse)]:shadow-none
      [@media(pointer:coarse)]:h-[100dvh] [@media(pointer:coarse)]:max-h-[100dvh]
    `}>
    <img src={titleArt} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ filter: "brightness(0.35) blur(2px)" }} />
    <div className="absolute inset-0 flex flex-col items-center justify-center font-display" style={{ gap: "clamp(0.4rem, 2.2vh, 1.2rem)", padding: "0 16px" }}>
      <h2 style={{ color: PINK, fontSize: "clamp(1.6rem, 6vh, 3rem)", letterSpacing: "0.15em", textShadow: "3px 3px 0 #000", margin: 0 }}>OPTIONS</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "clamp(0.3rem, 1.6vh, 0.8rem)", width: "min(560px, 100%)", fontSize: "clamp(1rem, 3.6vh, 1.7rem)" }}>
        {rows.map((row, i) => <div key={row.label} onMouseEnter={() => setSel(i)} onPointerDown={() => setSel(i)} onClick={row.run} style={{ display: "flex", alignItems: "center", justifyContent: row.value ? "space-between" : "center", gap: "1em", padding: "0.25em 0.6em", background: i === sel ? "rgba(255,255,255,0.08)" : "transparent", border: `2px solid ${i === sel ? PINK : "transparent"}`, cursor: row.run ? "pointer" : "default", letterSpacing: "0.1em", textShadow: "2px 2px 0 #000" }}>
          <span style={{ color: i === sel ? "#fff" : PINK }}>{i === sel ? "▶ " : ""}{row.label}</span>
          {row.value}
        </div>)}
      </div>
      <p className="font-punk" style={{ color: "rgba(255,255,255,0.7)", fontSize: "clamp(0.7rem, 2.2vh, 0.95rem)", textAlign: "center", margin: 0, minHeight: "2.6em", maxWidth: 520 }}>
        {desc}<br />
        <span style={{ color: "rgba(255,255,255,0.45)" }}>{"↑↓"} choose · {"←→"} change · Esc back</span>
      </p>
    </div>
  </div>;
}
