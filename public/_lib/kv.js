export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra.headers,
    },
  });
}

export function clientHint(request) {
  return request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local";
}

export function isProductionHost(request) {
  const host = new URL(request.url).hostname;
  return (
    host === "alreadybuild.com" ||
    host === "www.alreadybuild.com" ||
    host.endsWith(".alreadybuild.pages.dev")
  );
}

export function kvMissingInProduction(request, env = {}) {
  return isProductionHost(request) && !env?.AB_KV?.put;
}

export async function sha256Hex(value) {
  const data = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function clip(value, max) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function createRateLimiter(limit, windowMs = 60_000) {
  const rates = new Map();
  function rateLimit(request) {
    const key = `${clientHint(request)}:${new Date().toISOString().slice(0, 13)}`;
    const now = Date.now();
    const current = rates.get(key) || { count: 0, reset: now + windowMs };
    if (now > current.reset) {
      current.count = 0;
      current.reset = now + windowMs;
    }
    current.count += 1;
    rates.set(key, current);
    return { ok: current.count <= limit, remaining: Math.max(0, limit - current.count) };
  }
  rateLimit.reset = () => rates.clear();
  return rateLimit;
}

export async function readJsonBody(request, maxBody) {
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > maxBody) return { error: "too_large" };
  try {
    const raw = await request.text();
    if (raw.length > maxBody) return { error: "too_large" };
    return { body: raw ? JSON.parse(raw) : {} };
  } catch {
    return { error: "invalid_json" };
  }
}

export function originAllowed(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return origin === new URL(request.url).origin;
}
