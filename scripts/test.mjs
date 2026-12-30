#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gateBuild } from "./build-review.mjs";
import { enrichProject, reproducibilityStatus } from "./enrich-lib.mjs";
import { createMemorySeed, handleGapApi } from "../functions/_lib/gap-api.js";
import { hashStamp, merkleRoot } from "../functions/_lib/stamp.js";
import { readJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function assert(condition, message) {
  if (!condition) errors.push(message);
}

const data = await readJson(join(ROOT, "data", "projects.json"));
const translations = await readJson(join(ROOT, "data", "translations.json"));
const seed = await readJson(join(ROOT, "data", "gaps-seed.json"));
const projects = data.projects || [];

assert(projects.length >= 60, "expected seeded projects");
assert(projects.length >= 487, `expected 487+ catalog projects, got ${projects.length}`);
assert(data.count === projects.length, "data/projects.json count must match catalog length");
const readyMade = projects.filter((project) => project.source === "ready-made-cn");
assert(readyMade.length === 34, `expected 34 ready-made Chinese boards, got ${readyMade.length}`);
assert(
  readyMade.every((project, index) => project.ab_id === `AB-#${String(384 + index).padStart(5, "0")}`),
  "ready-made boards must keep AB-#00384 through AB-#00417",
);
assert(
  readyMade.every(
    (project) =>
      project.domain === "Hardware" &&
      project.ready_made &&
      typeof project.ready_made.procurement_cny === "number" &&
      project.ready_made.channel &&
      project.ready_made.source_url,
  ),
  "ready-made boards must keep Hardware domain and ready_made procurement fields",
);
assert(
  ["ready-stm32f103c8t6-blue-pill", "ready-esp32-devkit-v1", "ready-raspberry-pi-pico", "ready-luckfox-pico-rv1103", "ready-air780e-4g-dev-board"].every(
    (id) => readyMade.some((project) => project.id === id),
  ),
  "ready-made import is missing expected board IDs",
);
assert(projects.every((project) => /^AB-#\d{5}$/.test(project.ab_id || "")), "every project needs a permanent ab_id");
assert(new Set(projects.map((project) => project.ab_id)).size === projects.length, "project ab_id values must be unique");
assert(
  projects.every((project) => project.reproducibility_status),
  "every project needs reproducibility_status",
);
assert(
  ["verified_build", "schematics_only", "active", "archived"].every((status) =>
    projects.some((project) => project.reproducibility_status === status),
  ),
  "seed data should cover all reproducibility statuses",
);

const oshw = projects.filter((project) => project.source === "oshwhub");
assert(oshw.length >= 20, `expected 20 OSHWHub entries, got ${oshw.length}`);
for (const project of oshw) {
  assert(translations[project.id], `missing translation for ${project.id}`);
  assert(!/[\u4e00-\u9fff]/.test(project.name), `${project.id} English name still Chinese`);
  assert(!/[\u4e00-\u9fff]/.test(project.tagline), `${project.id} English tagline still Chinese`);
  assert(project.name_zh && /[\u4e00-\u9fff]/.test(project.name_zh), `${project.id} missing Chinese original`);
  assert(project.source_language === "bilingual", `${project.id} should be bilingual`);
}

assert(
  reproducibilityStatus({ source: "official", updated_at: "2026-12-01", deliverables: ["docs"] }) === "verified_build",
  "official products should be verified_build",
);
assert(
  reproducibilityStatus({
    source: "github",
    updated_at: "2020-01-01",
    deliverables: ["code"],
  }) === "archived",
  "stale projects should be archived",
);
assert(
  reproducibilityStatus({
    source: "oshwhub",
    updated_at: "2026-05-30",
    deliverables: ["docs", "pcb_bom"],
  }) === "schematics_only",
  "pcb-only entries should be schematics_only",
);

for (const domain of ["Hardware", "Hybrid"]) {
  const candidate = { id: "test", domain, source: "github", updated_at: "2026-12-25",
    deliverables: ["code", "firmware", "cad_3d", "pcb_bom", "buyable_kit"],
    reproducibility_status: "verified_build", build_review: { report: "https://example.org" } };
  const gated = gateBuild(candidate);
  assert(!gated.build_review && gated.reproducibility_status === "active", domain + " must have approved proof");
  for (const source of ["github", "official", "tindie"]) {
    assert(reproducibilityStatus({ ...candidate, source }, Date.parse("2026-12-26")) === "active",
      domain + " cannot be proved by source or files");
  }
}
const enriched = enrichProject(
  {
    id: "oshwhub-ed6510c40a904eb7989568cd8f45866c",
    name: "4轴CNC/3D打印主板，支持蓝牙和Wifi，支持脱机",
    tagline: "4轴CNC主板",
    tagline_zh: "4轴CNC主板",
    source: "oshwhub",
    deliverables: ["docs", "pcb_bom"],
    updated_at: "2026-05-30",
  },
  translations,
);
assert(enriched.name.startsWith("4-Axis"), "enrich should apply English OSHWHub title");

createMemorySeed(seed);
const getGaps = await handleGapApi(new Request("http://ab.local/api/gaps"), {}, seed);
const gapsBody = await getGaps.json();
assert(getGaps.status === 200, "GET /api/gaps should succeed");
assert(getGaps.headers.get("x-ratelimit-limit") === "20", "gap API should send rate-limit headers");
assert(gapsBody.disclaimer.includes("未收录不代表不存在"), "gap board needs trust disclaimer");
assert(gapsBody.wishes.some((wish) => wish.seed), "seed wishes should be marked");

const pii = await handleGapApi(
  new Request("http://ab.local/api/search-log", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: "me@example.com", hit_count: 0 }),
  }),
  {},
  seed,
);
const piiBody = await pii.json();
assert(piiBody.stored === false, "PII queries must not be stored");

const logged = await handleGapApi(
  new Request("http://ab.local/api/search-log", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
    body: JSON.stringify({ query: "offline translator glasses", hit_count: 0 }),
  }),
  {},
  seed,
);
assert((await logged.json()).stored === true, "anonymous search log should store");

const wish = await handleGapApi(
  new Request("http://ab.local/api/wishes", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idea: "Open modular e-ink badge" }),
  }),
  {},
  seed,
);
const wishBody = await wish.json();
assert(wishBody.wish?.id, "wish submit should return an id");
assert(wishBody.wish?.stamp_id === "AB-#00007" || /^AB-#\d{5}$/.test(wishBody.wish?.stamp_id || ""), "wish should receive a sequential stamp id");
assert(/^[0-9a-f]{64}$/.test(wishBody.wish?.sha256 || ""), "wish stamp should include sha256");
assert(wishBody.wish?.external_claim_status === "none", "v2 claim field should stay reserved");
const expectedHash = await hashStamp(
  wishBody.wish.stamp_id,
  wishBody.wish.idea,
  wishBody.wish.description,
  wishBody.wish.stamp_timestamp,
);
assert(expectedHash === wishBody.wish.sha256, "stamp hash must be deterministic");

const stampGet = await handleGapApi(
  new Request(`http://ab.local/api/stamps/${encodeURIComponent(wishBody.wish.stamp_id)}`),
  {},
  seed,
);
const stampBody = await stampGet.json();
assert(stampGet.status === 200, "stamp verification endpoint should succeed");
assert(stampBody.sha256 === wishBody.wish.sha256, "stamp verification should return the same hash");
assert(stampBody.anchor_label === "Pending Daily Anchor", "new stamps start pending daily anchor");

const merkle = await merkleRoot(["aa".repeat(32), "bb".repeat(32), "cc".repeat(32)]);
assert(/^[0-9a-f]{64}$/.test(merkle.root), "merkle root should be sha256 hex");

const vote = await handleGapApi(
  new Request(`http://ab.local/api/wishes/${wishBody.wish.id}/upvote`, { method: "POST" }),
  {},
  seed,
);
assert((await vote.json()).wish.votes === 2, "upvote should increment");

const claim = await handleGapApi(
  new Request(`http://ab.local/api/wishes/${wishBody.wish.id}/claim`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: "https://example.com/build" }),
  }),
  {},
  seed,
);
assert((await claim.json()).wish.claims.length === 1, "claim should store a URL");

let limited = false;
for (let i = 0; i < 25; i += 1) {
  const response = await handleGapApi(
    new Request("http://ab.local/api/wishes", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.7" },
      body: JSON.stringify({ idea: `rate limit probe ${i}` }),
    }),
    {},
    seed,
  );
  if (response.status === 429) limited = true;
}
assert(limited, "wish API should rate-limit");

const index = await readJson(join(ROOT, "public", "index.json"));
assert(index.count >= 487, `index.json count should be 487+, got ${index.count}`);
assert(index.projects.length >= 487, `index.json should list 487+ projects, got ${index.projects.length}`);
assert(index.projects.every((project) => project.reproducibility_status), "index.json missing reproducibility_status");
assert(index.projects.every((project) => /^AB-#\d{5}$/.test(project.ab_id || "")), "index.json missing ab_id");
assert(new Set(index.projects.map((project) => project.ab_id)).size === index.projects.length, "ab_id values must be unique");
assert(index.endpoints?.gaps === "/gaps", "index.json missing gaps endpoint");
assert(index.projects.every((project) => Array.isArray(project.chips)), "index.json missing chips");
assert(index.taxonomy?.chips?.some((family) => family.id === "stm32" && family.count > 0), "index.json missing STM32 chip counts");
assert(index.projects.every((project) => project.use_case && project.use_case_label), "index.json missing use-case categories");
assert(
  index.taxonomy?.use_cases?.every((family) => family.count > 0) &&
    index.taxonomy.use_cases.some((family) => family.id === "music-audio" && family.count > 0) &&
    index.taxonomy.use_cases.some((family) => family.id === "comms-rf" && family.count > 0),
  "index.json missing live use-case counts",
);
assert(
  index.taxonomy.use_cases.reduce((sum, family) => sum + family.count, 0) === index.projects.length,
  "use-case counts must cover every indexed project",
);
assert(
  index.projects.some((project) => (project.chips || []).includes("stm32") && project.name.toLowerCase().includes("stm32")),
  "STM32 catalog entries should keep real STM32 metadata",
);
const gapsRedirects = await readFile(join(ROOT, "public", "_redirects"), "utf8");
assert(!gapsRedirects.includes("/index.html"), "Gap Board rewrites must not target /index.html");
assert(/\/gaps\s+\/\s+200/.test(gapsRedirects) && /\/gaps\/\s+\/\s+200/.test(gapsRedirects), "Gap Board routes should rewrite to /");

const skill = await readFile(join(ROOT, "public", "SKILL.md"), "utf8");
assert(skill.includes("check_idea") && skill.includes("get_gap_board"), "SKILL.md missing tools");

const mcp = await readFile(join(ROOT, "mcp", "src", "index.ts"), "utf8");
assert(mcp.includes("check_idea") && mcp.includes("get_gap_board"), "MCP source missing tools");
assert(mcp.includes("stamp_id") && mcp.includes("sha256"), "MCP gap board should expose stamp fields");
assert(mcp.includes("ab_id"), "MCP results should expose ab_id");
assert(mcp.includes("chips") && mcp.includes("mcu"), "MCP results should expose chip metadata");
assert(mcp.includes("use_case") && mcp.includes("use_cases"), "MCP results should expose use-case categories");

const app = await readFile(join(ROOT, "src", "App.tsx"), "utf8");
const fulfillment = await readFile(join(ROOT, "src", "fulfillment.ts"), "utf8");
assert(app.includes('t("heroTitle")'), "homepage must keep the hero headline");
assert(app.includes('t("heroSub")'), "homepage must keep the hero sub-line");
assert(app.includes("BIND_PROMPT"), "homepage must keep the BIND copy box");
assert(app.includes('className="search"'), "homepage must keep the search bar under the BIND box");
assert(app.includes("price-pill"), "every catalog card must show a price pill");
assert(app.includes("openStorefrontProject"), "in-stock cards must route to shop checkout");
assert(app.includes("orderCustomBuild"), "custom-build cards must offer Order Custom Build");
assert(app.includes("/shop/custom/"), "custom-build orders must deep-link into /shop/custom");
assert(!app.includes("hero-card"), "homepage must not render the removed hero promo cards");
assert(!app.includes("hero-actions"), "homepage must not render the removed hero promo card row");
assert(!app.includes('t("heroGiveawayTitle")'), "homepage must not render the giveaway promo card");
assert(!app.includes('t("heroBuyTitle")'), "homepage must not render the Tasmota buy promo card");
assert(app.includes("pinInStockLead"), "default Model Library order must pin in-stock shop projects first");
const leadIds = ["AB-#00052", "AB-#00488", "AB-#00489", "AB-#00490", "AB-#00491", "AB-#00492", "AB-#00493", "AB-#00494", "AB-#00495", "AB-#00496"];
const leadBlock = fulfillment.match(/IN_STOCK_LEAD_AB_IDS = \[([\s\S]*?)\] as const/);
assert(leadBlock, "fulfillment.ts must declare the in-stock lead order");
assert(
  JSON.stringify([...leadBlock[1].matchAll(/AB-#\d{5}/g)].map((match) => match[0])) === JSON.stringify(leadIds),
  "in-stock lead IDs must be AB-#00052 and AB-#00488 through AB-#00496",
);
for (const id of leadIds) {
  const project = projects.find((row) => row.ab_id === id);
  assert(project, `catalog missing in-stock lead ${id}`);
  assert(project.ab_shop_sku, `${id} must remain a direct-buy shop project`);
}
assert(projects.length === 498, `expected 498 catalog projects, got ${projects.length}`);
assert(projects.some((project) => project.id === "github-ren0x1-deskbuddy"), "catalog missing DeskBuddy");
assert(projects.some((project) => project.id === "github-keralots-animatedpixelclock" && project.showcase), "AnimatedPixelClock must be a showcase listing");
const panda = await readFile(join(ROOT, "src", "TalkingPanda.tsx"), "utf8");
assert(app.includes("TalkingPanda"), "project detail modal must mount the official talking panda");
assert(app.includes("openProjectDetail"), "project cards must open the detail modal");
assert(panda.includes("/panda-expressions/deadpan_closed.png"), "talking panda must use official PNG sprites");
assert(panda.includes("speechSynthesis"), "talking panda must use the Web Speech API");
assert(panda.includes("ab_panda_muted"), "panda mute state must persist in localStorage");
assert(!panda.includes("<svg") && !app.includes("panda-svg"), "talking panda must not draw a custom SVG panda");
const robotsTxt = await readFile(join(ROOT, "public", "robots.txt"), "utf8");
assert(robotsTxt.includes("GPTBot") && robotsTxt.includes("ClaudeBot") && robotsTxt.includes("/sitemap.xml"), "robots.txt must allow AI crawlers and point to the sitemap");
assert(
  projects.every((project) => project.price_display && /\$/.test(project.price_display) && project.ship_time),
  "every catalog project must expose price_display and ship_time",
);
assert(
  projects.filter((project) => project.domain === "Software").every((project) => project.price_display === "$0 · Instant"),
  "pure software cards must show $0 · Instant",
);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Tests passed: ${projects.length} entries, ${oshw.length} bilingual OSHWHub records, gap API + schema checks`);
