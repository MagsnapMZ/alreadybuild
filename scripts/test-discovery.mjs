// Run from the repository root after npm run build. No network or production writes.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { discoveryProject, protectDiscovery } from "./discovery.mjs";
import { isReference } from "../src/reference.mjs";

const read = file => readFileSync(file, "utf8");
const entries = file => JSON.parse(read(file)).projects;
const src = entries("public/index.json");
const full = read("dist/llms-full.txt");
const rawLinks = src.filter(p => p.ready_made).map(p => p.url);
const ids = rows => rows.map(({ab_id, id}) => [ab_id, id]);
const feeds = ["dist/index.json", "dist/projects.json"];
for (const file of feeds) {
  const rows = entries(file);
  assert.deepEqual(ids(rows), ids(src));
  for (const [n, p] of rows.entries()) {
    if (!isReference(p.id)) {
      assert.ok(JSON.stringify(src[n]) === JSON.stringify(p), "Unrelated entry changed");
      continue;
    }
    assert.ok(p.showcase && !p.commercial_ok);
    for (const key of ["commerce", "price_display", "ship_time", "ready_made", "ab_shop_sku"])
      assert.ok(!(key in p), "Unexpected field on a showcase");
    assert.ok(!p.deliverables.includes("buyable_kit"));
    assert.ok(full.includes("- ID: " + p.id + "\n- URL: " + p.url + "\n- Listing: showcase only."));
    if (p.id.startsWith("ready-")) assert.ok(p.reference_scope && p.url.startsWith("https://"));
  }
  const ft = rows.find(p => p.id === "github-griffotron-fliptrack");
  assert.ok(!ft.deliverables.includes("pcb_bom") && !/flight|split-flap/i.test(JSON.stringify(ft)));
  assert.ok(rows.find(p => p.id === "github-ren0x1-deskbuddy").tagline.includes("Windows"));
  assert.ok(rows.find(p => p.id === "github-keralots-animatedpixelclock").showcase);
}
for (const file of [...feeds,"dist/llms-full.txt","dist/i18n/projects/zh.json"]) {
  const data = read(file);
  assert.ok(rawLinks.every(url => !data.includes(url)), "An original URL survived");
}
const fake = {id:"ready-test",source:"ready-made-cn"};
assert.throws(() => discoveryProject(fake), /Unreviewed/);
assert.throws(() => discoveryProject({id:"other",ready_made:{}}), /Unreviewed/);
assert.throws(() => discoveryProject({id:"github-griffotron-fliptrack",tags:[{}]}), /Invalid public list/);
assert.throws(() => discoveryProject({id:"github-griffotron-fliptrack",ab_shop_sku:"changed"}), /status/);
const temp = mkdtempSync(join(tmpdir(), "ab-check-"));
try {
  const row = {id:"ready-rp2040-zero", ab_id:"DEMO", source:"ready-made-cn", name:"Example",
    url:"https://example.invalid/hidden", ready_made:{extra:"denied"}, unknown:"denied"};
  const put = (path, text) => writeFileSync(join(temp,path),text);
  const sample = rows => JSON.stringify({projects:rows});
  mkdirSync(join(temp,"i18n/projects"), {recursive:true});
  put("index.json", sample([row]));
  put("projects.json", sample([row,row]));
  assert.throws(() => protectDiscovery(temp), /IDs/);
  put("projects.json", sample([row]));
  put("llms-full.txt","## Example\n- ID: ready-rp2040-zero\n");
  put("llms.txt","Example");
  put("i18n/projects/zh.json","{}");
  put("alternate.json", JSON.stringify({leak:row.url}));
  assert.throws(() => protectDiscovery(temp), /Unreviewed discovery output/);
  assert.ok(!read(join(temp,"index.json")).includes("denied"));
} finally {
  rmSync(temp,{recursive:true,force:true});
}
await import("./test-reference-requests.mjs");
console.log("Discovery checks passed. IDs, documentation, independent showcases and rejection cases verified.");
