import { isReferenceRequest } from "./reference-request.js";
import { licenseNoticeKind } from "./inquiry-license.js";

export const REQUEST_TYPES = ["preorder_kit", "custom_mod", "build_scratch"];
export const INQUIRY_INDEX_KEY = "inquiry:index";
export const INQUIRY_META_KEY = "inquiry:meta";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROJECT_ID_RE = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
const AB_ID_RE = /^AB-#\d{5}$/;
const RATE_LIMIT = 8;
const WINDOW_MS = 60_000;
const MAX_BODY = 8192;
const NOTES_MAX = 2000;
const NAME_MAX = 200;
const INDEX_MAX = 1000;

const memory = {
  records: new Map(),
  index: [],
  meta: { count: 0, last_id: null, last_at: null },
  rates: new Map(),
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra.headers,
    },
  });
}

function clientHint(request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
}

function rateLimit(request) {
  const key = `${clientHint(request)}:${new Date().toISOString().slice(0, 13)}`;
  const now = Date.now();
  const current = memory.rates.get(key) || { count: 0, reset: now + WINDOW_MS };
  if (now > current.reset) {
    current.count = 0;
    current.reset = now + WINDOW_MS;
  }
  current.count += 1;
  memory.rates.set(key, current);
  return { ok: current.count <= RATE_LIMIT, remaining: Math.max(0, RATE_LIMIT - current.count) };
}

function clip(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function parseQuantity(value) {
  if (typeof value === "number" && Number.isInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) return Number(value.trim());
  return NaN;
}

export function inquiryKey(isoDate, id) {
  return `inquiry:${isoDate}:${id}`;
}

export function validateInquiry(body = {}) {
  const honeypot = clip(body.website || body.company_url || body.hp || "", 200);
  if (honeypot) return { ok: true, discarded: true };
  if (isReferenceRequest(body)) return { ok: false, error: "reference_only" };

  const email = clip(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "invalid_email" };

  const quantity = parseQuantity(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
    return { ok: false, error: "invalid_quantity" };
  }

  const requestType = String(body.request_type || "");
  if (!REQUEST_TYPES.includes(requestType)) return { ok: false, error: "invalid_request_type" };

  const projectId = clip(body.project_id, 128);
  if (!PROJECT_ID_RE.test(projectId)) return { ok: false, error: "invalid_project" };

  const abId = clip(body.ab_id, 16);
  if (!AB_ID_RE.test(abId)) return { ok: false, error: "invalid_ab_id" };

  const projectName = clip(body.project_name, NAME_MAX);
  if (!projectName) return { ok: false, error: "invalid_project_name" };

  const domain = String(body.domain || "");
  if (domain && domain !== "Hardware" && domain !== "Hybrid") {
    return { ok: false, error: "invalid_domain" };
  }

  const notes = String(body.notes || body.requirements || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, NOTES_MAX);

  const license = clip(body.license, 200);
  const commercialOk = body.commercial_ok === true ? true : body.commercial_ok === false ? false : null;

  return {
    ok: true,
    discarded: false,
    record: {
      email,
      quantity,
      request_type: requestType,
      project_id: projectId,
      ab_id: abId,
      project_name: projectName,
      domain: domain || null,
      notes,
      license: license || null,
      commercial_ok: commercialOk,
      license_notice: licenseNoticeKind({ license, commercial_ok: commercialOk }),
    },
  };
}

async function readJsonBody(request) {
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_BODY) return { error: "too_large" };
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return { error: "too_large" };
    return { body: raw ? JSON.parse(raw) : {} };
  } catch {
    return { error: "invalid_json" };
  }
}

async function loadIndex(env) {
  if (env?.AB_KV) {
    const stored = await env.AB_KV.get(INQUIRY_INDEX_KEY, "json");
    if (stored && Array.isArray(stored.items)) return stored;
    return { items: [], updated_at: null };
  }
  return { items: memory.index, updated_at: memory.meta.last_at };
}

async function saveRecord(env, key, record, indexEntry) {
  memory.records.set(key, record);
  memory.index = [indexEntry, ...memory.index.filter((item) => item.id !== indexEntry.id)].slice(0, INDEX_MAX);
  memory.meta = {
    count: (memory.meta.count || 0) + 1,
    last_id: record.id,
    last_at: record.created_at,
  };

  if (!env?.AB_KV) return "memory";

  await env.AB_KV.put(key, JSON.stringify(record));
  const index = await loadIndex(env);
  const items = [indexEntry, ...(index.items || []).filter((item) => item.id !== indexEntry.id)].slice(0, INDEX_MAX);
  await env.AB_KV.put(
    INQUIRY_INDEX_KEY,
    JSON.stringify({ updated_at: record.created_at, count: items.length, items }),
  );
  const previous = (await env.AB_KV.get(INQUIRY_META_KEY, "json")) || { count: 0 };
  await env.AB_KV.put(
    INQUIRY_META_KEY,
    JSON.stringify({
      count: Number(previous.count || 0) + 1,
      last_id: record.id,
      last_at: record.created_at,
      last_key: key,
    }),
  );
  return "kv";
}

export function resetInquiryMemory() {
  memory.records.clear();
  memory.index = [];
  memory.meta = { count: 0, last_id: null, last_at: null };
  memory.rates.clear();
}

export function getInquiryMemory() {
  return {
    records: memory.records,
    index: memory.index,
    meta: memory.meta,
  };
}

/** Returns a Response for /api/inquiry, or null if the path is not ours. */
export async function handleInquiryApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path !== "/api/inquiry") return null;

  const kvBound = Boolean(env?.AB_KV?.put);

  if (request.method === "GET" || request.method === "HEAD") {
    return json({
      open: true,
      storage: kvBound ? "kv" : "memory",
      endpoint: "/api/inquiry",
    });
  }

  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);

  const contentType = request.headers.get("content-type") || "";
  if (contentType && contentType.split(";")[0].trim() !== "application/json") {
    return json({ error: "content_type" }, 415);
  }

  const limit = rateLimit(request);
  const rateHeaders = { "x-ratelimit-remaining": String(limit.remaining), "x-ratelimit-limit": String(RATE_LIMIT) };
  if (!limit.ok) return json({ error: "rate_limited" }, 429, { headers: rateHeaders });

  const parsed = await readJsonBody(request);
  if (parsed.error) return json({ error: parsed.error }, parsed.error === "too_large" ? 413 : 400, { headers: rateHeaders });

  const checked = validateInquiry(parsed.body || {});
  if (!checked.ok) return json({ error: checked.error }, 400, { headers: rateHeaders });
  if (checked.discarded) return json({ ok: true, stored: false }, 200, { headers: rateHeaders });

  const createdAt = new Date().toISOString();
  const id = crypto.randomUUID();
  const isoDate = createdAt.slice(0, 10);
  const key = inquiryKey(isoDate, id);
  const record = {
    id,
    key,
    created_at: createdAt,
    status: "new",
    ...checked.record,
  };
  const indexEntry = {
    id,
    key,
    created_at: createdAt,
    email: record.email,
    project_id: record.project_id,
    ab_id: record.ab_id,
    project_name: record.project_name,
    request_type: record.request_type,
    quantity: record.quantity,
    status: "new",
  };

  try {
    const storage = await saveRecord(env, key, record, indexEntry);
    return json(
      {
        ok: true,
        stored: true,
        id,
        key,
        storage,
        quote: "pending",
      },
      200,
      { headers: rateHeaders },
    );
  } catch {
    return json({ error: "unavailable" }, 503, { headers: rateHeaders });
  }
}
