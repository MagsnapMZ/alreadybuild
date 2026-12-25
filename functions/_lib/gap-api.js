import {
  ANCHOR_PENDING,
  attachStamp,
  ensureStamps,
  parseStampId,
  publicStamp,
} from "./stamp.js";
import { handlePriceVotes } from "./price-votes.js";

const RATE_LIMIT = 20;
const WINDOW_MS = 60_000;
const memory = {
  logs: [],
  wishes: [],
  rates: new Map(),
  stamp_seq: 0,
  anchors: {},
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 && extra.cache ? extra.cache : "no-store",
      "x-ratelimit-limit": String(RATE_LIMIT),
      ...extra.headers,
    },
  });
}

function sanitizeQuery(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function looksLikePii(value) {
  return /@/.test(value) || /\b\d{7,}\b/.test(value);
}

function languageOf(value) {
  return /[\u4e00-\u9fff]/.test(value) ? "zh" : "en";
}

async function hashKey(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 16);
}

function clientHint(request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
}

async function rateLimit(request) {
  const key = await hashKey(`${clientHint(request)}:${new Date().toISOString().slice(0, 10)}`);
  const now = Date.now();
  const current = memory.rates.get(key) || { count: 0, reset: now + WINDOW_MS };
  if (now > current.reset) {
    current.count = 0;
    current.reset = now + WINDOW_MS;
  }
  current.count += 1;
  memory.rates.set(key, current);
  return {
    ok: current.count <= RATE_LIMIT,
    remaining: Math.max(0, RATE_LIMIT - current.count),
  };
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

async function loadState(env, seed) {
  if (env?.AB_KV) {
    const stored = await env.AB_KV.get("gap-state", "json");
    if (stored) {
      const anchors = (await env.AB_KV.get("stamp-anchors", "json")) || stored.anchors || {};
      return { ...stored, anchors };
    }
  }
  if (env?.AB_FILE) {
    try {
      const stored = JSON.parse(await env.AB_FILE.read());
      if (stored?.wishes || stored?.logs) return stored;
    } catch {
      // Missing or unreadable local JSON falls through to seed/memory.
    }
  }
  if (env?.AB_D1) {
    try {
      const wishes = await env.AB_D1.prepare("SELECT payload FROM wishes").all();
      const logs = await env.AB_D1.prepare("SELECT payload FROM search_logs ORDER BY id DESC LIMIT 200").all();
      if ((wishes.results || []).length || (logs.results || []).length) {
        return {
          wishes: (wishes.results || []).map((row) => JSON.parse(row.payload)),
          logs: (logs.results || []).map((row) => JSON.parse(row.payload)),
        };
      }
    } catch {
      // D1 schema may not be applied yet; fall through to seed/memory.
    }
  }
  if (!memory.wishes.length) {
    memory.wishes = [...(seed.wishes || [])];
    memory.logs = [...(seed.zero_hit_queries || [])].map((item) => ({
      query: item.query,
      language: item.language,
      hit_count: item.hit_count,
      timestamp: item.timestamp || "2026-12-06T00:00:00.000Z",
      seed: true,
      count: item.count || 1,
    }));
    memory.stamp_seq = seed.stamp_seq || seed.wishes?.length || 0;
    memory.anchors = seed.anchors || {};
  }
  return {
    wishes: memory.wishes,
    logs: memory.logs,
    stamp_seq: memory.stamp_seq,
    anchors: memory.anchors,
  };
}

async function saveState(env, state) {
  memory.wishes = state.wishes;
  memory.logs = state.logs;
  memory.stamp_seq = state.stamp_seq || 0;
  memory.anchors = state.anchors || {};
  if (env?.AB_KV) {
    await env.AB_KV.put("gap-state", JSON.stringify(state));
    if (state.anchors) await env.AB_KV.put("stamp-anchors", JSON.stringify(state.anchors));
  }
  if (env?.AB_FILE) {
    await env.AB_FILE.write(JSON.stringify(state, null, 2));
  }
  if (env?.AB_D1) {
    try {
      await env.AB_D1.prepare("DELETE FROM wishes").run();
      await env.AB_D1.prepare("DELETE FROM search_logs").run();
      for (const wish of state.wishes) {
        await env.AB_D1.prepare("INSERT INTO wishes (id, payload) VALUES (?, ?)").bind(wish.id, JSON.stringify(wish)).run();
      }
      for (const log of state.logs.slice(0, 200)) {
        await env.AB_D1.prepare("INSERT INTO search_logs (payload) VALUES (?)").bind(JSON.stringify(log)).run();
      }
    } catch {
      // Keep KV/memory as the live path if D1 is not migrated yet.
    }
  }
}

function aggregateZeroHits(logs) {
  const map = new Map();
  for (const log of logs) {
    if ((log.hit_count || 0) > 0) continue;
    const key = log.query.toLowerCase();
    const current = map.get(key) || {
      query: log.query,
      language: log.language,
      hit_count: 0,
      count: 0,
      seed: Boolean(log.seed),
      last_seen: log.timestamp,
    };
    current.count += log.count || 1;
    current.last_seen = log.timestamp || current.last_seen;
    current.seed = current.seed && Boolean(log.seed);
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 20);
}

export async function handleGapApi(request, env = {}, seed = { wishes: [], zero_hit_queries: [] }) {
  const priceVotes = await handlePriceVotes(request, env);
  if (priceVotes) return priceVotes;
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const loaded = await loadState(env, seed);
  const state = await ensureStamps(loaded);
  if (state.wishes.some((wish, index) => wish.sha256 !== loaded.wishes[index]?.sha256)) {
    await saveState(env, state);
  }

  if ((request.method === "GET" || request.method === "HEAD") && (path === "/api/gaps" || path === "/api/gap-board")) {
    return json(
      {
        disclaimer: "Not listed ≠ doesn't exist / 未收录不代表不存在",
        zero_hit_queries: aggregateZeroHits(state.logs),
        wishes: [...state.wishes].sort((a, b) => b.votes - a.votes),
      },
      200,
      {
        cache: "no-store",
        headers: { "x-ratelimit-remaining": String(RATE_LIMIT) },
      },
    );
  }

  const stampMatch = path.match(/^\/api\/stamps\/(.+)$/);
  const wishStampMatch = path.match(/^\/api\/wishes\/([^/]+)\/stamp$/);
  if ((request.method === "GET" || request.method === "HEAD") && (stampMatch || wishStampMatch)) {
    const token = stampMatch ? stampMatch[1] : wishStampMatch[1];
    const stampId = parseStampId(token);
    const wish = state.wishes.find(
      (item) => item.id === token || item.stamp_id === stampId || item.stamp_id === decodeURIComponent(token),
    );
    if (!wish) return json({ error: "not_found" }, 404, { cache: "no-store" });
    const day = String(wish.stamp_timestamp || wish.created_at || "").slice(0, 10);
    return json(publicStamp(wish, state.anchors?.[day] || null), 200, {
      cache: "public, max-age=30",
      headers: { "x-ratelimit-remaining": String(RATE_LIMIT) },
    });
  }

  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }

  const limit = await rateLimit(request);
  const rateHeaders = { "x-ratelimit-remaining": String(limit.remaining) };
  if (!limit.ok) return json({ error: "rate_limited" }, 429, { headers: rateHeaders });

  const body = await readBody(request);

  if (path === "/api/search-log") {
    const query = sanitizeQuery(body.query);
    if (!query || looksLikePii(query)) return json({ ok: true, stored: false }, 200, { headers: rateHeaders });
    state.logs.unshift({
      query,
      language: body.language === "zh" || body.language === "en" ? body.language : languageOf(query),
      hit_count: Number.isFinite(body.hit_count) ? Math.max(0, Number(body.hit_count)) : 0,
      timestamp: new Date().toISOString(),
    });
    state.logs = state.logs.slice(0, 500);
    await saveState(env, state);
    return json({ ok: true, stored: true }, 200, { headers: rateHeaders });
  }

  if (path === "/api/wishes") {
    const idea = sanitizeQuery(body.idea);
    if (!idea || looksLikePii(idea)) return json({ error: "invalid_idea" }, 400, { headers: rateHeaders });
    const createdAt = new Date().toISOString();
    const seq = (state.stamp_seq || 0) + 1;
    const wish = await attachStamp(
      {
        id: crypto.randomUUID(),
        idea,
        idea_zh: sanitizeQuery(body.idea_zh || ""),
        description: sanitizeQuery(body.description || body.idea_zh || idea),
        language: languageOf(idea),
        votes: 1,
        claims: [],
        seed: false,
        created_at: createdAt,
        stamp_timestamp: createdAt,
        anchor_status: ANCHOR_PENDING,
        external_claim_status: "none",
      },
      seq,
    );
    state.stamp_seq = seq;
    state.wishes.unshift(wish);
    await saveState(env, state);
    return json({ ok: true, wish, stamp: publicStamp(wish) }, 200, { headers: rateHeaders });
  }

  const voteMatch = path.match(/^\/api\/wishes\/([^/]+)\/upvote$/);
  if (voteMatch) {
    const wish = state.wishes.find((item) => item.id === voteMatch[1]);
    if (!wish) return json({ error: "not_found" }, 404, { headers: rateHeaders });
    wish.votes += 1;
    await saveState(env, state);
    return json({ ok: true, wish }, 200, { headers: rateHeaders });
  }

  const claimMatch = path.match(/^\/api\/wishes\/([^/]+)\/claim$/);
  if (claimMatch) {
    const wish = state.wishes.find((item) => item.id === claimMatch[1]);
    const claimUrl = sanitizeQuery(body.url);
    if (!wish) return json({ error: "not_found" }, 404, { headers: rateHeaders });
    if (!/^https?:\/\//.test(claimUrl)) return json({ error: "invalid_url" }, 400, { headers: rateHeaders });
    wish.claims = [...(wish.claims || []), { url: claimUrl, created_at: new Date().toISOString() }].slice(0, 8);
    await saveState(env, state);
    return json({ ok: true, wish }, 200, { headers: rateHeaders });
  }

  return json({ error: "not_found" }, 404, { headers: rateHeaders });
}

export function createMemorySeed(seed) {
  memory.wishes = [...(seed.wishes || [])];
  memory.logs = [...(seed.zero_hit_queries || [])].map((item) => ({
    query: item.query,
    language: item.language,
    hit_count: item.hit_count,
    timestamp: "2026-12-06T00:00:00.000Z",
    seed: true,
    count: item.count || 1,
  }));
  memory.stamp_seq = seed.stamp_seq || seed.wishes?.length || 0;
  memory.anchors = seed.anchors || {};
}
