// Shared global leaderboard via dreamlo.com
// Free dreamlo boards are HTTP-only; from github.io (HTTPS) we use a CORS proxy.

const KEY = "gale-leaderboard";
const NAME_KEY = "gale-pilot-name";
const ID_KEY = "gale-pilot-id";
const MAX = 30;
const PROXY = "https://proxy.cors.dev/";

function getApiBase() {
  const c = (typeof window !== "undefined" && window.GALE_LEADERBOARD) || {};
  return String(c.apiBase || "").trim().replace(/\/$/, "");
}
async function apiRequest(path, options = {}) {
  const base = getApiBase();
  if (!base) return null;
  const res = await fetch(base + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (!res.ok) throw new Error("Leaderboard API " + res.status);
  return res.json();
}
let resolvedPilotName = null;
export async function resolvePilotName() {
  if (!getApiBase()) return getPilotName();
  try {
    const data = await apiRequest("/identity");
    if (data && typeof data.name === "string") {
      resolvedPilotName = data.name;
      try { localStorage.setItem(NAME_KEY, data.name); } catch {}
      return data.name;
    }
  } catch (e) { console.warn("IP identity lookup failed", e); }
  return getPilotName();
}

const PREFIXES = [
  "Nova", "Orbit", "Comet", "Quasar", "Pulsar", "Nebula", "Astro", "Cosmo",
  "Vega", "Lyra", "Orion", "Atlas", "Rogue", "Flux", "Ion", "Zenith",
];

function getCodes() {
  const c = (typeof window !== "undefined" && window.GALE_LEADERBOARD) || {};
  return {
    publicCode: String(c.publicCode || "").trim(),
    privateCode: String(c.privateCode || "").trim(),
  };
}

export function isGlobalEnabled() {
  const { publicCode, privateCode } = getCodes();
  return publicCode.length > 8 && privateCode.length > 8;
}

function loadLocal() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function saveLocal(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch {}
}

function getOrCreateId() {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (id && /^[A-Z0-9]{4}$/.test(id)) return id;
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    id = "";
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint8Array(4);
      crypto.getRandomValues(buf);
      for (let i = 0; i < 4; i++) id += chars[buf[i] % chars.length];
    } else {
      for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
    }
    localStorage.setItem(ID_KEY, id);
    return id;
  } catch {
    return "X" + String(Date.now()).slice(-3);
  }
}

function makeUniqueName() {
  const id = getOrCreateId();
  let prefix = "Pilot";
  try {
    const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
    prefix = PREFIXES[n % PREFIXES.length];
  } catch {}
  return prefix + "-" + id;
}

export function getPilotName() {
  if (resolvedPilotName) return resolvedPilotName;
  try {
    const saved = localStorage.getItem(NAME_KEY);
    if (saved && /^[A-Za-z]+-[A-Z0-9]{3,4}$/.test(saved)) return saved;
    const name = makeUniqueName();
    localStorage.setItem(NAME_KEY, name);
    return name;
  } catch {
    return makeUniqueName();
  }
}

function normalize(list) {
  if (!Array.isArray(list)) return [];
  const map = new Map();
  list.forEach((e) => {
    if (!e || !e.name || !(Number(e.score) > 0)) return;
    const name = String(e.name).slice(0, 20);
    const score = Math.floor(Number(e.score));
    const prev = map.get(name);
    if (!prev || score > prev.score) {
      map.set(name, {
        name,
        score,
        level: Math.floor(Number(e.level) || Number(e.seconds) || 1),
        t: e.t || Date.now(),
      });
    }
  });
  return [...map.values()].sort((a, b) => b.score - a.score).slice(0, MAX);
}

export function getLeaderboard() {
  return normalize(loadLocal());
}

function parseDreamlo(data) {
  try {
    let entries = data?.dreamlo?.leaderboard?.entry;
    if (!entries) return [];
    if (!Array.isArray(entries)) entries = [entries];
    return entries.map((e) => ({
      name: e.name,
      score: Number(e.score),
      level: Number(e.seconds) || Number(e.text) || 1,
      t: Date.now(),
    }));
  } catch {
    return [];
  }
}

function dreamloUrl(path) {
  return PROXY + "http://dreamlo.com/lb/" + path;
}

async function fetchGlobal() {
  const { publicCode } = getCodes();
  if (!publicCode) return null;
  const res = await fetch(dreamloUrl(encodeURIComponent(publicCode) + "/json"));
  if (!res.ok) throw new Error("GET " + res.status);
  const text = await res.text();
  if (text.startsWith("ERROR")) throw new Error(text);
  return normalize(parseDreamlo(JSON.parse(text)));
}

async function pushScore(name, score, level) {
  const { privateCode } = getCodes();
  if (!privateCode) return;
  const safe = encodeURIComponent(String(name).replace(/[*/\\]/g, ""));
  const path =
    encodeURIComponent(privateCode) +
    "/add/" +
    safe +
    "/" +
    Math.floor(score) +
    "/" +
    (Math.floor(level) || 1);
  const res = await fetch(dreamloUrl(path));
  if (!res.ok) throw new Error("ADD " + res.status);
  const text = await res.text();
  if (text.startsWith("ERROR")) throw new Error(text);
}

function mergeBoards(...lists) {
  return normalize(lists.flat());
}

export async function refreshLeaderboard() {
  if (getApiBase()) {
    try {
      const data = await apiRequest("/leaderboard");
      const list = normalize(data?.entries || []);
      saveLocal(list);
      return { list, global: true, ipLinked: true };
    } catch (e) { console.warn("IP leaderboard read failed", e); }
  }
  try {
    const remote = await fetchGlobal();
    if (remote) {
      const merged = mergeBoards(loadLocal(), remote);
      saveLocal(merged);
      return { list: merged, global: true, ipLinked: false };
    }
  } catch (e) { console.warn("Global leaderboard read failed", e); }
  return { list: getLeaderboard(), global: false, ipLinked: false };
}

export async function recordScore(_name, score, level) {
  if (!score || score < 1) return getLeaderboard();
  if (getApiBase()) {
    try {
      const data = await apiRequest("/score", {
        method: "POST",
        body: JSON.stringify({ score: Math.floor(score), level: Math.floor(level || 1) }),
      });
      const list = normalize(data?.entries || []);
      saveLocal(list);
      if (data?.name) resolvedPilotName = data.name;
      return list;
    } catch (e) { console.warn("IP leaderboard write failed", e); }
  }
  const entry = { name: getPilotName(), score: Math.floor(score), level: level || 1, t: Date.now() };
  let list = mergeBoards(loadLocal(), [entry]);
  saveLocal(list);
  if (isGlobalEnabled()) {
    try {
      await pushScore(entry.name, entry.score, entry.level);
      const remote = (await fetchGlobal()) || [];
      list = mergeBoards(remote, list, [entry]);
      saveLocal(list);
    } catch (e) { console.warn("Global leaderboard write failed", e); }
  }
  return list;
}
