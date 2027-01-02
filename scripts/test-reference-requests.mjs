// Run after npm run build. In-process fixtures only, no HTTP client, no real store.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { onRequest as ordersPage } from "../functions/api/orders.js";
import { onRequest as inquiryPage } from "../functions/api/inquiry.js";
import { onRequest as fallbackPage } from "../functions/api/[[path]].js";

const source = JSON.parse(readFileSync("public/projects.json", "utf8")).projects;
const projects = JSON.parse(readFileSync("dist/projects.json", "utf8")).projects;
const showcases = projects.filter(p => p.showcase);
assert.ok(showcases.length && showcases.some(p => p.id === "github-griffotron-fliptrack"));
assert.equal(source.length, projects.length);
const saved = [];
const env = { AB_KV: { get: async () => null, put: async key => saved.push(key) } };
const origin = "https://example.invalid";
function fixture(p, type = "preorder_kit") {
  return { project_id: p.id, ab_id: p.ab_id, project_name: p.name,
    request_type: type, quantity: 1, email: "fixture@example.invalid" };
}

async function checkRoute(handle, path, body) {
  const request = new Request(origin + path, {
    method: "POST", headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });
  const response = await handle({ request, env });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "reference_only" });
  assert.equal(saved.length, 0);
}

for (const root of ["public", "dist"]) {
  const { default: worker } = await import("../" + root + "/_worker.js");
  const orders = await import("../" + root + "/_lib/orders-api.js");
  const inquiry = await import("../" + root + "/_lib/inquiry-api.js");
  const { isReferenceRequest } = await import("../" + root + "/_lib/reference-request.js");
  const workerRoute = ({ request, env }) => worker.fetch(request, env);
  for (const p of projects) assert.equal(isReferenceRequest(fixture(p)), Boolean(p.showcase));
  for (const p of showcases) {
    const f = fixture(p);
    assert.deepEqual(orders.quoteOrder(f), { ok:false, error:"reference_only" });
    for (const type of inquiry.REQUEST_TYPES)
      assert.deepEqual(inquiry.validateInquiry(fixture(p,type)), { ok:false, error:"reference_only" });
    assert.ok(isReferenceRequest({ project_id:p.id }));
    assert.ok(isReferenceRequest({ ab_id:p.ab_id }));
    assert.ok(isReferenceRequest({ sku:p.id }));
    assert.ok(isReferenceRequest({ project_id:"fixture-other", ab_id:p.ab_id }));
  }
  // Exercise both service paths and their wrappers without creating a buyer or a quote.
  for (const id of ["github-griffotron-fliptrack","github-ren0x1-deskbuddy","ready-rp2040-zero"]) {
    const row = showcases.find(p => p.id === id);
    assert.ok(row);
    const item = fixture(row);
    for (const path of ["/api/orders","/api/inquiry"]) await checkRoute(workerRoute,path,item);
  }
  const ft = showcases.find(p => p.id === "github-griffotron-fliptrack");
  await checkRoute(workerRoute, "/api/orders", {project_id:ft.id});
  if (root === "public") {
    for (const [path, page] of [["/api/orders", ordersPage], ["/api/inquiry", inquiryPage]]) {
      await checkRoute(page, path, fixture(ft));
      await checkRoute(fallbackPage, path, fixture(ft));
    }
  }
  assert.equal(orders.getOrderMemory().records.size, 0);
  assert.equal(inquiry.getInquiryMemory().records.size, 0);
  assert.equal(saved.length, 0);
}
console.log("Reference order and inquiry checks passed for", showcases.length, "projects across source and build. Zero writes.");
