// Training lessons. With the dummy set to TEACH, it introduces the picked fighter, teaches that fighter's
// moves five at a time, then fights back until every taught move has landed once. The ultimate is
// explained, never drilled. The dummy talks in a speech bubble above its head.
import { COMBOS, lessonMoveList } from "./moves";
import { STAGE_W } from "./types";

const GROUP_SIZE = 5;
const LINE_FRAMES = 120; // about 2 s per line at 60 fps
const SKIP_AFTER = 20; // an attack press skips a line only after this many frames, so a held button can't rush it

// the dummy's introduction for each fighter: their name and a line of personality
export const LESSON_INTRO = {
  Zach: "Zach! Parabola's frontman from Des Moines. Big hair, a guitar that never stops, and a flame you can't put out.",
  JT: "JT! Drummer and technician. He keeps everybody on the beat, so stay on beat or get beat.",
  Hew: "Hew! Biker bassist, patient and heavy. Feel the low end hit.",
  Donny: "Donny! Smooth frontman. He zones you out, then dives in when you blink.",
  Jackson: "Jackson! Lead guitar, all technique. Quick and exact, and he never misses the change.",
  Greg: "Greg! Print-shop bassist: steady, heavy-handed, and every hit counts.",
  Johnny: "Johnny! Fast, flashy shredder. He plays like the solo is already running.",
  Bird: "Bird! The Unhinged Frontman. Pressure, a mic on a cord, and no off switch.",
  Amber: "Amber! The strategist. Needles and trophies first, then she waits for the opening.",
  "Stan Lee": "Stan Lee! The Rolling Ruin. Sumo-style tank: slow to start, hard to stop.",
  Dummy: "Dummy! Crash-test tank. He doesn't talk much and doesn't mind you learning on him.",
};

const introFor = (id) => LESSON_INTRO[id] ?? `${id}! Let's get to work.`;

// the ultimate is only described: its button and its name come from the fighter's combo list
function ultimateLine(id) {
  const q = (COMBOS[id] ?? []).find((s) => s.trim().startsWith("Q"));
  if (!q) {
    return "Your ultimate needs a full meter. Fill it, then press Q.";
  }
  const parts = q.split("—");
  const key = parts[0].trim();
  const name = parts[parts.length - 1].trim();
  return `Your ultimate is ${name}. Fill your meter, then press ${key}.`;
}

// the lines the dummy says before one group of five: the intro (first group only), a header, each move, then the challenge
function groupLines(lesson) {
  const lines = [];
  if (lesson.gi === 0) {
    lines.push(introFor(lesson.fighterId));
  }
  lines.push(`Group ${lesson.gi + 1} of ${lesson.groups.length}. Listen up.`);
  for (const item of lesson.groups[lesson.gi]) {
    lines.push(`${item.name}: ${item.input}.`);
  }
  lines.push("Now land each one once.");
  return lines;
}

export function makeLesson(fighterId) {
  const moves = lessonMoveList(fighterId);
  const groups = [];
  for (let i = 0; i < moves.length; i += GROUP_SIZE) {
    groups.push(moves.slice(i, i + GROUP_SIZE));
  }
  const lesson = { fighterId, groups, gi: 0, phase: "talk", queue: [], qi: 0, frames: 0, next: "spar", landed: [] };
  if (groups.length === 0) {
    lesson.queue = [introFor(fighterId), "I've got nothing to teach you on this one."];
    lesson.next = "done";
  } else {
    lesson.queue = groupLines(lesson);
  }
  return lesson;
}

function startTalk(lesson, lines, next) {
  lesson.phase = "talk";
  lesson.queue = lines;
  lesson.qi = 0;
  lesson.frames = 0;
  lesson.next = next;
}

function startSparring(lesson) {
  lesson.phase = "spar";
  lesson.landed = lesson.groups[lesson.gi].map(() => false);
  lesson.queue = [];
  lesson.qi = 0;
}

function finishGroup(lesson) {
  lesson.gi++;
  if (lesson.gi < lesson.groups.length) {
    startTalk(lesson, ["Got them all. Next group.", ...groupLines(lesson)], "spar");
  } else {
    startTalk(lesson, ["That's the whole set. Nice work.", ultimateLine(lesson.fighterId), "Lesson complete. Keep at it."], "done");
  }
}

// advances the lesson by one frame. Returns "ai" while the dummy should fight back, otherwise "idle".
export function tickLesson(lesson, pressed) {
  if (lesson.phase === "talk") {
    lesson.frames++;
    if (lesson.frames >= LINE_FRAMES || (pressed && lesson.frames >= SKIP_AFTER)) {
      lesson.qi++;
      lesson.frames = 0;
      if (lesson.qi >= lesson.queue.length) {
        if (lesson.next === "spar") {
          startSparring(lesson);
        } else {
          lesson.phase = "done";
          lesson.queue = [];
        }
      }
    }
    return "idle";
  }
  if (lesson.phase === "spar") {
    if (lesson.landed.every(Boolean)) {
      finishGroup(lesson);
      return "idle";
    }
    return "ai";
  }
  return "idle";
}

// a taught move counts once it lands on the dummy during the fight
function matchesMove(move, hb) {
  if (hb.owner?.move === move) {
    return true;
  }
  return !!(move.proj && hb.spec === move.proj);
}

// called from applyHit when a hit connects with the dummy
export function noteLessonHit(lesson, hb) {
  if (lesson.phase !== "spar") {
    return;
  }
  lesson.groups[lesson.gi].forEach((item, i) => {
    if (!lesson.landed[i] && matchesMove(item.move, hb)) {
      lesson.landed[i] = true;
    }
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

// the dummy's speech bubble, drawn in stage space above its head
export function drawLessonBubble(ctx, lesson, dummy) {
  const text = lesson.phase === "talk" ? lesson.queue[lesson.qi] : "";
  if (!text) {
    return;
  }
  ctx.save();
  ctx.font = "13px 'Special Elite', monospace";
  const innerW = 230;
  const lines = wrapText(ctx, text, innerW);
  const lineH = 17;
  const w = Math.min(260, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20);
  const h = lines.length * lineH + 14;
  const cx = dummy.x + dummy.w / 2;
  const x = Math.max(8, Math.min(STAGE_W - w - 8, cx - w / 2));
  const y = Math.max(8, dummy.y - 16 - h);
  ctx.fillStyle = "#fffdf2";
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 8, y + h);
  ctx.lineTo(cx, y + h + 12);
  ctx.lineTo(cx + 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#111";
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, x + 10, y + 7 + i * lineH));
  ctx.restore();
}

// the checklist while the dummy fights back: each taught move ticks off once it lands
export function drawLessonPanel(ctx, lesson) {
  if (lesson.phase !== "spar") {
    return;
  }
  const group = lesson.groups[lesson.gi];
  const w = 230;
  const x = 12;
  const y = 160;
  const h = 34 + group.length * 20 + 8;
  ctx.save();
  ctx.fillStyle = "rgba(10,10,14,0.85)";
  ctx.strokeStyle = "#fffdf2";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = "top";
  ctx.font = "bold 16px Bangers, Impact, sans-serif";
  ctx.fillStyle = "#ffe600";
  ctx.fillText("LAND EACH ONCE", x + 10, y + 8);
  ctx.font = "12px 'Special Elite', monospace";
  group.forEach((item, i) => {
    const done = lesson.landed[i];
    const row = y + 34 + i * 20;
    ctx.fillStyle = done ? "#7CFC00" : "#fffdf2";
    ctx.textAlign = "left";
    ctx.fillText(`${done ? "✓" : "○"} ${item.name}`, x + 10, row);
    ctx.fillStyle = "#aaaaaa";
    ctx.textAlign = "right";
    ctx.fillText(item.input, x + w - 10, row);
  });
  ctx.restore();
}
