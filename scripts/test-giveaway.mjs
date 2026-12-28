#!/usr/bin/env node
import assert from "node:assert/strict";
import {
  computeDraw,
  handleGiveawayApi,
  resetGiveawayMemory,
  ticketsOf,
} from "../functions/_lib/giveaway-api.js";
import worker from "../public/_worker.js";

const origin = "https://alreadybuild.com";

function kvEnv() {
  const store = new Map();
  return {
    store,
    env: {
      GIVEAWAY_SEED: "test-seed-r1",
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
    },
  };
}

function enter(body, env = {}, ip = "203.0.113.10") {
  return handleGiveawayApi(
    new Request(`${origin}/api/giveaway/enter`, {
      method: "POST",
      headers: { "content-type": "application/json", origin, "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
    env,
  );
}

resetGiveawayMemory();
const missingKv = await handleGiveawayApi(new Request(`${origin}/api/giveaway`), {});
assert.equal(missingKv.status, 503);
const missingEnter = await enter({ email: "a@example.com", entry_code: "AB-SKILL-R1" }, {});
assert.equal(missingEnter.status, 503);

const { env } = kvEnv();
resetGiveawayMemory();
const status = await handleGiveawayApi(new Request(`${origin}/api/giveaway`), env);
const statusBody = await status.json();
assert.equal(status.status, 200);
assert.equal(statusBody.round, "R1");
assert.equal(statusBody.entry_code, "AB-SKILL-R1");
assert.equal(statusBody.entry_url, "https://alreadybuild.com/giveaway");
assert.match(statusBody.commitment, /^[0-9a-f]{64}$/);
assert.equal(statusBody.odds, "The more you contribute to AlreadyBuild, the higher your odds of winning.");
assert.deepEqual(statusBody.tickets, { base: 1, follow: 1, contribution: 3, max: 8 });
assert.equal(ticketsOf({}), 1);
assert.equal(ticketsOf({ youtube: true }), 2);
assert.equal(ticketsOf({ youtube: true, facebook: true, tiktok: true, x: true }), 5);
assert.equal(ticketsOf({}, "https://alreadybuild.com/gaps"), 4);
assert.equal(ticketsOf({ youtube: true, facebook: true, tiktok: true, x: true }, "https://example.com/share"), 8);
assert.equal(ticketsOf({}, "short"), 1);

const bad = await enter({ email: "a@example.com", entry_code: "WRONG" }, env);
assert.equal(bad.status, 400);
assert.equal((await bad.json()).error, "invalid_entry_code");

const first = await enter(
  { email: "One@Example.com", entry_code: "AB-SKILL-R1", follow: { youtube: true, facebook: false, tiktok: false, x: false } },
  env,
);
const firstBody = await first.json();
assert.equal(firstBody.ok, true);
assert.equal(firstBody.entry_no, 1);
assert.equal(firstBody.tickets, 2);

const again = await enter(
  { email: "one@example.com", entry_code: "AB-SKILL-R1", follow: { youtube: true, facebook: true, tiktok: true, x: true } },
  env,
);
const againBody = await again.json();
assert.equal(againBody.entry_no, 1);
assert.equal(againBody.tickets, 5);

const second = await enter({ email: "two@example.com", entry_code: "AB-SKILL-R1" }, env);
assert.equal((await second.json()).entry_no, 2);

const badContribution = await enter(
  { email: "three@example.com", entry_code: "AB-SKILL-R1", contribution: "nope" },
  env,
  "203.0.113.11",
);
assert.equal(badContribution.status, 400);
assert.equal((await badContribution.json()).error, "invalid_contribution");

const contributed = await enter(
  {
    email: "three@example.com",
    entry_code: "AB-SKILL-R1",
    follow: { youtube: true, facebook: true, tiktok: true, x: true },
    contribution: "https://alreadybuild.com/gaps",
  },
  env,
  "203.0.113.11",
);
const contributedBody = await contributed.json();
assert.equal(contributedBody.entry_no, 3);
assert.equal(contributedBody.tickets, 8);

const honeypot = await enter({ email: "bot@example.com", entry_code: "AB-SKILL-R1", website: "https://spam.example" }, env);
assert.equal((await honeypot.json()).stored, false);

const openDraw = await handleGiveawayApi(new Request(`${origin}/api/giveaway/draw`), env);
const openDrawBody = await openDraw.json();
assert.equal(openDrawBody.status, "open");
assert.equal(openDrawBody.seed, undefined);

const drawA = await computeDraw("test-seed-r1", [
  { entry_no: 1, tickets: 5, email: "one@example.com" },
  { entry_no: 2, tickets: 1, email: "two@example.com" },
]);
const drawB = await computeDraw("test-seed-r1", [
  { entry_no: 1, tickets: 5, email: "one@example.com" },
  { entry_no: 2, tickets: 1, email: "two@example.com" },
]);
assert.deepEqual(drawA.winners, drawB.winners);
assert.equal(drawA.winners.length, 2);
assert.match(drawA.entries_sha256, /^[0-9a-f]{64}$/);

const viaWorker = await worker.fetch(new Request(`${origin}/api/giveaway`), env);
assert.equal(viaWorker.status, 200);
assert.equal((await viaWorker.json()).entry_code, "AB-SKILL-R1");

console.log("Giveaway tests passed: weighted tickets, contribution cap, code check, dedupe, sequential ids, honeypot, reproducible draw, worker route.");
