#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  handleInquiryApi,
  inquiryKey,
  resetInquiryMemory,
  validateInquiry,
} from "../functions/_lib/inquiry-api.js";
import { isNonCommercialLicense, licenseNoticeKind } from "../functions/_lib/inquiry-license.js";
import worker from "../public/_worker.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://alreadybuild.com";

function kvEnv() {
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
    },
  };
}

function post(body, env = {}, headers = {}) {
  return handleInquiryApi(
    new Request(`${origin}/api/inquiry`, {
      method: "POST",
      headers: { "content-type": "application/json", origin, ...headers },
      body: JSON.stringify(body),
    }),
    env,
  );
}

// Positive-path storage fixture, independent of actual catalog entries.
const valid = {
  project_id: "fixture-lab-board",
  ab_id: "AB-#99999",
  project_name: "Fixture only",
  domain: "Hardware",
  license: "See original source",
  commercial_ok: false,
  request_type: "preorder_kit",
  email: "Buyer@Example.invalid",
  quantity: 2,
  notes: "Need 12V and a black case",
};

resetInquiryMemory();

assert.equal(isNonCommercialLicense("CC BY-NC-SA 3.0"), true);
assert.equal(isNonCommercialLicense("Creative Commons — Attribution  — Noncommercial"), true);
assert.equal(isNonCommercialLicense("PolyForm Noncommercial 1.0.0"), true);
assert.equal(isNonCommercialLicense("MIT"), false);
assert.equal(licenseNoticeKind({ license: "CC BY-NC-SA 3.0", commercial_ok: false }), "nc");
assert.equal(licenseNoticeKind({ license: "MIT", commercial_ok: true }), null);
assert.equal(licenseNoticeKind({ license: "See original source", commercial_ok: false }), "check");

const referenceOnly = validateInquiry({
  ...valid, project_id: "github-griffotron-fliptrack", ab_id: "AB-#00243", project_name: "FlipTrack",
});
assert.deepEqual(referenceOnly, { ok: false, error: "reference_only" });

const rejectedEmail = validateInquiry({ ...valid, email: "not-an-email" });
assert.equal(rejectedEmail.ok, false);
assert.equal(rejectedEmail.error, "invalid_email");
const rejectedQty = validateInquiry({ ...valid, quantity: 0 });
assert.equal(rejectedQty.error, "invalid_quantity");
assert.equal(validateInquiry({ ...valid, quantity: 1.5 }).error, "invalid_quantity");

const badEmail = await post({ ...valid, email: "nope" });
assert.equal(badEmail.status, 400);
assert.equal((await badEmail.json()).error, "invalid_email");

const badQty = await post({ ...valid, quantity: -3 });
assert.equal(badQty.status, 400);
assert.equal((await badQty.json()).error, "invalid_quantity");

const missingKv = await post(valid, {});
const missingBody = await missingKv.json();
assert.equal(missingKv.status, 200);
assert.equal(missingBody.ok, true);
assert.equal(missingBody.storage, "memory");
assert.match(missingBody.key, /^inquiry:\d{4}-\d{2}-\d{2}:/);

const { store, env } = kvEnv();
resetInquiryMemory();
const saved = await post(valid, env);
const savedBody = await saved.json();
assert.equal(saved.status, 200);
assert.equal(savedBody.ok, true);
assert.equal(savedBody.storage, "kv");
assert.equal(savedBody.quote, "pending");
const record = JSON.parse(store.get(savedBody.key));
assert.equal(record.email, "buyer@example.invalid");
assert.equal(record.quantity, 2);
assert.equal(record.request_type, "preorder_kit");
assert.equal(record.ab_id, "AB-#99999");
assert.equal(inquiryKey(record.created_at.slice(0, 10), record.id), savedBody.key);
const index = JSON.parse(store.get("inquiry:index"));
assert.equal(index.items[0].id, savedBody.id);
assert.equal(index.items[0].email, "buyer@example.invalid");
const meta = JSON.parse(store.get("inquiry:meta"));
assert.equal(meta.last_id, savedBody.id);
assert.equal(meta.count, 1);

const honeypot = await post({ ...valid, website: "https://spam.example" }, env);
assert.equal((await honeypot.json()).stored, false);
assert.equal(store.size, 3);

const status = await handleInquiryApi(new Request(`${origin}/api/inquiry`), {});
assert.deepEqual(await status.json(), { open: true, storage: "memory", endpoint: "/api/inquiry" });

const viaWorker = await worker.fetch(
  new Request(`${origin}/api/inquiry`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ ...valid, email: "worker@example.invalid", quantity: 1 }),
  }),
  env,
);
assert.equal(viaWorker.status, 200);
assert.equal((await viaWorker.json()).storage, "kv");

const ui = JSON.parse(await readFile(join(ROOT, "src", "i18n", "ui.json"), "utf8"));
for (const lang of ["en", "zh", "fr", "ru", "ja", "es", "de", "ko", "pt"]) {
  assert.ok(ui[lang].preorderCta, `${lang} missing preorderCta`);
  assert.ok(ui[lang].inquiryLicenseNc, `${lang} missing inquiryLicenseNc`);
  assert.ok(ui[lang].heroCommerce, `${lang} missing heroCommerce`);
}
assert.equal(ui.en.preorderCta, "Pre-order / Customize");
assert.equal(ui.zh.preorderCta, "预购 / 定制");
assert.match(ui.en.inquiryLicenseNc, /non-commercial/);
assert.match(ui.zh.inquiryLicenseNc, /非商用/);

const form = await readFile(join(ROOT, "src", "InquiryForm.tsx"), "utf8");
assert.match(form, /inquiryLicenseNc/);
assert.match(form, /licenseNoticeKind/);
assert.match(form, /preorder_kit/);

const app = await readFile(join(ROOT, "src", "App.tsx"), "utf8");
assert.match(app, /isHardwareProject/);
assert.match(app, /preorderCta/);
assert.doesNotMatch(app, /Vietnam|vietnam|越南/);

const widget = await readFile(join(ROOT, "public", "inquiry-widget.js"), "utf8");
assert.match(widget, /licenseNc/);
assert.doesNotMatch(widget, /Vietnam|vietnam|越南/);

console.log("Inquiry tests passed: validation, KV + memory fallback, license notices, worker route.");
