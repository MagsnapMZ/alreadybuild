// Cloudflare Pages advanced mode: only /api/* reaches this worker (see _routes.json).
// Static assets are served by Pages directly; anything else falls back to ASSETS.
import seed from "./gaps-seed.json" with { type: "json" };
import { handleGapApi } from "./_lib/gap-api.js";
import { handleGiveawayApi } from "./_lib/giveaway-api.js";
import { handleInquiryApi } from "./_lib/inquiry-api.js";
import { handleOrdersApi } from "./_lib/orders-api.js";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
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
      !["youtube", "facebook", "instagram", "tiktok", "index", "direct"].includes(source) ||
      !["ft01a", "ft01b", "none"].includes(creative) ||
      !["buy", "case", "build", "pass"].includes(path) ||
      !(path === "pass" ? budget === "0" : ["49", "99", "149", "199", "299", "more", "unsure"].includes(budget)))
    return json({ error: "invalid_response" }, 400);
  const record = { date: new Date().toISOString().slice(0,10), source, creative, path, budget };
  try {
    await kv.put("interest:v1:fliptrack:" + id, JSON.stringify(record), { expirationTtl: 2592000 });
  } catch { return json({ error: "unavailable" }, 503); }
  return json({ saved: true });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/interest/fliptrack") return interest(request, env);
    const orders = await handleOrdersApi(request, env);
    if (orders) return orders;
    const giveaway = await handleGiveawayApi(request, env);
    if (giveaway) return giveaway;
    const inquiry = await handleInquiryApi(request, env);
    if (inquiry) return inquiry;
    const path = new URL(request.url).pathname;
    if (path.startsWith("/api/")) return handleGapApi(request, env, seed);
    if (env?.ASSETS) return env.ASSETS.fetch(request);
    return json({ error: "not_found" }, 404);
  },
};
