import commerce from "../commerce.json" with { type: "json" };
import prices from "../prices.json" with { type: "json" };
import catalog from "../projects.json" with { type: "json" };
import { isReferenceRequest } from "./reference-request.js";
import {
  clip,
  createRateLimiter,
  json,
  kvMissingInProduction,
  originAllowed,
  readJsonBody,
} from "./kv.js";

const PAYPAL_INVOICE_NOTE =
  "We'll email you a PayPal invoice within 24 hours. Pay by PayPal or card through PayPal; we ship after payment.";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROJECT_ID_RE = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
const AB_ID_RE = /^AB-#\d{5}$/;
const PLUG_TYPES = new Set(["US", "UK", "EU"]);
const MAX_BODY = 8192;
const INDEX_MAX = 1000;
const rateLimit = createRateLimiter(8);

const memory = {
  records: new Map(),
  index: [],
  seq: 0,
};

function shopItem(sku) {
  return (commerce.shop || []).find((item) => item.sku === sku) || null;
}

function catalogProject(projectId, abId) {
  return (catalog.projects || []).find((item) => item.id === projectId || (abId && item.ab_id === abId)) || null;
}

function shopItemFor(body = {}) {
  const sku = clip(body.sku, 64);
  const projectId = clip(body.project_id, 128);
  return (
    shopItem(sku) ||
    (projectId === "github-arendst-tasmota" ? shopItem("tasmota-plug") : null) ||
    (commerce.shop || []).find((item) => item.project_id === projectId) ||
    null
  );
}

function shipRegion(value, country) {
  const region = String(value || "").toUpperCase();
  if (PLUG_TYPES.has(region)) return region;
  const code = String(country || "").toUpperCase();
  if (code === "US" || code === "USA") return "US";
  if (code === "UK" || code === "GB") return "UK";
  if (code === "EU" || code === "DE" || code === "FR" || code === "ES" || code === "IT" || code === "NL") return "EU";
  return "";
}

function plugRegion(plugType, country) {
  const plug = String(plugType || "").toUpperCase();
  if (PLUG_TYPES.has(plug)) return plug;
  const code = String(country || "").toUpperCase();
  if (code === "US" || code === "USA") return "US";
  if (code === "UK" || code === "GB") return "UK";
  return "EU";
}

export function quoteOrder(body = {}) {
  if (isReferenceRequest(body)) return { ok: false, error: "reference_only" };
  const sku = clip(body.sku, 64) || (body.project_id === "github-arendst-tasmota" ? "tasmota-plug" : "");
  const projectId = clip(body.project_id, 128);
  const quantity = Number(body.quantity ?? body.qty);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
    return { ok: false, error: "invalid_quantity" };
  }

  const hero = shopItemFor({ ...body, sku, project_id: projectId });
  if (hero) {
    const needsPlug = hero.needs_plug === true || (Array.isArray(hero.plug_types) && hero.plug_types.length > 0);
    const region = needsPlug
      ? plugRegion(body.plug_type, body.ship_to?.country || body.country)
      : shipRegion(body.ship_region || body.plug_type, body.ship_to?.country || body.country);
    if (!needsPlug && !PLUG_TYPES.has(region)) return { ok: false, error: "invalid_ship_region" };
    const unit = Number(hero.price_delivered_usd?.[region]);
    if (!Number.isFinite(unit)) return { ok: false, error: needsPlug ? "invalid_plug_type" : "invalid_ship_region" };
    return {
      ok: true,
      sku: hero.sku,
      project_id: hero.project_id,
      ab_id: hero.ab_id,
      quantity,
      plug_type: needsPlug ? region : null,
      ship_region: region,
      unit_usd: unit,
      amount_usd: Math.round(unit * quantity * 100) / 100,
      fulfillment: "in_stock",
    };
  }

  if (!PROJECT_ID_RE.test(projectId)) return { ok: false, error: "invalid_project" };
  const price = prices[projectId];
  if (price?.sellable) {
    const tier = (price.price_tiers || []).find((item) => item.qty === quantity) || null;
    const unit = Number(tier?.per_set_usd ?? price.price_1pc_usd);
    const amount = Number(tier?.total_usd ?? unit * quantity);
    if (!Number.isFinite(amount)) return { ok: false, error: "price_unavailable" };
    return {
      ok: true,
      sku: sku || projectId,
      project_id: projectId,
      ab_id: clip(body.ab_id, 16),
      quantity,
      plug_type: clip(body.plug_type, 8).toUpperCase() || null,
      unit_usd: unit,
      amount_usd: Math.round(amount * 100) / 100,
      fulfillment: price.status === "ready_made_buy_on_order" || price.status === "in_stock" ? "in_stock" : "custom_build",
      estimate: true,
      lead_time: catalogProject(projectId, body.ab_id)?.ship_time || "10–14d",
    };
  }

  const project = catalogProject(projectId, clip(body.ab_id, 16));
  if (!project || project.domain === "Software") return { ok: false, error: "not_sellable" };
  const unit = Number(project.commerce?.price_usd);
  if (!Number.isFinite(unit) || unit <= 0) return { ok: false, error: "not_sellable" };
  return {
    ok: true,
    sku: sku || project.id,
    project_id: project.id,
    ab_id: project.ab_id,
    quantity,
    plug_type: clip(body.plug_type, 8).toUpperCase() || null,
    ship_region: shipRegion(body.ship_region || body.plug_type, body.ship_to?.country || body.country) || "US",
    unit_usd: unit,
    amount_usd: Math.round(unit * quantity * 100) / 100,
    fulfillment: "custom_build",
    estimate: true,
    lead_time: project.ship_time || project.commerce?.ship_time || "10–14d",
    project_title: clip(body.project_title, 200) || project.name,
  };
}

function paymentStep(env, orderId, amount) {
  const link = String(env?.PAYMENT_LINK_USD || env?.PAYMENT_LINK || "").trim();
  if (link) {
    const url = new URL(link);
    if (!url.searchParams.has("client_reference_id")) url.searchParams.set("client_reference_id", orderId);
    return { mode: "link", url: url.toString(), amount_usd: amount };
  }
  const paypal = String(env?.PAYMENT_LINK_PAYPAL || "").trim();
  if (paypal) return { mode: "link", url: paypal, amount_usd: amount };
  const usdc = String(env?.PAYMENT_USDC_ADDRESS || "").trim();
  if (usdc) return { mode: "usdc", address: usdc, amount_usd: amount };
  return {
    mode: "invoice",
    payment_method: "paypal_invoice",
    message: PAYPAL_INVOICE_NOTE,
  };
}

async function nextOrderId(env) {
  if (env?.AB_KV) {
    const current = Number((await env.AB_KV.get("order:seq")) || 0) + 1;
    await env.AB_KV.put("order:seq", String(current));
    return `ABO-${String(current).padStart(6, "0")}`;
  }
  memory.seq += 1;
  return `ABO-${String(memory.seq).padStart(6, "0")}`;
}

async function saveOrder(env, record) {
  const key = `order:${record.created_at}:${record.order_id}`;
  const summary = {
    order_id: record.order_id,
    created_at: record.created_at,
    email: record.email,
    sku: record.sku,
    amount_usd: record.amount_usd,
    status: record.status,
  };
  if (env?.AB_KV) {
    await env.AB_KV.put(key, JSON.stringify(record));
    const stored = (await env.AB_KV.get("order:index", "json")) || { items: [] };
    const items = [summary, ...(stored.items || []).filter((item) => item.order_id !== record.order_id)].slice(0, INDEX_MAX);
    await env.AB_KV.put("order:index", JSON.stringify({ updated_at: record.created_at, items }));
    return key;
  }
  memory.records.set(key, record);
  memory.index = [summary, ...memory.index.filter((item) => item.order_id !== record.order_id)].slice(0, INDEX_MAX);
  return key;
}

export function resetOrderMemory() {
  memory.records.clear();
  memory.index = [];
  memory.seq = 0;
  rateLimit.reset();
}

export function getOrderMemory() {
  return memory;
}

export async function handleOrdersApi(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  if (path !== "/api/orders") return null;

  if (request.method === "GET" || request.method === "HEAD") {
    return json({ error: "method_not_allowed" }, 405);
  }
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  if (kvMissingInProduction(request, env)) return json({ error: "kv_unbound" }, 503);
  if (!originAllowed(request)) return json({ error: "origin" }, 403);

  const contentType = request.headers.get("content-type") || "";
  if (contentType && contentType.split(";")[0].trim() !== "application/json") {
    return json({ error: "content_type" }, 415);
  }

  const limit = rateLimit(request);
  const rateHeaders = { "x-ratelimit-remaining": String(limit.remaining), "x-ratelimit-limit": "8" };
  if (!limit.ok) return json({ error: "rate_limited" }, 429, { headers: rateHeaders });

  const parsed = await readJsonBody(request, MAX_BODY);
  if (parsed.error) return json({ error: parsed.error }, parsed.error === "too_large" ? 413 : 400, { headers: rateHeaders });
  const body = parsed.body || {};

  if (clip(body.website || body.company_url || body.hp || "", 200)) {
    return json({ ok: true, stored: false }, 200, { headers: rateHeaders });
  }

  // No requests for contact details or fallback checkout link for a showcase.
  if (isReferenceRequest(body)) return json({ error: "reference_only" }, 400, { headers: rateHeaders });
  const email = clip(body.email, 254).toLowerCase();
  if (!email) {
    return json(
      { error: "email_required", order_url: "https://alreadybuild.com/shop/tasmota-plug" },
      400,
      { headers: rateHeaders },
    );
  }
  if (!EMAIL_RE.test(email)) return json({ error: "invalid_email" }, 400, { headers: rateHeaders });

  const quote = quoteOrder(body);
  if (!quote.ok) return json({ error: quote.error }, 400, { headers: rateHeaders });
  if (quote.ab_id && !AB_ID_RE.test(quote.ab_id) && body.ab_id) {
    return json({ error: "invalid_ab_id" }, 400, { headers: rateHeaders });
  }

  const ship = body.ship_to && typeof body.ship_to === "object" ? body.ship_to : {};
  const shipTo = {
    line1: clip(ship.line1 || body.address_line1, 200),
    line2: clip(ship.line2 || body.address_line2, 200),
    city: clip(ship.city || body.city, 120),
    region: clip(ship.region || body.region, 120),
    postal_code: clip(ship.postal_code || body.postal_code, 32),
    country: clip(ship.country || body.country, 64),
  };
  if (!shipTo.line1 || !shipTo.city || !shipTo.country) {
    return json({ error: "shipping_required" }, 400, { headers: rateHeaders });
  }
  if (quote.sku === "tasmota-plug" && !PLUG_TYPES.has(quote.plug_type)) {
    return json({ error: "invalid_plug_type" }, 400, { headers: rateHeaders });
  }
  const shopSku = (commerce.shop || []).some((item) => item.sku === quote.sku && item.sku !== "tasmota-plug");
  if (shopSku && !PLUG_TYPES.has(quote.ship_region)) {
    return json({ error: "invalid_ship_region" }, 400, { headers: rateHeaders });
  }

  const createdAt = new Date().toISOString();
  const orderId = await nextOrderId(env);
  const payment = paymentStep(env, orderId, quote.amount_usd);
  const record = {
    order_id: orderId,
    created_at: createdAt,
    status: payment.mode === "invoice" ? "awaiting_invoice" : "awaiting_payment",
    sku: quote.sku,
    project_id: quote.project_id,
    ab_id: quote.ab_id || clip(body.ab_id, 16) || null,
    email,
    name: clip(body.name, 200),
    plug_type: quote.plug_type,
    ship_region: quote.ship_region || quote.plug_type,
    quantity: quote.quantity,
    unit_usd: quote.unit_usd,
    amount_usd: quote.amount_usd,
    currency: "USD",
    ship_to: shipTo,
    note: clip(body.note, 2000),
    utm_source: clip(body.utm_source, 80),
    fulfillment: quote.fulfillment,
    estimate: Boolean(quote.estimate),
    lead_time: quote.lead_time || clip(body.lead_time, 32) || null,
    project_title: quote.project_title || clip(body.project_title, 200) || null,
    payment,
    ignored_client_price_usd: body.price_usd ?? body.estimated_price_usd ?? null,
  };

  try {
    await saveOrder(env, record);
    return json(
      {
        ok: true,
        order_id: orderId,
        amount_usd: quote.amount_usd,
        currency: "USD",
        payment_method: payment.payment_method || (payment.mode === "invoice" ? "paypal_invoice" : payment.mode),
        payment,
        message: payment.message || (payment.mode === "invoice" ? PAYPAL_INVOICE_NOTE : undefined),
      },
      200,
      { headers: rateHeaders },
    );
  } catch {
    return json({ error: "unavailable" }, 503, { headers: rateHeaders });
  }
}
