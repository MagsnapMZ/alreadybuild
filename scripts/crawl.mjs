#!/usr/bin/env node
/**
 * AlreadyBuild crawler
 * Fetches live public metadata and writes data/projects.json.
 * Stores structured index records only — never clones third-party source.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { classifyText, inferDeliverables, inferTags } from "./classify.mjs";
import { assignAbIds } from "./assign-ab-ids.mjs";
import { enrichProject } from "./enrich-lib.mjs";
import {
  chineseSummary,
  commercialOk,
  fetchJson,
  fetchText,
  firstSentence,
  isoDate,
  normalizeLicense,
  readJson,
  sleep,
  slugify,
  unique,
  writeJson,
} from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = join(ROOT, "data", "cache");
const OUT_PATH = join(ROOT, "data", "projects.json");
const REPORT_PATH = join(ROOT, "data", "crawl-report.json");

const taxonomy = await readJson(join(ROOT, "data", "taxonomy.json"));
const curated = await readJson(join(ROOT, "data", "curated.json"));
const translations = await readJson(join(ROOT, "data", "translations.json"), {});

const githubToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const hackadayKey = process.env.HACKADAY_API_KEY || "";

const report = {
  started_at: new Date().toISOString(),
  sources: {},
  skipped: [],
  verified_urls: 0,
  failed_urls: [],
};

function log(...args) {
  console.log("[crawl]", ...args);
}

function githubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (githubToken) headers.Authorization = `Bearer ${githubToken}`;
  return headers;
}

async function cachedJson(key, loader) {
  await mkdir(CACHE_DIR, { recursive: true });
  const path = join(CACHE_DIR, `${key}.json`);
  try {
    const cached = await readJson(path);
    if (cached && cached.expires_at && Date.parse(cached.expires_at) > Date.now()) {
      return cached.data;
    }
  } catch {
    // miss
  }
  const data = await loader();
  await writeJson(path, {
    expires_at: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    data,
  });
  return data;
}

let searchChain = Promise.resolve();
async function githubSearch(query, perPage = 30) {
  const run = async () => {
    const cacheKey = `gh-search-${slugify(query)}-${perPage}`;
    return cachedJson(cacheKey, async () => {
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${perPage}&sort=stars&order=desc`;
        const result = await fetchJson(url, { headers: githubHeaders() });
        const remaining = Number(result.headers.get("x-ratelimit-remaining") || "0");
        const reset = Number(result.headers.get("x-ratelimit-reset") || "0") * 1000;
        if (result.status === 403 || result.status === 429) {
          const waitMs = Math.max(8000, reset - Date.now() + 1000);
          log(`GitHub search rate-limited, waiting ${Math.ceil(waitMs / 1000)}s`);
          await sleep(waitMs);
          continue;
        }
        if (!result.ok || !result.data) {
          throw new Error(
            `GitHub search failed (${result.status}): ${query} :: ${result.data?.message || result.text?.slice(0, 180)}`,
          );
        }
        if (remaining <= 1) {
          const waitMs = Math.max(6500, reset - Date.now() + 500);
          log(`GitHub search budget low, pausing ${Math.ceil(waitMs / 1000)}s`);
          await sleep(waitMs);
        } else {
          await sleep(githubToken ? 2200 : 7000);
        }
        return result.data;
      }
      throw new Error(`GitHub search exhausted retries: ${query}`);
    });
  };
  const next = searchChain.then(run, run);
  searchChain = next.catch(() => {});
  return next;
}

const GENERIC_REPO_NAMES = new Set(["firmware", "core", "docs", "app", "software", "code"]);

function displayName(repo, overlay = {}) {
  if (overlay.name) return overlay.name;
  if (GENERIC_REPO_NAMES.has(String(repo.name || "").toLowerCase())) {
    const owner = repo.full_name.split("/")[0];
    return owner.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return repo.name;
}

function githubToPartial(repo, overlay = {}) {
  const license = normalizeLicense(repo.license?.spdx_id || repo.license?.name);
  const text = `${repo.full_name} ${repo.description || ""} ${(repo.topics || []).join(" ")}`;
  const classified = classifyText(text, overlay);
  const category = taxonomy.categories.find((item) => item.name === classified.category);
  const name = displayName(repo, overlay);
  const tagline = overlay.tagline || firstSentence(repo.description, `${name} open project`);
  return {
    id: overlay.id || `github-${slugify(repo.full_name)}`,
    name,
    tagline,
    tagline_zh: overlay.tagline_zh || chineseSummary(category, name, repo.description),
    url: repo.html_url,
    source: "github",
    domain: overlay.domain || classified.domain,
    category: overlay.category || classified.category,
    subcategory: overlay.subcategory || classified.subcategory,
    tags: unique([
      ...(overlay.tags || []),
      ...(repo.topics || []),
      ...inferTags(text, [classified.subcategory, classified.category]),
    ]),
    pricing: overlay.pricing || "Free Open-Source",
    license,
    commercial_ok: commercialOk(license),
    deliverables: overlay.deliverables || inferDeliverables(text, ["code", "docs"]),
    stars: repo.stargazers_count || 0,
    updated_at: isoDate(repo.pushed_at || repo.updated_at),
    featured: false,
    hook: overlay.hook || tagline,
    verified_at: new Date().toISOString(),
    source_id: repo.full_name,
  };
}

async function githubGetRepo(fullName) {
  const cacheKey = `gh-repo-${slugify(fullName)}`;
  const cachePath = join(CACHE_DIR, `${cacheKey}.json`);
  try {
    const cached = await readJson(cachePath);
    if (cached?.data?.full_name && Date.parse(cached.expires_at) > Date.now()) return cached.data;
  } catch {
    // miss
  }
  const core = await fetchJson(`https://api.github.com/repos/${fullName}`, { headers: githubHeaders() });
  const remaining = Number(core.headers.get("x-ratelimit-remaining") || "0");
  let hit = core.ok && core.data?.full_name ? core.data : null;
  if (!hit && core.status !== 404) {
    log(`GitHub core miss for ${fullName} (${core.status}, remaining ${remaining}); falling back to search`);
    const data = await githubSearch(`repo:${fullName}`, 1);
    hit =
      (data.items || []).find((item) => item.full_name.toLowerCase() === fullName.toLowerCase()) ||
      data.items?.[0] ||
      null;
  } else {
    await sleep(120);
  }
  if (hit) {
    await writeJson(cachePath, {
      expires_at: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      data: hit,
    });
  }
  return hit;
}

async function crawlGithubCurated() {
  const overlays = new Map(curated.github.map((item) => [item.repo.toLowerCase(), item]));
  const found = [];
  const missing = [];
  for (const item of curated.github) {
    log("GitHub curated", item.repo);
    const hit = await githubGetRepo(item.repo);
    if (!hit) {
      missing.push(item.repo);
      continue;
    }
    if (hit.archived) {
      report.skipped.push({ source: "github", id: hit.full_name, reason: "archived" });
      continue;
    }
    found.push(githubToPartial(hit, overlays.get(hit.full_name.toLowerCase()) || item));
  }
  report.sources.github_curated = { requested: curated.github.length, kept: found.length, missing };
  return found;
}

const DISCOVERY_QUERIES = [
  { q: "quadruped robot stars:>300", overlay: { domain: "Hybrid", category: "Robotics & Drones", subcategory: "Quadrupeds" } },
  { q: "topic:fpv stars:>400", overlay: { domain: "Hybrid", category: "Robotics & Drones", subcategory: "FPV & Teleop" } },
  { q: "eurorack synthesizer stars:>80", overlay: { domain: "Hybrid", category: "Audio & Synth", subcategory: "Eurorack & Hardware Synths" } },
  { q: "topic:esp32 stars:>1500", overlay: { domain: "Hybrid", category: "Embedded & IoT", subcategory: "Firmware Frameworks" } },
  { q: "local llm inference stars:>2000", overlay: { domain: "Software", category: "AI & Agents", subcategory: "Local LLM" } },
  { q: "topic:klipper stars:>200", overlay: { domain: "Hybrid", category: "3D & Fabrication", subcategory: "Printer Firmware" } },
  { q: "smart glasses open source stars:>50", overlay: { domain: "Hybrid", category: "Optics & Wearables", subcategory: "Smart Glasses" } },
  { q: "topic:home-assistant stars:>800", overlay: { domain: "Software", category: "Home & Automation", subcategory: "Home Hubs" } },
];

function isLowSignal(repo) {
  const text = `${repo.full_name} ${repo.description || ""}`.toLowerCase();
  if (repo.fork || repo.archived || repo.disabled) return true;
  if (!repo.description) return true;
  if ((repo.stargazers_count || 0) < 80) return true;
  return /(awesome-|interview|cheatsheet|tutorial list|course notes|roadmap)/.test(text);
}

async function crawlGithubDiscovery(existingIds) {
  const found = [];
  for (const item of DISCOVERY_QUERIES) {
    log("GitHub discovery", item.q);
    const data = await githubSearch(item.q, 12);
    for (const repo of data.items || []) {
      const id = `github-${repo.full_name.toLowerCase().replace("/", "-")}`;
      if (existingIds.has(id) || isLowSignal(repo)) continue;
      existingIds.add(id);
      found.push(githubToPartial(repo, item.overlay));
    }
  }
  report.sources.github_discovery = { kept: found.length };
  return found;
}

async function crawlOshwhub() {
  const keywords = ["四足机器人", "无人机", "合成器", "ESP32", "智能眼镜", "3D打印", "智能家居", "机械臂"];
  const found = [];
  const seen = new Set();
  for (const keywordsItem of keywords) {
    log("OSHWHub search", keywordsItem);
    const result = await fetchJson("https://oshwhub.com/api/search/data", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        type: "project",
        keywords: keywordsItem,
        category: "",
        sort: "",
        page: 1,
        pageSize: 8,
      }),
    });
    if (!result.ok || !result.data?.success) {
      report.skipped.push({ source: "oshwhub", id: keywordsItem, reason: `search failed ${result.status}` });
      continue;
    }
    const lists = (result.data.result?.lists || [])
      .filter((item) => (item.count?.star || 0) >= 20)
      .sort((a, b) => (b.count?.star || 0) - (a.count?.star || 0))
      .slice(0, 3);
    for (const item of lists) {
      if (seen.has(item.uuid)) continue;
      seen.add(item.uuid);
      const detail = await fetchJson(`https://oshwhub.com/api/project/${item.uuid}`, {
        headers: { Accept: "application/json" },
      });
      const record = detail.data?.result || item;
      const url = `https://oshwhub.com/${record.path || item.path}`;
      const text = `${record.name} ${record.introduction || ""} ${keywordsItem}`;
      const classified = classifyText(text, {});
      const category = taxonomy.categories.find((entry) => entry.name === classified.category);
      const license = normalizeLicense(record.license);
      found.push({
        id: `oshwhub-${item.uuid}`,
        name: record.name,
        tagline: firstSentence(record.introduction, `${record.name} open hardware project`),
        tagline_zh: chineseSummary(category, record.name, record.introduction),
        url,
        source: "oshwhub",
        domain: classified.domain === "Software" ? "Hybrid" : classified.domain,
        category: classified.category,
        subcategory: classified.subcategory,
        tags: unique([keywordsItem, ...inferTags(text), "立创开源", "OSHWHub"]),
        pricing: "Free Open-Source",
        license,
        commercial_ok: commercialOk(license),
        deliverables: inferDeliverables(text, ["pcb_bom", "docs"]),
        stars: record.count?.star || item.count?.star || 0,
        updated_at: isoDate(record.updated_at || item.updated_at),
        featured: false,
        hook: firstSentence(record.introduction, record.name),
        verified_at: new Date().toISOString(),
        source_id: item.uuid,
      });
      await sleep(250);
    }
    await sleep(300);
  }
  report.sources.oshwhub = { kept: found.length };
  return found;
}

async function crawlTindie() {
  log("Tindie product API");
  const first = await fetchJson("https://www.tindie.com/api/v1/product/?format=json&limit=1&offset=0");
  const total = first.data?.meta?.total_count || 0;
  if (!total) {
    report.sources.tindie = { kept: 0, error: "no products" };
    return [];
  }
  const found = [];
  let offset = Math.max(0, total - 80);
  while (offset < total && found.length < 10) {
    const page = await fetchJson(
      `https://www.tindie.com/api/v1/product/?format=json&limit=20&offset=${offset}`,
    );
    for (const product of page.data?.objects || []) {
      if (!product.url || !product.title) continue;
      const open = Boolean(product.open_hardware || product.open_code);
      const text = `${product.title} ${product.category || ""}`;
      const classified = classifyText(text, { domain: "Hardware" });
      const category = taxonomy.categories.find((entry) => entry.name === classified.category);
      found.push({
        id: `tindie-${product.id}`,
        name: product.title,
        tagline: firstSentence(
          open
            ? `${product.title} is an open ${product.open_hardware ? "hardware" : "source"} product from ${product.store_name}.`
            : `${product.title} is a commercial hardware product from ${product.store_name} on Tindie.`,
          product.title,
        ),
        tagline_zh: chineseSummary(category, product.title, ""),
        url: product.url,
        source: "tindie",
        domain: product.open_code ? "Hybrid" : "Hardware",
        category: classified.category,
        subcategory: classified.subcategory,
        tags: unique([product.category, "tindie", "kit", open ? "open" : "commercial", ...inferTags(text)]),
        pricing: open ? "Open-Source + Paid Kit" : "Paid / Commercial",
        license: open ? "See project" : "Proprietary",
        commercial_ok: !open,
        deliverables: unique([
          "buyable_kit",
          "docs",
          product.open_code ? "code" : null,
          product.open_hardware ? "pcb_bom" : null,
        ]),
        stars: Number(product.num_pre_orders_sold || 0),
        updated_at: isoDate(product.date_added),
        featured: false,
        hook: `${product.title} — open kit listed on Tindie.`,
        verified_at: new Date().toISOString(),
        source_id: String(product.id),
      });
      if (found.length >= 10) break;
    }
    offset += 20;
    await sleep(250);
  }
  report.sources.tindie = { kept: found.length, total };
  return found;
}

async function crawlPrintables() {
  const queries = ["quadruped robot", "fpv drone", "synthesizer case", "smart glasses"];
  const found = [];
  const seen = new Set();
  for (const query of queries) {
    log("Printables search", query);
    const result = await fetchJson("https://api.printables.com/graphql/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { searchPrints2(query: ${JSON.stringify(query)}, limit: 4) { items { id name slug summary likesCount downloadCount datePublished license { name } } } }`,
      }),
    });
    const items = result.data?.data?.searchPrints2?.items || [];
    for (const item of items) {
      if (seen.has(item.id) || (item.likesCount || 0) < 20) continue;
      seen.add(item.id);
      const url = `https://www.printables.com/model/${item.id}-${item.slug}`;
      const text = `${item.name} ${item.summary || ""} ${query}`;
      const classified = classifyText(text, {
        domain: "Hardware",
        category: "3D & Fabrication",
        subcategory: "Printable Models",
      });
      const category = taxonomy.categories.find((entry) => entry.name === classified.category);
      const license = normalizeLicense(item.license?.name);
      found.push({
        id: `printables-${item.id}`,
        name: item.name.trim(),
        tagline: firstSentence(item.summary, `${item.name} printable model`),
        tagline_zh: chineseSummary(category, item.name, item.summary),
        url,
        source: "printables",
        domain: classified.category === "3D & Fabrication" ? "Hardware" : classified.domain,
        category: classified.category,
        subcategory: classified.subcategory,
        tags: unique([query, "printables", "3d printing", ...inferTags(text)]),
        pricing: "Free Open-Source",
        license,
        commercial_ok: commercialOk(license),
        deliverables: ["cad_3d", "docs"],
        stars: item.likesCount || 0,
        updated_at: isoDate(item.datePublished),
        featured: false,
        hook: firstSentence(item.summary, item.name),
        verified_at: new Date().toISOString(),
        source_id: String(item.id),
      });
    }
    await sleep(250);
  }
  report.sources.printables = { kept: found.length };
  return found;
}

function parseHackadayCards(html) {
  const cards = [];
  const re =
    /<a href="(\/project\/\d+-[^"]+)" title="([^"]+)">[\s\S]*?<div class="hfr-card-summary">([\s\S]*?)<\/div>/g;
  let match;
  while ((match = re.exec(html))) {
    cards.push({
      path: match[1],
      name: match[2].replace(/\s+/g, " ").trim(),
      summary: match[3].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    });
  }
  return cards;
}

async function crawlHackaday() {
  if (hackadayKey) {
    log("Hackaday API");
    const result = await fetchJson("https://hackaday.io/v2/projects?page=1&limit=12", {
      headers: { "X-API-Key": hackadayKey, Accept: "application/json" },
    });
    if (result.ok && Array.isArray(result.data?.results || result.data)) {
      const rows = result.data.results || result.data;
      const found = rows.slice(0, 8).map((item) => hackadayRecord(item));
      report.sources.hackaday = { mode: "api", kept: found.length };
      return found;
    }
  }

  log("Hackaday public listing");
  const listing = await fetchText("https://hackaday.io/projects", {
    headers: { Accept: "text/html" },
  });
  if (!listing.ok) {
    report.sources.hackaday = { kept: 0, error: `listing ${listing.status}` };
    return [];
  }
  const cards = parseHackadayCards(listing.text).slice(0, 8);
  const found = [];
  for (const card of cards) {
    const url = `https://hackaday.io${card.path}`;
    const page = await fetchText(url, { headers: { Accept: "text/html" } });
    const skull = page.text.match(/like_count[\s\S]{0,200}?(\d+)/i);
    found.push(
      hackadayRecord({
        name: card.name,
        summary: card.summary,
        url,
        skulls: skull ? Number(skull[1]) : 0,
        id: card.path,
      }),
    );
    await sleep(200);
  }
  report.sources.hackaday = { mode: "html", kept: found.length };
  return found;
}

function hackadayRecord(item) {
  const name = item.name || item.title;
  const summary = item.summary || item.description || "";
  const url = item.url?.startsWith("http") ? item.url : `https://hackaday.io${item.url || ""}`;
  const text = `${name} ${summary}`;
  const classified = classifyText(text, { domain: "Hybrid" });
  const category = taxonomy.categories.find((entry) => entry.name === classified.category);
  return {
    id: `hackaday-${slugify(item.id || name)}`,
    name,
    tagline: firstSentence(summary, `${name} hardware project on Hackaday.io`),
    tagline_zh: chineseSummary(category, name, summary),
    url,
    source: "hackaday",
    domain: classified.domain,
    category: classified.category,
    subcategory: classified.subcategory,
    tags: unique(["hackaday", ...inferTags(text)]),
    pricing: "Free Open-Source",
    license: "See project",
    commercial_ok: false,
    deliverables: inferDeliverables(text, ["docs"]),
    stars: Number(item.skulls || item.followers || 0),
    updated_at: isoDate(item.updated || item.updated_at),
    featured: false,
    hook: firstSentence(summary, name),
    verified_at: new Date().toISOString(),
    source_id: String(item.id || name),
  };
}

async function crawlCrowdSupply() {
  log("Crowd Supply browse");
  const result = await fetchText("https://www.crowdsupply.com/browse", {
    headers: {
      Accept: "text/html",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!result.ok || /just a moment/i.test(result.text)) {
    report.sources.crowdsupply = {
      kept: 0,
      error: `unavailable (${result.status}); adapter remains ready for unblocked environments`,
    };
    return [];
  }
  const found = [];
  const re = /href="(\/[a-z0-9-]+\/[a-z0-9-]+)"[^>]*>\s*([^<]{3,80})</gi;
  const seen = new Set();
  let match;
  while ((match = re.exec(result.text)) && found.length < 8) {
    const path = match[1];
    if (seen.has(path) || path.startsWith("/browse") || path.startsWith("/about")) continue;
    seen.add(path);
    const name = match[2].trim();
    const url = `https://www.crowdsupply.com${path}`;
    const classified = classifyText(name, { domain: "Hybrid" });
    const category = taxonomy.categories.find((entry) => entry.name === classified.category);
    found.push({
      id: `crowdsupply-${slugify(path)}`,
      name,
      tagline: `${name} is a crowdfunded open hardware project on Crowd Supply.`,
      tagline_zh: chineseSummary(category, name, ""),
      url,
      source: "crowdsupply",
      domain: classified.domain,
      category: classified.category,
      subcategory: classified.subcategory,
      tags: unique(["crowdsupply", "kit", ...inferTags(name)]),
      pricing: "Open-Source + Paid Kit",
      license: "See project",
      commercial_ok: false,
      deliverables: ["buyable_kit", "docs"],
      stars: 0,
      updated_at: isoDate(new Date()),
      featured: false,
      hook: `${name} — open hardware campaign on Crowd Supply.`,
      verified_at: new Date().toISOString(),
      source_id: path,
    });
  }
  report.sources.crowdsupply = { kept: found.length };
  return found;
}

const BROWSER_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function accessFromPricing(pricing) {
  if (pricing === "Free Open-Source") return "Free";
  if (pricing === "Open-Source + Paid Kit") return "Paid Kit";
  if (pricing === "Freemium") return "Freemium";
  return "Paid";
}

function withAccess(project) {
  return {
    ...project,
    access: accessFromPricing(project.pricing),
    commercial_product:
      project.pricing === "Paid / Commercial" ||
      project.pricing === "Freemium" ||
      project.source === "official",
  };
}

async function crawlCommercial() {
  const found = [];
  for (const item of curated.commercial || []) {
    log("Commercial verify", item.name);
    const ok = await verifyUrl(item.url);
    if (!ok) {
      report.failed_urls.push(item.url);
      report.skipped.push({ source: "official", id: item.id, reason: "url not verified" });
      continue;
    }
    found.push({
      ...item,
      featured: false,
      hook: item.hook || item.tagline,
      updated_at: isoDate(new Date()),
      verified_at: new Date().toISOString(),
      source_id: item.id,
    });
    await sleep(150);
  }
  report.sources.commercial = { requested: (curated.commercial || []).length, kept: found.length };
  return found;
}

async function verifyUrl(url) {
  try {
    const head = await fetchText(url, {
      method: "GET",
      timeoutMs: 15000,
      headers: { Accept: "text/html", "User-Agent": BROWSER_UA },
    });
    if (head.status >= 200 && head.status < 400) return true;
    if (head.status === 403 && /github\.com|printables\.com|oshwhub\.com|tindie\.com|hackaday\.io/.test(url)) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function pickDailyPicks(projects) {
  const preferred = [
    "github-petoicamp-opencat-quadruped-robot",
    "github-meshtastic-firmware",
    "github-ggml-org-llama-cpp",
  ];
  const picks = [];
  for (const id of preferred) {
    const hit = projects.find((project) => project.id === id);
    if (hit) picks.push(hit);
  }
  if (picks.length < 3) {
    const extras = projects
      .filter((project) => !picks.includes(project))
      .sort((a, b) => b.stars - a.stars);
    for (const project of extras) {
      if (picks.length >= 3) break;
      const domains = new Set(picks.map((item) => item.domain));
      if (picks.length < 2 || !domains.has(project.domain) || project.domain === "Hybrid") {
        picks.push(project);
      }
    }
  }
  for (const project of projects) project.featured = false;
  for (const pick of picks.slice(0, 3)) pick.featured = true;
  return picks.slice(0, 3).map((project) => project.id);
}

function dedupe(projects) {
  const byUrl = new Map();
  for (const project of projects) {
    const key = project.url.replace(/\/$/, "").toLowerCase();
    const prev = byUrl.get(key);
    if (!prev || project.stars > prev.stars) byUrl.set(key, project);
  }
  return [...byUrl.values()];
}

function assertSchema(project) {
  const required = [
    "id",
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
  ];
  for (const key of required) {
    if (project[key] === undefined || project[key] === null || project[key] === "") {
      throw new Error(`Project ${project.id || project.name} missing ${key}`);
    }
  }
}

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });
  const curatedGithub = await crawlGithubCurated();
  const existingIds = new Set(curatedGithub.map((item) => item.id));
  const discovery = await crawlGithubDiscovery(existingIds);
  const [oshwhub, tindie, printables, hackaday, crowdsupply, commercial] = await Promise.all([
    crawlOshwhub(),
    crawlTindie(),
    crawlPrintables(),
    crawlHackaday(),
    crawlCrowdSupply(),
    crawlCommercial(),
  ]);

  let projects = dedupe([
    ...curatedGithub,
    ...discovery,
    ...oshwhub,
    ...tindie,
    ...printables,
    ...hackaday,
    ...crowdsupply,
    ...commercial,
  ]).map((project) => enrichProject(withAccess(project), translations));

  const verified = [];
  for (const project of projects) {
    assertSchema(project);
    const ok = project.source === "github" || project.source === "official" ? true : await verifyUrl(project.url);
    if (!ok) {
      report.failed_urls.push(project.url);
      continue;
    }
    report.verified_urls += 1;
    verified.push(project);
  }

  verified.sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return b.stars - a.stars;
  });

  const previous = await readJson(OUT_PATH, { projects: [] });
  const previousById = new Map((previous.projects || []).map((project) => [project.id, project]));
  const previousIds = new Map((previous.projects || []).map((project) => [project.id, project.ab_id]));
  const verifiedIds = new Set(verified.map((project) => project.id));
  const retained = (previous.projects || []).filter((project) => !verifiedIds.has(project.id));
  const merged = [...verified, ...retained].map((project) => {
    const prior = previousById.get(project.id) || {};
    return {
      ...prior,
      ...project,
      ab_id: previousIds.get(project.id) || project.ab_id || prior.ab_id,
      ready_made: project.ready_made || prior.ready_made,
      ab_shop_sku: project.ab_shop_sku || prior.ab_shop_sku || (project.id === "github-arendst-tasmota" ? "tasmota-plug" : undefined),
    };
  });
  const numbered = assignAbIds(merged);

  const daily = pickDailyPicks(numbered);
  const payload = {
    name: "AlreadyBuild",
    aka: "AB",
    slogan: "Before you build anything, check AlreadyBuild.",
    hook: "Don't burn tokens rebuilding what's already built. Check AB first.",
    generated_at: new Date().toISOString(),
    count: numbered.length,
    daily_picks: daily,
    offers: previous.offers,
    projects: numbered,
  };
  await writeJson(OUT_PATH, payload);
  report.finished_at = new Date().toISOString();
  report.count = numbered.length;
  report.daily_picks = daily;
  await writeJson(REPORT_PATH, report);
  await writeFile(join(CACHE_DIR, ".keep"), "", "utf8");
  log(`Wrote ${numbered.length} verified projects to data/projects.json`);
  if (numbered.length < 60) {
    throw new Error(`Seed set too small: ${numbered.length} projects`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
