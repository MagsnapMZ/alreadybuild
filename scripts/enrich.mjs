#!/usr/bin/env node
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { enrichProject } from "./enrich-lib.mjs";
import { readJson, writeJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = await readJson(join(ROOT, "data", "projects.json"));
const translations = await readJson(join(ROOT, "data", "translations.json"));

data.projects = (data.projects || []).map((project) => enrichProject(project, translations));
data.count = data.projects.length;
data.enriched_at = new Date().toISOString();
await writeJson(join(ROOT, "data", "projects.json"), data);

const missing = data.projects.filter(
  (project) =>
    project.source === "oshwhub" &&
    (/[\u4e00-\u9fff]/.test(project.name) || /[\u4e00-\u9fff]/.test(project.tagline)),
);
if (missing.length) {
  console.error("OSHWHub entries still missing English titles/summaries:");
  for (const project of missing) console.error(`- ${project.id} ${project.name}`);
  process.exit(1);
}

console.log(`Enriched ${data.projects.length} entries with reproducibility_status and bilingual fields`);
