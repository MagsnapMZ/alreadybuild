#!/usr/bin/env node
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, writeJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export function formatAbId(seq) {
  return `AB-#${String(seq).padStart(5, "0")}`;
}

export function assignAbIds(projects) {
  const claimed = new Map();
  let max = 0;
  for (const project of projects) {
    const match = String(project.ab_id || "").match(/^AB-#(\d{5})$/);
    if (!match) continue;
    const seq = Number(match[1]);
    if (claimed.has(project.ab_id)) continue;
    claimed.set(project.id, project.ab_id);
    max = Math.max(max, seq);
  }

  const pending = projects
    .filter((project) => !claimed.has(project.id))
    .sort((a, b) => a.id.localeCompare(b.id));

  if (!claimed.size) {
    pending.forEach((project, index) => {
      claimed.set(project.id, formatAbId(index + 1));
    });
  } else {
    for (const project of pending) {
      max += 1;
      claimed.set(project.id, formatAbId(max));
    }
  }

  return projects.map((project) => ({
    ...project,
    ab_id: claimed.get(project.id),
  }));
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) {
  const data = await readJson(join(ROOT, "data", "projects.json"));
  data.projects = assignAbIds(data.projects || []);
  data.count = data.projects.length;
  await writeJson(join(ROOT, "data", "projects.json"), data);
  console.log(`Assigned ab_id values through ${data.projects.map((project) => project.ab_id).sort().at(-1)}`);
}
