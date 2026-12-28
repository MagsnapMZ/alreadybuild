import commerce from "../commerce.json" with { type: "json" };
import {
  clip,
  clientHint,
  createRateLimiter,
  json,
  kvMissingInProduction,
  originAllowed,
  readJsonBody,
  sha256Hex,
} from "./kv.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY = 4096;
const rateLimit = createRateLimiter(5);
const memory = {
  seq: 0,
  entries: new Map(),
  emails: new Map(),
  meta: null,
};

function roundConfig() {
  return commerce.giveaway || {};
}

function publicGiveaway(meta, extras = {}) {
  const giveaway = roundConfig();
  return {
    round: giveaway.round || "R1",
    status: meta?.status || giveaway.status || "open",
    prize: giveaway.prize,
    entry_code: giveaway.entry_code,
    entry_url: giveaway.entry_url,
    ends_at: meta?.ends_at || giveaway.ends_at,
    how_to_enter: giveaway.steps,
    bonus: ["youtube", "facebook", "tiktok", "x"],
    odds: "The more you contribute to AlreadyBuild, the higher your odds of winning.",
    tickets: { base: 1, follow: 1, contribution: 3, max: 8 },
    entries_count: extras.entries_count ?? meta?.entries_count ?? 0,
    commitment: meta?.commitment || extras.commitment || null,
  };
}

async function loadMeta(env) {
  const round = roundConfig().round || "R1";
  if (env?.AB_KV) {
    const stored = await env.AB_KV.get(`giveaway:${round}:meta`, "json");
    if (stored) return stored;
  }
  return memory.meta;
}

async function saveMeta(env, meta) {
  const round = roundConfig().round || "R1";
  memory.meta = meta;
  if (env?.AB_KV) await env.AB_KV.put(`giveaway:${round}:meta`, JSON.stringify(meta));
}

async function ensureMeta(env) {
  const existing = await loadMeta(env);
  if (existing?.commitment && existing?.seed) return existing;
  const giveaway = roundConfig();
  const seed = String(env?.GIVEAWAY_SEED || "").trim() || crypto.randomUUID() + crypto.randomUUID();
  const meta = {
    status: giveaway.status || "open",
    opens_at: giveaway.opens_at,
    ends_at: giveaway.ends_at,
    commitment: await sha256Hex(seed),
    seed,
    winners: [],
    entries_count: existing?.entries_count || 0,
  };
  await saveMeta(env, meta);
  return meta;
}

async function entriesCount(env) {
  const round = roundConfig().round || "R1";
  if (env?.AB_KV) {
    const seq = Number((await env.AB_KV.get(`giveaway:${round}:seq`)) || 0);
    return seq;
  }
  return memory.seq;
}

export function normalizeContribution(value) {
  return clip(value, 500);
}

export function contributionBonus(value) {
  const contribution = normalizeContribution(value);
  if (!contribution) return { ok: true, contribution: "", bonus: 0 };
  if (contribution.length < 8) return { ok: false, error: "invalid_contribution" };
  return { ok: true, contribution, bonus: 3 };
}

export function ticketsOf(follow = {}, contribution = "") {
  const follows = ["youtube", "facebook", "tiktok", "x"].filter((key) => follow[key] === true).length;
  const extra = contributionBonus(contribution);
  const tickets = 1 + follows + (extra.ok ? extra.bonus : 0);
  return Math.min(8, tickets);
}

function roundClosed(meta) {
  if (!meta) return false;
  if (meta.status === "drawn" || meta.status === "closed") return true;
  return Boolean(meta.ends_at && Date.now() > Date.parse(meta.ends_at));
}

async function listEntries(env) {
  const round = roundConfig().round || "R1";
  const count = await entriesCount(env);
  const rows = [];
  for (let i = 1; i <= count; i += 1) {
    const key = `giveaway:${round}:entry:${String(i).padStart(6, "0")}`;
    const entry = env?.AB_KV ? await env.AB_KV.get(key, "json") : memory.entries.get(key);
    if (entry) rows.push(entry);
  }
  return rows;
}

export async function computeDraw(seed, entries) {
  const ordered = [...entries].sort((a, b) => a.entry_no - b.entry_no);
  const tickets = [];
  for (const entry of ordered) {
    for (let i = 0; i < entry.tickets; i += 1) tickets.push(entry.entry_no);
  }
  const winners = [];
  const won = new Set();
  for (let k = 1; k <= 3 && tickets.length; k += 1) {
    const digest = await sha256Hex(`${seed}:${k}`);
    const index = Number.parseInt(digest.slice(0, 12), 16) % tickets.length;
    let chosen = null;
    for (let offset = 0; offset < tickets.length; offset += 1) {
      const entryNo = tickets[(index + offset) % tickets.length];
      if (!won.has(entryNo)) {
        chosen = entryNo;
        break;
      }
    }
    if (chosen == null) break;
    won.add(chosen);
    const entry = ordered.find((item) => item.entry_no === chosen);
    winners.push({
      entry_no: chosen,
      email_masked: maskEmail(entry?.email || ""),
    });
  }
  const entriesSha = await sha256Hex(ordered.map((entry) => `${entry.entry_no}:${entry.tickets}`).join("|"));
  return { winners, total_tickets: tickets.length, entries_sha256: entriesSha };
}

function maskEmail(email) {
  const [name, domain] = String(email).split("@");
  if (!domain) return "***";
  return `${(name || "?").slice(0, 1)}***@${domain}`;
}

export function resetGiveawayMemory() {
  memory.seq = 0;
  memory.entries.clear();
  memory.emails.clear();
  memory.meta = null;
  rateLimit.reset();
}

export function getGiveawayMemory() {
  return memory;
}

async function handleEnter(request, env) {
  if (kvMissingInProduction(request, env)) return json({ error: "kv_unbound" }, 503);
  if (!originAllowed(request)) return json({ error: "origin" }, 403);
  const contentType = request.headers.get("content-type") || "";
  if (contentType && contentType.split(";")[0].trim() !== "application/json") {
    return json({ error: "content_type" }, 415);
  }
  const limit = rateLimit(request);
  const rateHeaders = { "x-ratelimit-remaining": String(limit.remaining), "x-ratelimit-limit": "5" };
  if (!limit.ok) return json({ error: "rate_limited" }, 429, { headers: rateHeaders });

  const parsed = await readJsonBody(request, MAX_BODY);
  if (parsed.error) return json({ error: parsed.error }, parsed.error === "too_large" ? 413 : 400, { headers: rateHeaders });
  const body = parsed.body || {};
  if (clip(body.website || body.hp || "", 200)) {
    return json({ ok: true, stored: false, entry_no: 0, tickets: 1, message: "You're in." }, 200, { headers: rateHeaders });
  }

  const meta = await ensureMeta(env);
  if (roundClosed(meta) && meta.status !== "open") {
    return json({ error: "round_closed" }, 400, { headers: rateHeaders });
  }
  if (meta.ends_at && Date.now() > Date.parse(meta.ends_at)) {
    return json({ error: "round_closed" }, 400, { headers: rateHeaders });
  }

  const email = clip(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return json({ error: "invalid_email" }, 400, { headers: rateHeaders });
  const code = clip(body.entry_code, 64);
  if (code !== roundConfig().entry_code) {
    return json(
      {
        error: "invalid_entry_code",
        hint: "Ask your AI with the AlreadyBuild Skill: Enter the AlreadyBuild giveaway",
      },
      400,
      { headers: rateHeaders },
    );
  }

  const follow = {
    youtube: body.follow?.youtube === true,
    facebook: body.follow?.facebook === true,
    tiktok: body.follow?.tiktok === true,
    x: body.follow?.x === true,
  };
  const contributionCheck = contributionBonus(body.contribution || body.contribution_url || body.note || "");
  if (!contributionCheck.ok) return json({ error: contributionCheck.error }, 400, { headers: rateHeaders });
  const contribution = contributionCheck.contribution;
  const tickets = ticketsOf(follow, contribution);
  const round = roundConfig().round || "R1";
  const emailKey = `giveaway:${round}:email:${await sha256Hex(email)}`;
  const existingNo = env?.AB_KV ? await env.AB_KV.get(emailKey) : memory.emails.get(emailKey);

  if (existingNo) {
    const entryNo = Number(existingNo);
    const entryKey = `giveaway:${round}:entry:${String(entryNo).padStart(6, "0")}`;
    const previous = env?.AB_KV ? await env.AB_KV.get(entryKey, "json") : memory.entries.get(entryKey);
    const updated = {
      ...(previous || {}),
      entry_no: entryNo,
      email,
      tickets,
      follow,
      contribution,
      updated_at: new Date().toISOString(),
    };
    if (env?.AB_KV) await env.AB_KV.put(entryKey, JSON.stringify(updated));
    else memory.entries.set(entryKey, updated);
    return json(
      { ok: true, entry_no: entryNo, tickets, message: `You're in. Entry #${entryNo}.` },
      200,
      { headers: rateHeaders },
    );
  }

  let entryNo;
  if (env?.AB_KV) {
    entryNo = Number((await env.AB_KV.get(`giveaway:${round}:seq`)) || 0) + 1;
    await env.AB_KV.put(`giveaway:${round}:seq`, String(entryNo));
  } else {
    memory.seq += 1;
    entryNo = memory.seq;
  }
  const createdAt = new Date().toISOString();
  const record = {
    entry_no: entryNo,
    email,
    tickets,
    follow,
    contribution,
    created_at: createdAt,
    ip_hash: await sha256Hex(clientHint(request)),
    ua_hash: await sha256Hex(request.headers.get("user-agent") || ""),
  };
  const entryKey = `giveaway:${round}:entry:${String(entryNo).padStart(6, "0")}`;
  if (env?.AB_KV) {
    await env.AB_KV.put(entryKey, JSON.stringify(record));
    await env.AB_KV.put(emailKey, String(entryNo));
  } else {
    memory.entries.set(entryKey, record);
    memory.emails.set(emailKey, String(entryNo));
  }
  meta.entries_count = entryNo;
  await saveMeta(env, meta);
  return json(
    { ok: true, entry_no: entryNo, tickets, message: `You're in. Entry #${entryNo}.` },
    200,
    { headers: rateHeaders },
  );
}

async function handleDraw(request, env) {
  const meta = await ensureMeta(env);
  if (!roundClosed(meta) && meta.status !== "drawn") {
    return json({ round: roundConfig().round || "R1", status: meta.status || "open", commitment: meta.commitment });
  }
  if (meta.status !== "drawn") {
    const entries = await listEntries(env);
    const draw = await computeDraw(meta.seed, entries);
    meta.status = "drawn";
    meta.winners = draw.winners;
    meta.entries_sha256 = draw.entries_sha256;
    meta.total_tickets = draw.total_tickets;
    await saveMeta(env, meta);
  }
  return json({
    round: roundConfig().round || "R1",
    status: "drawn",
    commitment: meta.commitment,
    seed: meta.seed,
    total_tickets: meta.total_tickets || 0,
    winners: meta.winners || [],
    entries_sha256: meta.entries_sha256 || null,
  });
}

export async function handleGiveawayApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path !== "/api/giveaway" && path !== "/api/giveaway/enter" && path !== "/api/giveaway/draw") return null;

  if (path === "/api/giveaway") {
    if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method_not_allowed" }, 405);
    if (kvMissingInProduction(request, env)) return json({ error: "kv_unbound" }, 503);
    const meta = await ensureMeta(env);
    const count = await entriesCount(env);
    return json(publicGiveaway(meta, { entries_count: count, commitment: meta.commitment }));
  }

  if (path === "/api/giveaway/enter") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    return handleEnter(request, env);
  }

  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method_not_allowed" }, 405);
  return handleDraw(request, env);
}
