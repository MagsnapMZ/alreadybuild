// Cloudflare Pages advanced mode: only /api/* reaches this worker (see _routes.json).
// Static assets are served by Pages directly; anything else falls back to ASSETS.
// Price poll: 多少钱你愿意买 — 4 tiers ($20 / $40 / $80 / 不买), one vote per voter per project, changeable.
import { handleInquiryApi } from "./_lib/inquiry-api.js";
const PRICE_TIERS = [20, 40, 80, 0];

const memoryVotes = new Map(); // project_id -> Map(voter -> tier)

function countsOf(voters) {
  const counts = { "20": 0, "40": 0, "80": 0, "0": 0 };
  for (const tier of voters.values()) counts[String(tier)] = (counts[String(tier)] || 0) + 1;
  return counts;
}

async function loadProjectVotes(env, projectId) {
  if (env?.AB_KV) {
    const stored = await env.AB_KV.get(`price-votes:${projectId}`, "json");
    if (stored && typeof stored === "object") return new Map(Object.entries(stored));
  }
  return memoryVotes.get(projectId) || new Map();
}

async function saveProjectVotes(env, projectId, voters) {
  memoryVotes.set(projectId, voters);
  if (env?.AB_KV) {
    await env.AB_KV.put(`price-votes:${projectId}`, JSON.stringify(Object.fromEntries(voters)));
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const PROJECT_RE = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
const VOTER_RE = /^[a-z0-9-]{8,64}$/i;

/** Returns a Response for /api/price-votes, or null if the path is not ours. */
async function handlePriceVotes(request, env = {}) {
  const url = new URL(request.url);
  if (url.pathname.replace(/\/$/, "") !== "/api/price-votes") return null;

  if (request.method === "GET" || request.method === "HEAD") {
    const projectId = url.searchParams.get("project") || "";
    if (!PROJECT_RE.test(projectId)) return json({ error: "invalid_project" }, 400);
    const voters = await loadProjectVotes(env, projectId);
    const counts = countsOf(voters);
    return json({ project_id: projectId, tiers: PRICE_TIERS, counts, total: voters.size });
  }

  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const projectId = String(body.project_id || "");
  const tier = Number(body.tier);
  const voter = String(body.voter || "");
  if (!PROJECT_RE.test(projectId)) return json({ error: "invalid_project" }, 400);
  if (!PRICE_TIERS.includes(tier)) return json({ error: "invalid_tier" }, 400);
  if (!VOTER_RE.test(voter)) return json({ error: "invalid_voter" }, 400);

  const voters = await loadProjectVotes(env, projectId);
  voters.set(voter, tier);
  await saveProjectVotes(env, projectId, voters);
  return json({ ok: true, project_id: projectId, tier, tiers: PRICE_TIERS, counts: countsOf(voters), total: voters.size });
}

// A response is a survey, never a purchase. Do not store display text,
// names, IPs, user agents, referrer URLs or a cross-page identifier here.
async function interest(request, env) {
  const kv = env?.AB_KV;
  if (request.method === "GET") return json({ open: !!kv?.put });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!kv?.put) return json({ error: "closed" }, 503);
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return json({ error: "origin" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return json({ error: "content_type" }, 415);
  if (Number(request.headers.get("content-length")) > 512)
    return json({ error: "too_large" }, 413);
  let entry;
  try {
    let raw = "";
    const decoder = new TextDecoder();
    let bytes = 0;
    if (!request.body) throw new Error();
    for await (const chunk of request.body) {
      bytes += chunk.byteLength;
      if (bytes > 512) return json({ error: "too_large" }, 413);
      raw += decoder.decode(chunk, { stream: true });
    }
    entry = JSON.parse(raw + decoder.decode());
  } catch { return json({ error: "invalid_request" }, 400); }
  const { id, source, creative, path, budget } = entry || {};
  if (typeof id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id) ||
      Object.keys(entry).length !== 5 ||
      !["youtube", "instagram", "tiktok", "facebook", "index", "direct"].includes(source) ||
      !["ft01a", "ft01b", "none"].includes(creative) ||
      !["buy", "case", "build", "pass"].includes(path) ||
      !(path === "pass" ? budget === "0" : ["49", "99", "149", "199", "299", "more", "unsure"].includes(budget)))
    return json({ error: "invalid_response" }, 400);
  const record = { date: new Date().toISOString().slice(0,10), source, creative, path, budget };
  try {
    // One key per response. An acknowledgement retry can reuse that key.
    await kv.put("interest:v1:fliptrack:" + id, JSON.stringify(record), { expirationTtl: 2592000 });
  } catch { return json({ error: "unavailable" }, 503); }
  return json({ saved: true });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/interest/fliptrack") return interest(request, env);
    const inquiry = await handleInquiryApi(request, env);
    if (inquiry) return inquiry;
    const priceVotes = await handlePriceVotes(request, env);
    if (priceVotes) return priceVotes;
    if (env?.ASSETS) return env.ASSETS.fetch(request);
    return new Response(JSON.stringify({ error: "not_found" }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  },
};
