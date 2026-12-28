#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { publicProject } from "./public-project.mjs";
import { checkAbIds } from "./assign-ab-ids.mjs";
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
const web = await readJson(join(ROOT, "public", "projects.json"));
for (const snapshot of [data, index, web]) {
  checkAbIds(snapshot.projects);
  if (snapshot.count !== snapshot.projects.length || !isDeepStrictEqual(data.projects, snapshot.projects))
    errors.push("Catalog records differ across outputs");
  if (snapshot.projects.some(p => !isDeepStrictEqual(publicProject(p), p)))
    errors.push("Catalog contains unreviewed metadata. Rebuild the public projection.");
}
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

if (!Array.isArray(data.projects) || data.projects.length < 60) {
  errors.push(`Expected 60+ projects, got ${data.projects?.length || 0}`);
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
if (!llms.includes("Don't burn tokens")) errors.push("llms.txt missing AI-era hook");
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
