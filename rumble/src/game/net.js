// Multiplayer over the internet / local Wi-Fi.
//
// One device HOSTS a room (it runs the game). Other devices JOIN with the room code as
//   - a "pad": the phone becomes a controller, everyone watches the host's screen, or
//   - a "player": the phone gets a live video stream of the fight plus touch controls.
// Every remote button press is replayed on the host as the same key press a keyboard or
// controller would make (P1 keys or P2 keys depending on the slot), so menus, fights and
// pausing all work without special cases.
//
// Signaling (finding each other) goes through the free public PeerJS server; after that the
// devices talk directly over WebRTC.
import { onMusicChange, playMusic } from "./audio/music";
import { sfxStreamTrack } from "./audio/sfx";

const SIGNAL = () => (typeof window !== "undefined" && window.__MPR_SIGNAL) || "wss://0.peerjs.com/peerjs?key=peerjs";
const STUN = [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }];
// Mobile data usually hides phones behind carrier NAT, so a direct link can't be made and the
// traffic has to bounce through a TURN relay. Built in: the free Open Relay Project servers
// (time-limited credentials made from their public shared secret). Optional: your own free
// Metered account's credentials URL (Options > ONLINE RELAY), which is more reliable.
const RELAY_HOST = "staticauth.openrelay.metered.ca";
const RELAY_SECRET = "openrelayprojectsecret";
export const RELAY_KEY = "mpr.relayUrl";
export const getRelayUrl = () => {
  try {
    return localStorage.getItem(RELAY_KEY) || "";
  } catch {
    return "";
  }
};
export const setRelayUrl = (u) => {
  try {
    if (u) {
      localStorage.setItem(RELAY_KEY, u);
    } else {
      localStorage.removeItem(RELAY_KEY);
    }
  } catch {
  }
};
async function openRelay() {
  try {
    const user = `${Math.floor(Date.now() / 1e3) + 12 * 3600}:mprumble`;
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(RELAY_SECRET), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(user));
    const credential = btoa(String.fromCharCode(...new Uint8Array(sig)));
    return [{ urls: [`turn:${RELAY_HOST}:80`, `turn:${RELAY_HOST}:80?transport=tcp`, `turn:${RELAY_HOST}:443`, `turns:${RELAY_HOST}:443?transport=tcp`], username: user, credential }];
  } catch {
    return [];
  }
}
async function customRelay() {
  const url = getRelayUrl();
  if (!/^https:\/\//.test(url)) {
    return [];
  }
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4e3);
    const r = await fetch(url, { signal: ctl.signal });
    clearTimeout(t);
    const j = await r.json();
    const list = Array.isArray(j) ? j : j.iceServers;
    return Array.isArray(list) ? list.filter((x) => x && x.urls) : [];
  } catch {
    return [];
  }
}
async function iceServers() {
  const [mine, open] = await Promise.all([customRelay(), openRelay()]);
  return [...STUN, ...mine, ...open];
}
const PREFIX = "mprumble-v1-";
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";

// P1 codes (what the touch pad sends) -> the slot's own codes on the host
const P1 = { up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", a: "KeyF", b: "KeyG", x: "KeyR", y: "KeyT", l: "KeyQ", r: "KeyH" };
const P2 = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", a: "KeyJ", b: "KeyK", x: "KeyU", y: "KeyI", l: "KeyO", r: "KeyL" };
const TO_SLOT = { 1: {}, 2: {} };
for (const k of Object.keys(P1)) {
  TO_SLOT[1][P1[k]] = P1[k];
  TO_SLOT[2][P1[k]] = P2[k];
}

const rid = () => Math.random().toString(36).slice(2, 10);
export const makeCode = () => Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join("");
const cleanCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);

// ---- tiny PeerJS-server client (just the relay messages, no PeerJS library needed) ----
function openSignal(id, onMsg, onState) {
  const url = `${SIGNAL()}&id=${encodeURIComponent(id)}&token=${rid()}&version=1.5.4`;
  let ws;
  try {
    ws = new WebSocket(url);
  } catch (e) {
    onState("error", "Couldn't reach the room server");
    return { send() {}, close() {} };
  }
  let beat = null;
  ws.onmessage = (e) => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (m.type === "OPEN") {
      onState("open");
    } else if (m.type === "ID-TAKEN") {
      onState("taken");
    } else if (m.type === "ERROR") {
      onState("error", m.payload?.msg || "Room server error");
    } else if (m.type === "EXPIRE") {
      onMsg({ type: "EXPIRE", src: m.src });
    } else {
      onMsg(m);
    }
  };
  ws.onopen = () => {
    beat = setInterval(() => ws.readyState === 1 && ws.send(JSON.stringify({ type: "HEARTBEAT" })), 5e3);
  };
  ws.onerror = () => onState("error", "Couldn't reach the room server");
  ws.onclose = () => {
    clearInterval(beat);
    onState("closed");
  };
  return {
    send(type, dst, payload) {
      if (ws.readyState === 1) {
        ws.send(JSON.stringify({ type, dst, payload }));
      }
    },
    close() {
      clearInterval(beat);
      try {
        ws.close();
      } catch {
      }
    }
  };
}

const inFight = () => {
  const ph = typeof window !== "undefined" ? window.__mpr?.phase : null;
  return ph === "play" || ph === "intro" || ph === "ko";
};
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));

// ===================================== HOST =====================================
let host = null;

export function getHost() {
  return host;
}

// opts: { hostPlays: bool }   listener(state) gets { code, status, error, guests: [{id, role, slot, name}] }
export function startHost(listener, opts = {}) {
  stopHost();
  const h = {
    code: makeCode(),
    status: "connecting",
    error: null,
    hostPlays: opts.hostPlays !== false,
    guests: new Map(),
    listeners: new Set([listener]),
    roster: null, // the streaming guest's picked team
    videoTrack: null,
    audioTrack: null,
    music: null,
    sig: null,
    tries: 0
  };
  host = h;
  const emit = () => {
    const snap = hostSnapshot();
    h.listeners.forEach((fn) => fn(snap));
  };
  h.emit = emit;
  const connect = () => {
    h.sig = openSignal(PREFIX + h.code, onSignal, (st, msg) => {
      if (host !== h) {
        return;
      }
      if (st === "open") {
        h.status = "open";
        h.error = null;
      } else if (st === "taken" && h.tries++ < 5) {
        h.sig.close();
        h.code = makeCode();
        connect();
        return;
      } else if (st === "error") {
        h.status = "error";
        h.error = msg;
      } else if (st === "closed" && h.status === "open") {
        h.status = "error";
        h.error = "Lost the room server";
      }
      emit();
    });
  };
  const onSignal = async (m) => {
    if (host !== h) {
      return;
    }
    const src = m.src;
    if (m.type === "OFFER") {
      await acceptGuest(h, src, m.payload);
      emit();
    } else if (m.type === "CANDIDATE") {
      const g = h.guests.get(src);
      if (g && m.payload?.candidate) {
        if (g.ready) {
          g.pc.addIceCandidate(m.payload.candidate).catch(() => {
          });
        } else {
          g.pending.push(m.payload.candidate);
        }
      }
    } else if (m.type === "LEAVE" || m.type === "EXPIRE") {
      dropGuest(h, src);
      emit();
    }
  };
  h.unMusic = onMusicChange((name) => {
    h.music = name;
    broadcast({ t: "music", name });
  });
  connect();
  emit();
  return h;
}

function freeSlot(h) {
  const used = new Set([...h.guests.values()].map((g) => g.slot));
  if (h.hostPlays) {
    used.add(1);
  }
  return [1, 2].find((s) => !used.has(s)) ?? 0;
}

// the slot a new guest gets. With the screen playing P1, a phone that plays takes P2 (as setHostPlays
// deals it): a controller holding P2 gives way to it, and a second phone that plays watches instead
function claimSlot(h, role) {
  if (role !== "player" || !h.hostPlays) {
    return freeSlot(h);
  }
  const holder = [...h.guests.values()].find((o) => o.slot === 2);
  if (holder?.role === "player") {
    return 0;
  }
  evictSlot(h, 2);
  return 2;
}

// take a slot away from whoever holds it: they keep watching, and the keys they held are let go
function evictSlot(h, slot) {
  for (const other of h.guests.values()) {
    if (other.slot === slot) {
      releaseHeld(other);
      other.slot = 0;
      sendTo(other, { t: "slot", slot: 0, code: h.code });
    }
  }
}

async function acceptGuest(h, src, payload) {
  const { sdp, role = "pad", name = "" } = payload || {};
  dropGuest(h, src);
  const pc = new RTCPeerConnection({ iceServers: await iceServers() });
  const g = { id: src, role, name: String(name).slice(0, 16), slot: 0, pc, dc: null, held: new Set(), ready: false, pending: [] };
  g.slot = claimSlot(h, role);
  h.guests.set(src, g);
  pc.onicecandidate = (e) => e.candidate && h.sig.send("CANDIDATE", src, { candidate: e.candidate.toJSON() });
  pc.onconnectionstatechange = () => {
    if (["failed", "closed"].includes(pc.connectionState)) {
      dropGuest(h, src);
      h.emit();
    } else if (pc.connectionState === "connected") {
      g.live = true;
      h.emit();
    }
  };
  pc.ondatachannel = (e) => {
    g.dc = e.channel;
    g.dc.onopen = () => {
      sendTo(g, { t: "slot", slot: g.slot, code: h.code });
      if (h.music) {
        sendTo(g, { t: "music", name: h.music });
      }
      if (h.scene) {
        sendTo(g, h.scene);
      }
    };
    g.dc.onmessage = (ev) => onGuestMsg(h, g, ev.data);
  };
  await pc.setRemoteDescription(sdp);
  g.ready = true;
  g.pending.splice(0).forEach((c) => pc.addIceCandidate(c).catch(() => {
  }));
  if (role === "player") {
    for (const tr of pc.getTransceivers()) {
      const kind = tr.receiver?.track?.kind;
      tr.direction = "sendonly";
      if (kind === "video") {
        if (h.videoTrack) {
          tr.sender.replaceTrack(h.videoTrack).catch(() => {
          });
        }
        tuneVideo(tr.sender);
      }
      if (kind === "audio") {
        const at = ensureAudioTrack(h);
        if (at) {
          tr.sender.replaceTrack(at).catch(() => {
          });
        }
      }
    }
  }
  const ans = await pc.createAnswer();
  await pc.setLocalDescription(ans);
  h.sig.send("ANSWER", src, { sdp: pc.localDescription.toJSON() });
}

// sharp, smooth fight video: keep the frame rate up and give it some bandwidth
function tuneVideo(sender) {
  setTimeout(() => {
    try {
      const p = sender.getParameters();
      if (!p.encodings || !p.encodings.length) {
        p.encodings = [{}];
      }
      p.encodings[0].maxBitrate = 1.6e6; // ~700 MB an hour: easier on mobile data plans
      p.encodings[0].maxFramerate = 30;
      p.degradationPreference = "maintain-framerate";
      sender.setParameters(p).catch(() => {
      });
    } catch {
    }
  }, 500);
}

function ensureAudioTrack(h) {
  if (!h.audioTrack) {
    try {
      h.audioTrack = sfxStreamTrack();
    } catch {
      h.audioTrack = null;
    }
  }
  return h.audioTrack;
}

function releaseHeld(g) {
  for (const c of g.held) {
    key("keyup", c);
  }
  g.held.clear();
}

function dropGuest(h, id) {
  const g = h.guests.get(id);
  if (!g) {
    return;
  }
  releaseHeld(g);
  try {
    g.pc.close();
  } catch {
  }
  h.guests.delete(id);
  if (g.role === "player") {
    h.roster = null;
  }
}

function onGuestMsg(h, g, raw) {
  let m;
  try {
    m = JSON.parse(raw);
  } catch {
    return;
  }
  if (m.t === "k") {
    let code = m.c;
    if (code === "Start") {
      // a streaming guest can't see the host's pause menu, so Start only confirms menus
      if (inFight()) {
        if (g.role === "player") {
          return;
        }
        code = "Escape";
      } else {
        code = "Enter";
      }
    } else if (g.slot) {
      code = TO_SLOT[g.slot][code];
    } else {
      return;
    }
    if (!code) {
      return;
    }
    if (m.d) {
      if (code === "Enter" || code === "Escape") {
        key("keydown", code);
        key("keyup", code);
        return;
      }
      g.held.add(code);
      key("keydown", code);
    } else if (g.held.has(code)) {
      g.held.delete(code);
      key("keyup", code);
    }
  } else if (m.t === "roster" && g.role === "player") {
    h.roster = Array.isArray(m.ids) ? m.ids.slice(0, 3).map(String) : null;
    h.emit();
  } else if (m.t === "name") {
    g.name = String(m.name || "").slice(0, 16);
    h.emit();
  }
}

function sendTo(g, msg) {
  if (g.dc && g.dc.readyState === "open") {
    g.dc.send(JSON.stringify(msg));
  }
}

function broadcast(msg) {
  if (!host) {
    return;
  }
  for (const g of host.guests.values()) {
    sendTo(g, msg);
  }
}

export function hostSnapshot() {
  const h = host;
  if (!h) {
    return null;
  }
  return {
    code: h.code,
    status: h.status,
    error: h.error,
    hostPlays: h.hostPlays,
    roster: h.roster,
    guests: [...h.guests.values()].map((g) => ({ id: g.id, role: g.role, slot: g.slot, name: g.name, live: !!g.live }))
  };
}

export function onHost(fn) {
  if (!host) {
    return () => {
    };
  }
  host.listeners.add(fn);
  fn(hostSnapshot());
  return () => host?.listeners.delete(fn);
}

export function hasStreamGuest() {
  return !!host && [...host.guests.values()].some((g) => g.role === "player");
}

export function setHostPlays(v) {
  if (!host) {
    return;
  }
  host.hostPlays = v;
  // re-deal the controller slots
  const pads = [...host.guests.values()].sort((a, b) => (a.role === "player" ? -1 : 1) - (b.role === "player" ? -1 : 1));
  pads.forEach((g) => {
    releaseHeld(g);
    g.slot = 0;
  });
  let p2Taken = false;
  pads.forEach((g) => {
    // only the first phone that plays takes P2; any other phone watches
    if (g.role === "player" && v && !p2Taken) {
      g.slot = 2;
      p2Taken = true;
    } else {
      g.slot = freeSlot(host);
    }
    sendTo(g, { t: "slot", slot: g.slot, code: host.code });
  });
  host.emit();
}

// tell guests where the host is: { t: "scene", scene: "lobby" | "select" | "wait" | "fight", mode, stage }
export function hostScene(scene, extra = {}) {
  if (!host) {
    return;
  }
  const { fresh, ...rest } = extra;
  host.scene = { t: "scene", scene, ...rest };
  if (fresh) {
    host.roster = null;
  }
  broadcast(host.scene);
  host.emit();
}

// stream the fight canvas to "player" guests
export function hostStreamCanvas(canvas) {
  if (!host || !canvas?.captureStream) {
    return;
  }
  let track = null;
  try {
    track = canvas.captureStream(30).getVideoTracks()[0] || null;
    if (track) {
      track.contentHint = "motion";
    }
  } catch {
    track = null;
  }
  if (host.videoTrack && host.videoTrack !== track) {
    try {
      host.videoTrack.stop();
    } catch {
    }
  }
  host.videoTrack = track;
  for (const g of host.guests.values()) {
    if (g.role !== "player") {
      continue;
    }
    for (const tr of g.pc.getTransceivers()) {
      if (tr.sender && (tr.receiver?.track?.kind === "video")) {
        tr.sender.replaceTrack(track).catch(() => {
        });
      }
    }
  }
}

export function stopHost() {
  const h = host;
  if (!h) {
    return;
  }
  host = null;
  for (const id of [...h.guests.keys()]) {
    dropGuest(h, id);
  }
  h.unMusic?.();
  h.sig?.close();
  try {
    h.videoTrack?.stop();
  } catch {
  }
}

// ===================================== GUEST =====================================
let guest = null;

export function getGuest() {
  return guest;
}

// role: "pad" | "player". listener(state) gets { status, error, slot, code, scene, stream }
export function joinRoom(codeIn, role, listener, name = "") {
  leaveRoom();
  const code = cleanCode(codeIn);
  const g = { code, role, status: "connecting", error: null, slot: 0, scene: null, stream: null, pc: null, dc: null, sig: null, listener, timer: null, ready: false, pending: [] };
  guest = g;
  const emit = () => guest === g && listener({ status: g.status, error: g.error, slot: g.slot, code: g.code, scene: g.scene, stream: g.stream, role: g.role });
  g.emit = emit;
  if (code.length !== 4) {
    g.status = "error";
    g.error = "Room codes are 4 letters";
    emit();
    return g;
  }
  const me = PREFIX + "g-" + rid();
  const target = PREFIX + code;
  const fail = (msg) => {
    if (guest !== g || g.status === "connected") {
      return;
    }
    g.status = "error";
    g.error = msg;
    emit();
  };
  g.sig = openSignal(me, async (m) => {
    if (guest !== g) {
      return;
    }
    if (m.type === "ANSWER") {
      await g.pc.setRemoteDescription(m.payload.sdp).catch(() => fail("Couldn't connect to that room"));
      g.ready = true;
      g.pending.splice(0).forEach((c) => g.pc.addIceCandidate(c).catch(() => {
      }));
    } else if (m.type === "CANDIDATE" && m.payload?.candidate) {
      if (g.ready) {
        g.pc.addIceCandidate(m.payload.candidate).catch(() => {
        });
      } else {
        g.pending.push(m.payload.candidate);
      }
    } else if (m.type === "EXPIRE") {
      fail("No room with that code");
    }
  }, async (st, msg) => {
    if (guest !== g) {
      return;
    }
    if (st === "error") {
      fail(msg);
    } else if (st === "open") {
      await sendOffer(g, target, name).catch(() => fail("Couldn't connect to that room"));
    }
  });
  g.timer = setTimeout(() => fail("No answer from that room (check the code and try again)"), 25e3);
  emit();
  return g;
}

async function sendOffer(g, target, name) {
  const pc = new RTCPeerConnection({ iceServers: await iceServers() });
  g.pc = pc;
  const dc = pc.createDataChannel("input", { ordered: true });
  g.dc = dc;
  if (g.role === "player") {
    pc.addTransceiver("video", { direction: "recvonly" });
    pc.addTransceiver("audio", { direction: "recvonly" });
    pc.ontrack = (e) => {
      if (!g.stream) {
        g.stream = new MediaStream();
      }
      g.stream.addTrack(e.track);
      g.emit();
    };
  }
  pc.onicecandidate = (e) => e.candidate && g.sig.send("CANDIDATE", target, { candidate: e.candidate.toJSON() });
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "connected") {
      clearTimeout(g.timer);
      g.status = "connected";
      g.error = null;
      g.emit();
    } else if (["failed", "disconnected", "closed"].includes(pc.connectionState) && g.status === "connected") {
      g.status = "error";
      g.error = "Disconnected from the room";
      g.emit();
    } else if (pc.connectionState === "failed") {
      g.status = "error";
      g.error = "Couldn't connect through the relay (try again, or set your own relay in Options)";
      g.emit();
    }
  };
  dc.onmessage = (e) => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (m.t === "slot") {
      g.slot = m.slot;
    } else if (m.t === "scene") {
      g.scene = m;
    } else if (m.t === "music" && g.role === "player") {
      playMusic(m.name);
    }
    g.emit();
  };
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  g.sig.send("OFFER", target, { sdp: pc.localDescription.toJSON(), role: g.role, name });
}

function guestSend(msg) {
  if (guest?.dc && guest.dc.readyState === "open") {
    guest.dc.send(JSON.stringify(msg));
  }
}

// an InputManager-shaped sink for the touch pad: presses go to the host
export const guestInput = {
  press(code) {
    guestSend({ t: "k", c: code, d: 1 });
  },
  release(code) {
    guestSend({ t: "k", c: code, d: 0 });
  }
};

export function guestRoster(ids) {
  guestSend({ t: "roster", ids });
}

export function leaveRoom() {
  const g = guest;
  if (!g) {
    return;
  }
  guest = null;
  clearTimeout(g.timer);
  try {
    g.pc?.close();
  } catch {
  }
  g.sig?.close();
}
