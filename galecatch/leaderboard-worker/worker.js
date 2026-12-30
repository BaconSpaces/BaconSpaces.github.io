// Gale Catch IP-linked leaderboard — Cloudflare Worker + D1
// Bind D1 as DB and set IP_HASH_SECRET to a long random secret.
// Set ALLOWED_ORIGIN to https://baconspaces.github.io
const MAX_ENTRIES = 30;
const json = (data, status = 200, origin = "*") => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "Content-Type",
    "cache-control": "no-store" }
});
async function ipHash(ip, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function identity(request, env) {
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip || !env.IP_HASH_SECRET) throw new Error("IP identity service is not configured");
  const hash = await ipHash(ip, env.IP_HASH_SECRET);
  let row = await env.DB.prepare("SELECT username FROM pilots WHERE ip_hash = ?").bind(hash).first();
  if (!row) {
    const suffix = hash.slice(0, 8).toUpperCase();
    const username = "Pilot-" + suffix;
    await env.DB.prepare("INSERT OR IGNORE INTO pilots (ip_hash, username, created_at) VALUES (?, ?, ?)").bind(hash, username, Date.now()).run();
    row = await env.DB.prepare("SELECT username FROM pilots WHERE ip_hash = ?").bind(hash).first();
  }
  return { hash, name: row.username };
}
async function entries(env) {
  const result = await env.DB.prepare("SELECT username AS name, score, level, updated_at AS t FROM scores ORDER BY score DESC, updated_at ASC LIMIT ?").bind(MAX_ENTRIES).all();
  return result.results || [];
}
export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || "*";
    if (request.method === "OPTIONS") return new Response(null, { headers: {
      "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "Content-Type", "access-control-max-age": "86400" } });
    const url = new URL(request.url);
    try {
      if (url.pathname === "/identity" && request.method === "GET") {
        const pilot = await identity(request, env);
        return json({ name: pilot.name }, 200, origin);
      }
      if (url.pathname === "/leaderboard" && request.method === "GET") {
        return json({ entries: await entries(env) }, 200, origin);
      }
      if (url.pathname === "/score" && request.method === "POST") {
        const pilot = await identity(request, env);
        const body = await request.json();
        const score = Math.floor(Number(body.score));
        const level = Math.floor(Number(body.level));
        if (!Number.isSafeInteger(score) || score < 1 || score > 100000000 || !Number.isSafeInteger(level) || level < 1 || level > 100000) {
          return json({ error: "Invalid score or level" }, 400, origin);
        }
        await env.DB.prepare(`INSERT INTO scores (ip_hash, username, score, level, updated_at)
          VALUES (?, ?, ?, ?, ?) ON CONFLICT(ip_hash) DO UPDATE SET
          username=excluded.username, score=MAX(scores.score, excluded.score),
          level=CASE WHEN excluded.score >= scores.score THEN excluded.level ELSE scores.level END,
          updated_at=excluded.updated_at`).bind(pilot.hash, pilot.name, score, level, Date.now()).run();
        return json({ name: pilot.name, entries: await entries(env) }, 200, origin);
      }
      return json({ error: "Not found" }, 404, origin);
    } catch (err) {
      return json({ error: "Leaderboard service error" }, 500, origin);
    }
  }
};
