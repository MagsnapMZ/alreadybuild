#!/usr/bin/env node
import assert from "node:assert/strict";
import { handleOrdersApi, quoteOrder, resetOrderMemory } from "../functions/_lib/orders-api.js";
import worker from "../public/_worker.js";

const origin = "https://alreadybuild.com";

function kvEnv(extra = {}) {
  const store = new Map();
  return {
    store,
    env: {
      AB_KV: {
        get: async (key, type) => {
          const value = store.get(key);
          if (value == null) return null;
          return type === "json" ? JSON.parse(value) : value;
        },
        put: async (key, value) => {
          store.set(key, value);
        },
      },
      ...extra,
    },
  };
}

function post(body, env = {}, headers = {}) {
  return handleOrdersApi(
    new Request(`${origin}/api/orders`, {
      method: "POST",
      headers: { "content-type": "application/json", origin, ...headers },
      body: JSON.stringify(body),
    }),
    env,
  );
}

const valid = {
  sku: "tasmota-plug",
  project_id: "github-arendst-tasmota",
  ab_id: "AB-#00052",
  email: "Buyer@Example.com",
  name: "Buyer Name",
  plug_type: "US",
  quantity: 1,
  ship_to: {
    line1: "1 Market St",
    city: "San Francisco",
    region: "CA",
    postal_code: "94105",
    country: "US",
  },
  price_usd: 1,
};

resetOrderMemory();

assert.equal(quoteOrder(valid).amount_usd, 19.99);
assert.equal(quoteOrder({ ...valid, plug_type: "UK" }).amount_usd, 16.99);
assert.equal(quoteOrder({ ...valid, plug_type: "EU", quantity: 2 }).amount_usd, 37.98);
assert.equal(quoteOrder({ ...valid, quantity: 9 }).ok, false);

const get = await handleOrdersApi(new Request(`${origin}/api/orders`), {});
assert.equal(get.status, 405);

const missingEmail = await post({ project_id: "github-arendst-tasmota", qty: 1, price_usd: 183, fulfillment: "jlc_build" }, kvEnv().env);
assert.equal(missingEmail.status, 400);
assert.equal((await missingEmail.json()).error, "email_required");

const missingKv = await post(valid, {});
assert.equal(missingKv.status, 503);

const { store, env } = kvEnv();
resetOrderMemory();
const saved = await post(valid, env);
const savedBody = await saved.json();
assert.equal(saved.status, 200);
assert.equal(savedBody.ok, true);
assert.equal(savedBody.amount_usd, 19.99);
assert.equal(savedBody.payment.mode, "invoice");
assert.match(savedBody.order_id, /^ABO-\d{6}$/);
const record = JSON.parse([...store.entries()].find(([key]) => key.startsWith("order:2"))[1]);
assert.equal(record.email, "buyer@example.com");
assert.equal(record.amount_usd, 19.99);
assert.equal(record.plug_type, "US");
assert.equal(record.ship_to.city, "San Francisco");
assert.equal(record.ignored_client_price_usd, 1);
assert.equal(JSON.parse(store.get("order:index")).items[0].order_id, savedBody.order_id);

const honeypot = await post({ ...valid, website: "https://spam.example" }, env);
assert.equal((await honeypot.json()).stored, false);

const paid = kvEnv({ PAYMENT_LINK_USD: "https://buy.stripe.com/test_link" });
const linked = await post({ ...valid, email: "pay@example.com" }, paid.env);
const linkedBody = await linked.json();
assert.equal(linkedBody.payment.mode, "link");
assert.match(linkedBody.payment.url, /client_reference_id=ABO-/);

const viaWorker = await worker.fetch(
  new Request(`${origin}/api/orders`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ ...valid, email: "worker@example.com" }),
  }),
  env,
);
assert.equal(viaWorker.status, 200);

const inquiry = await worker.fetch(new Request(`${origin}/api/inquiry`), env);
assert.equal(inquiry.status, 200);
assert.equal((await inquiry.json()).open, true);

const gaps = await worker.fetch(new Request(`${origin}/api/gaps`), env);
assert.equal(gaps.status, 200);
assert.ok((await gaps.json()).disclaimer);

console.log("Order tests passed: server pricing, KV persistence, honeypot, payment link, worker routes.");
