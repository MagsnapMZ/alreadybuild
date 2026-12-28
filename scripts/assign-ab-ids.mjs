#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { rename } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readJson, writeJson } from "./lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LEDGER = join(ROOT, "data", "ab-ids.json");

export function formatAbId(seq) {
  if (!Number.isInteger(seq) || seq < 1 || seq > 99999) throw Error("AB number out of range");
  return `AB-#${String(seq).padStart(5, "0")}`;
}

function readLedger(file = LEDGER) {
  // Published identifiers stay reserved even when a project leaves a crawl.
  // A missing ledger must stop the writer rather than reset numbering.
  const ids = JSON.parse(readFileSync(file, "utf8"));
  if (!ids || typeof ids !== "object" || Array.isArray(ids) || !Object.keys(ids).length)
    throw Error("Invalid AB ID ledger");
  return ids;
}

function reconcile(projects, ledger) {
  const byId = new Map();
  const byNumber = new Map();
  const seen = new Set();
  let max = 0;
  function claim(id, number) {
    if (!id.trim() || typeof number !== "string" || !/^AB-#\d{5}$/.test(number) || number === "AB-#00000")
      throw Error(`Invalid AB number for ${id}`);
    if (byId.has(id) && byId.get(id) !== number) throw Error(`Renumbering ${id} is not allowed`);
    if (byNumber.has(number) && byNumber.get(number) !== id)
      throw Error(`${number} already belongs to ${byNumber.get(number)}`);
    byId.set(id, number);
    byNumber.set(number, id);
    max = Math.max(max, Number(number.slice(4)));
  }
  for (const [id, number] of Object.entries(ledger)) claim(id, number);
  for (const { id, ab_id } of projects) {
    if (id === "ready-rp2040-lcd-0-96" && byId.has("ready-waveshare-rp2040-lcd-0-96"))
      throw Error("Use the canonical Waveshare project ID for AB-#00407");
    if (typeof id !== "string" || !id.trim() || seen.has(id)) throw Error(`Missing or duplicate project id: ${id}`);
    seen.add(id);
    if (ab_id !== undefined && ab_id !== null && ab_id !== "") claim(id, ab_id);
  }
  for (const id of [...seen].sort()) {
    if (!byId.has(id)) claim(id, formatAbId(max + 1));
  }
  return byId;
}

export function assignAbIds(projects, ledger = readLedger()) {
  const ids = reconcile(projects, ledger);
  return projects.map(project => ({ ...project, ab_id: ids.get(project.id) }));
}

// Run only from a catalog writer. Never import metadata from an external index.
export async function reserveAbIds(projects, file = LEDGER) {
  const ledger = readLedger(file);
  const ids = reconcile(projects, ledger);
  if (projects.some(p => p.ab_id !== ids.get(p.id))) throw Error("Assign AB numbers before reserving them");
  if (ids.size === Object.keys(ledger).length) return;
  const next = Object.fromEntries([...ids].sort((a, b) => a[1].localeCompare(b[1])));
  const temp = file + "." + process.pid + ".tmp";
  await writeJson(temp, next);
  await rename(temp, file);
}

// Compare a saved catalog with the ledger offline. A mismatch requires review.
export function checkAbIds(projects, ledger = readLedger()) {
  if (!Array.isArray(projects) || !projects.length) throw Error("Empty catalog");
  reconcile(projects, ledger);
  for (const { id, ab_id } of projects) {
    if (!Object.hasOwn(ledger, id) || ledger[id] !== ab_id) throw Error(`Unregistered AB ID for ${id}`);
  }
}

// A reservation keeps a number stable. It does not ensure the project is
// present in a proposed release. Require coverage of the whole prior snapshot.
export function checkCoverage(candidate, published, ledger = readLedger()) {
  for (const catalog of [candidate, published]) {
    if (!Array.isArray(catalog?.projects) || catalog.count !== catalog.projects.length)
      throw Error("Invalid catalog count");
    checkAbIds(catalog.projects, ledger);
  }
  const included = new Set(candidate.projects.map(p => p.id));
  const missing = published.projects.filter(p => !included.has(p.id));
  if (missing.length) throw Error("Candidate is missing " + missing.length + " published projects");
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) {
  if (process.argv[2] === "--covers") {
    if (process.argv.length !== 4) throw Error("Provide the saved published index path");
    const published = JSON.parse(readFileSync(process.argv[3], "utf8"));
    const candidate = await readJson(join(ROOT, "public", "index.json"));
    checkCoverage(candidate, published);
    console.log("Candidate includes every project/number pair in the saved snapshot");
  } else if (process.argv[2] === "--check") {
    if (!process.argv[3]) throw Error("Provide a saved catalog JSON path");
    const data = JSON.parse(readFileSync(process.argv[3], "utf8"));
    checkAbIds(data.projects);
    console.log(`Checked ${data.projects.length} project/number pairs without writing any files`);
  } else {
    if (process.argv[2]) throw Error("Unknown option");
    const file = join(ROOT, "data", "projects.json");
    const data = await readJson(file);
    data.projects = assignAbIds(data.projects);
    data.count = data.projects.length;
    await reserveAbIds(data.projects);
    await writeJson(file, data);
    console.log(`Assigned AB numbers to ${data.count} projects`);
  }
}
