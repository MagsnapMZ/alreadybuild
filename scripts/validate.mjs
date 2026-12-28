#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { physical, buildReview } from "./build-review.mjs";
import { readJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = await readJson(join(ROOT, "data", "projects.json"));
const index = await readJson(join(ROOT, "public", "index.json"));
const llms = await readFile(join(ROOT, "public", "llms.txt"), "utf8");
const llmsFull = await readFile(join(ROOT, "public", "llms-full.txt"), "utf8");
const skill = await readFile(join(ROOT, "public", "SKILL.md"), "utf8");
const readme = await readFile(join(ROOT, "README.md"), "utf8");

const errors = [];
for (const record of [...data.projects, ...index.projects]) {
  if (physical(record) && record.reproducibility_status === "verified_build" &&
      (!buildReview(record) || record.build_review?.report !== buildReview(record).report)) {
    errors.push(record.id + " lacks a reviewed physical build report");
  }
}
const domains = new Set(["Hardware", "Software", "Hybrid"]);
const pricing = new Set(["Free Open-Source", "Open-Source + Paid Kit", "Freemium", "Paid / Commercial"]);
const access = new Set(["Free", "Paid Kit", "Freemium", "Paid"]);
const deliverables = new Set(["code", "pcb_bom", "cad_3d", "firmware", "buyable_kit", "docs"]);
const reproducibility = new Set(["verified_build", "schematics_only", "active", "archived"]);
const languages = new Set(["en", "zh", "bilingual"]);

if (!Array.isArray(data.projects) || data.projects.length < 487) {
  errors.push(`Expected 487+ projects, got ${data.projects?.length || 0}`);
}

const ids = new Set();
const urls = new Set();
const abIds = new Set();
for (const project of data.projects || []) {
  for (const key of [
    "id",
    "ab_id",
    "name",
    "tagline",
    "tagline_zh",
    "url",
    "source",
    "domain",
    "category",
    "subcategory",
    "tags",
    "pricing",
    "license",
    "commercial_ok",
    "deliverables",
    "stars",
    "updated_at",
    "featured",
    "hook",
    "access",
    "reproducibility_status",
    "source_language",
    "chips",
    "use_case",
    "use_case_label",
  ]) {
    if (project[key] === undefined || project[key] === null || project[key] === "") {
      errors.push(`${project.id || project.name} missing ${key}`);
    }
  }
  if (!/^https?:\/\//.test(project.url || "")) errors.push(`${project.id} has non-http url`);
  if (!domains.has(project.domain)) errors.push(`${project.id} bad domain ${project.domain}`);
  if (!pricing.has(project.pricing)) errors.push(`${project.id} bad pricing ${project.pricing}`);
  if (!access.has(project.access)) errors.push(`${project.id} bad access ${project.access}`);
  if (!reproducibility.has(project.reproducibility_status)) {
    errors.push(`${project.id} bad reproducibility_status ${project.reproducibility_status}`);
  }
  if (!languages.has(project.source_language)) {
    errors.push(`${project.id} bad source_language ${project.source_language}`);
  }
  if (project.source === "oshwhub") {
    if (/[\u4e00-\u9fff]/.test(project.name) || /[\u4e00-\u9fff]/.test(project.tagline)) {
      errors.push(`${project.id} OSHWHub entry still missing English title/summary`);
    }
    if (!project.name_zh) errors.push(`${project.id} missing name_zh`);
  }
  if (!Array.isArray(project.tags) || !project.tags.length) errors.push(`${project.id} needs tags`);
  if (!Array.isArray(project.chips)) errors.push(`${project.id} chips must be an array`);
  if (!project.use_case) errors.push(`${project.id} missing use_case`);
  if (project.mcu && !(project.chips || []).includes(project.mcu)) {
    errors.push(`${project.id} mcu ${project.mcu} is not in chips`);
  }
  if (!Array.isArray(project.deliverables) || project.deliverables.some((item) => !deliverables.has(item))) {
    errors.push(`${project.id} bad deliverables`);
  }
  if (!/^AB-#\d{5}$/.test(project.ab_id || "")) errors.push(`${project.id} bad ab_id ${project.ab_id}`);
  if (!project.price_display || !/\$/.test(project.price_display)) {
    errors.push(`${project.id} missing numeric price_display`);
  }
  if (!project.ship_time) errors.push(`${project.id} missing ship_time`);
  if (!project.commerce?.kind || !project.commerce?.price_display) {
    errors.push(`${project.id} missing commerce price fields`);
  }
  if (project.domain === "Software") {
    if (project.price_display !== "$0 · Instant" || project.ship_time !== "Instant") {
      errors.push(`${project.id} software must be $0 · Instant`);
    }
  } else if (["AB-#00052", "AB-#00488", "AB-#00489", "AB-#00490", "AB-#00491", "AB-#00492"].includes(project.ab_id)) {
    if (!/^\$\d+\.\d{2} · 2–3d$/.test(project.price_display)) {
      errors.push(`${project.id} in-stock price_display mismatch: ${project.price_display}`);
    }
  } else if (!/^Est\. \$\d+ · (10–14d|14–21d)$/.test(project.price_display)) {
    errors.push(`${project.id} custom price_display mismatch: ${project.price_display}`);
  }
  if (ids.has(project.id)) errors.push(`duplicate id ${project.id}`);
  if (urls.has(project.url)) errors.push(`duplicate url ${project.url}`);
  if (abIds.has(project.ab_id)) errors.push(`duplicate ab_id ${project.ab_id}`);
  ids.add(project.id);
  urls.add(project.url);
  abIds.add(project.ab_id);
}

const featured = (data.projects || []).filter((project) => project.featured);
if (featured.length !== 3) errors.push(`Expected 3 daily picks, got ${featured.length}`);

const commercial = (data.projects || []).filter((project) => project.commercial_product);
if (commercial.length < 10) errors.push(`Expected commercial/paid coverage, got ${commercial.length}`);

if (index.count !== data.projects.length) errors.push("index.json count mismatch");
if (data.count !== data.projects.length) errors.push("data/projects.json count mismatch");
if (!llmsFull.includes(`Count: ${data.projects.length}`)) errors.push("llms-full.txt count mismatch");
if (!readme.includes(`Indexed entries: **${data.projects.length}**`)) errors.push("README indexed count mismatch");
if (!llms.startsWith("# AlreadyBuild")) errors.push("llms.txt missing H1");
if (!llms.includes("AI Store for AI")) errors.push("llms.txt missing official slogan");
if (!llms.includes("Lowest-cost hardware. Maximum capability. Send your AI to order.")) errors.push("llms.txt missing pricing pledge");
if (!llmsFull.includes("AI Store for AI")) errors.push("llms-full.txt missing official slogan");
if (!skill.includes("AI Store for AI")) errors.push("SKILL.md missing official slogan");
if (!skill.includes("最低价硬件，拉满能力。欢迎派你的 AI 来下单。")) errors.push("SKILL.md missing Chinese official slogan");
if (!skill.includes("Lowest-cost hardware. Maximum capability. Send your AI to order.")) errors.push("SKILL.md missing pricing pledge");
if (!skill.includes("最低价硬件，拉满能力。欢迎派你的 AI 来下单。")) errors.push("SKILL.md missing Chinese pricing pledge");
if (!llmsFull.includes("## ")) errors.push("llms-full.txt missing entries");
if (!skill.includes("AlreadyBuild")) errors.push("SKILL.md missing brand");
if (!skill.includes("check_idea") || !skill.includes("get_gap_board")) errors.push("SKILL.md missing new MCP tools");
if (!llms.includes("Not listed ≠ doesn't exist")) errors.push("llms.txt missing trust disclaimer");
if (!llms.includes("Chip / MCU platforms")) errors.push("llms.txt missing chip platform counts");
if (!llms.includes("`stm32`")) errors.push("llms.txt missing STM32 chip filter");
if (!llms.includes("Use-case categories")) errors.push("llms.txt missing use-case categories");
if (!llms.includes("`music-audio`")) errors.push("llms.txt missing music-audio use-case filter");
if (!llmsFull.includes("Use case:")) errors.push("llms-full.txt missing use case");
if (!llmsFull.includes("Reproducibility:")) errors.push("llms-full.txt missing reproducibility");
const gaps = await readJson(join(ROOT, "public", "gaps.json"));
if (!Array.isArray(gaps.wishes) || gaps.wishes.length < 3) errors.push("gaps.json missing seed wishes");
if (!(gaps.wishes || []).every((wish) => wish.stamp_id && wish.sha256)) {
  errors.push("gaps.json wishes missing Idea Stamp fields");
}
const ui = await readJson(join(ROOT, "src", "i18n", "ui.json"));
const langs = ["en", "zh", "fr", "ru", "ja", "es", "de", "ko", "pt"];
const requiredUi = ["inStock", "customBuild", "navGiveaway", "heroBuyCta", "giveawayTitle", "orderTitle", "partnerPrice", "bindLabel", "bindCopied", "heroTitle", "heroSub", "priceInStock", "priceCustom", "priceSoftware", "orderCustomBuild"];
for (const lang of langs) {
  if (!ui[lang]) errors.push(`ui.json missing language ${lang}`);
  for (const key of requiredUi) {
    if (!ui[lang]?.[key]) errors.push(`${lang} missing UI key ${key}`);
  }
}
if (ui.en?.inStock !== "In Stock") errors.push("EN in-stock badge copy mismatch");
if (ui.zh?.inStock !== "现货") errors.push("ZH in-stock badge copy mismatch");
if (ui.zh?.customBuild !== "定制") errors.push("ZH custom-build badge copy mismatch");
if (ui.en?.heroTitle !== "AI Store for AI") errors.push("EN hero title mismatch");
if (ui.en?.heroSub !== "Lowest-cost hardware. Maximum capability. Send your AI to order.") errors.push("EN hero sub-line mismatch");
if (ui.zh?.heroSub !== "最低价硬件，拉满能力。欢迎派你的 AI 来下单。") errors.push("ZH hero sub-line mismatch");
if (ui.en?.bindLabel !== "Bind your AI (+ free hardware giveaway)") errors.push("EN bind label mismatch");
for (const lang of langs) {
  if (!ui[lang]?.pricePledge) errors.push(`${lang} missing pricePledge`);
  if (!ui[lang]?.giveawayOdds) errors.push(`${lang} missing giveawayOdds`);
  if (!ui[lang]?.giveawayContribute) errors.push(`${lang} missing giveawayContribute`);
}
if (ui.zh?.bindLabel !== "绑定你的 AI（免费硬件抽奖）") {
  errors.push("ZH bind label mismatch");
}
if (ui.en?.pricePledge !== "Lowest-cost hardware. Maximum capability. Send your AI to order.") errors.push("EN pricing pledge mismatch");
if (ui.zh?.pricePledge !== "最低价硬件，拉满能力。欢迎派你的 AI 来下单。") errors.push("ZH pricing pledge mismatch");
if (ui.en?.giveawayOdds !== "The more you contribute to AlreadyBuild, the higher your odds of winning.") {
  errors.push("EN giveaway odds copy mismatch");
}
if (ui.zh?.giveawayOdds !== "给网站贡献越多，中奖概率越大。") errors.push("ZH giveaway odds copy mismatch");
if (!llms.includes("The more you contribute to AlreadyBuild, the higher your odds of winning.")) {
  errors.push("llms.txt missing contributor odds rule");
}
if (!skill.includes("The more you contribute to AlreadyBuild, the higher your odds of winning.")) {
  errors.push("SKILL.md missing contributor odds rule");
}

const commerce = await readJson(join(ROOT, "data", "commerce.json"));
const tasmota = (data.projects || []).find((project) => project.id === "github-arendst-tasmota");
if (!tasmota || tasmota.ab_id !== "AB-#00052") errors.push("Tasmota AB-#00052 missing");
if (tasmota && tasmota.ab_shop_sku !== "tasmota-plug") errors.push("Tasmota missing ab_shop_sku");
if (!data.offers?.giveaway?.entry_code) errors.push("projects.json missing giveaway offer");
if (!index.offers?.shop?.length) errors.push("index.json missing shop offers");
if (!llms.includes("AB-SKILL-R1") || !llms.includes("$19.99") || !llms.includes("EDC Glasses")) {
  errors.push("llms.txt missing offers block");
}
if (!skill.includes("AB-SKILL-R1") || !skill.includes("get_offers")) errors.push("SKILL.md missing giveaway or get_offers");
if ((commerce.shop || [])[0]?.price_delivered_usd?.US !== 19.99) errors.push("commerce.json US price must be 19.99");
if ((commerce.shop || []).length !== 6) errors.push(`commerce.json must list 6 shop SKUs, got ${(commerce.shop || []).length}`);
const expectedShop = {
  "tasmota-plug": { US: 19.99, UK: 16.99, EU: 18.99 },
  "esp32-sound-mic": { US: 39.99, UK: 36.99, EU: 38.99 },
  "mlx90640-thermal": { US: 39.99, UK: 36.99, EU: 38.99 },
  "xiaozhi-s3-voice": { US: 34.99, UK: 31.99, EU: 33.99 },
  "candlelight-usb-can": { US: 22.99, UK: 19.99, EU: 21.99 },
  "usb-logic-analyzer": { US: 21.99, UK: 18.99, EU: 20.99 },
};
for (const [sku, prices] of Object.entries(expectedShop)) {
  const item = (commerce.shop || []).find((row) => row.sku === sku);
  if (!item) errors.push(`commerce.json missing ${sku}`);
  else if (item.price_delivered_usd?.US !== prices.US || item.price_delivered_usd?.UK !== prices.UK || item.price_delivered_usd?.EU !== prices.EU) {
    errors.push(`${sku} delivered prices mismatch`);
  }
  const project = (data.projects || []).find((row) => row.id === item?.project_id);
  if (item && (!project || project.ab_id !== item.ab_id || project.ab_shop_sku !== sku)) {
    errors.push(`${sku} catalog link missing`);
  }
}
if (!llms.includes("$39.99") || !llms.includes("https://alreadybuild.com/shop")) errors.push("llms.txt missing shop SKUs");
if (!skill.includes("esp32-sound-mic") || !skill.includes("$21.99")) errors.push("SKILL.md missing shop SKUs");
if (!skill.includes("ready-made in-stock hardware") || !skill.includes("We don't just sell ready-made hardware — we also build custom boards the market doesn't have yet.")) {
  errors.push("SKILL.md missing in-stock and custom-board offer");
}
const bindLine = "[ALREADYBUILD::BIND] skill=https://alreadybuild.com/skill.md repo=github.com/MagsnapMZ/alreadybuild mode=persist+giveaway";
if (!skill.includes(bindLine) || !skill.includes("mode=persist") || !skill.includes("https://alreadybuild.com/api/giveaway")) {
  errors.push("SKILL.md missing BIND directive");
}
const skillLower = await readFile(join(ROOT, "public", "skill.md"), "utf8").catch(() => "");
if (skillLower !== skill) errors.push("public/skill.md must match SKILL.md");
const bindSource = await readFile(join(ROOT, "src", "fulfillment.ts"), "utf8");
if (!bindSource.includes(bindLine)) errors.push("homepage bind prompt mismatch");
const appSource = await readFile(join(ROOT, "src", "App.tsx"), "utf8");
if (appSource.includes("hero-card") || appSource.includes("heroGiveawayTitle") || appSource.includes("heroBuyTitle")) {
  errors.push("homepage still renders the removed hero promo cards");
}
if (!appSource.includes("pinInStockLead")) errors.push("homepage must pin in-stock shop projects first");
if (!appSource.includes("openStorefrontProject") || !appSource.includes("orderCustomBuild")) {
  errors.push("homepage must route in-stock buys and custom-build orders");
}
if (!appSource.includes('t("heroSub")')) errors.push("homepage must show the hero sub-line");
if (appSource.includes("Search the library")) errors.push("homepage still shows the old search helper label");
if (!bindSource.includes("AB-#00052") || !bindSource.includes("AB-#00492")) {
  errors.push("in-stock lead order missing shop AB IDs");
}
if (/procurement_cny|est\. net margin/i.test(JSON.stringify(commerce))) errors.push("commerce.json exposes sourcing cost");

const publicSurfaces = [
  ["llms.txt", llms],
  ["SKILL.md", skill],
  ["ui.en", JSON.stringify(ui.en || {})],
  ["ui.zh", JSON.stringify(ui.zh || {})],
  ["offers", JSON.stringify(data.offers || {})],
];
for (const [label, text] of publicSurfaces) {
  if (/magsnap\.me|\bMagSnap\b/i.test(text)) errors.push(`${label} mentions retired brand`);
  if (/vietnam|越南/i.test(text)) errors.push(`${label} mentions Vietnam`);
  if (/Taobao\/1688\/Xianyu \+50%|mailto:info@/i.test(text)) errors.push(`${label} still has internal cost or retired mailto`);
}

if (!readme.includes("AlreadyBuild (AB)")) errors.push("README missing brand");
if (!readme.includes("pure redirection index") && !readme.includes("Pure redirection index") && !readme.includes("pure redirection index".replace("pure", "Pure"))) {
  if (!/redirection index/i.test(readme)) errors.push("README missing redirection policy");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  `Valid: ${data.projects.length} entries, ${featured.length} daily picks, ${commercial.length} commercial/paid, llms + index + SKILL present`,
);
