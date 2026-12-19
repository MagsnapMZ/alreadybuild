import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export const USER_AGENT =
  "AlreadyBuildCrawler/1.0 (redirection index; +https://alreadybuild.dev; metadata only)";

export const PERMISSIVE_LICENSES = new Set([
  "MIT",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "Unlicense",
  "CC0-1.0",
  "0BSD",
  "MIT-0",
  "BSL-1.0",
  "Zlib",
  "PostgreSQL",
  "CC-BY-4.0",
  "CC-BY-3.0",
]);

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function readJson(path, fallback = null) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    if (fallback !== null && error && error.code === "ENOENT") return fallback;
    throw error;
  }
}

export async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

export async function fetchText(url, options = {}) {
  const { timeoutMs = 20000, headers = {}, method = "GET", body } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      body,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: options.accept || "*/*",
        ...headers,
      },
    });
    const text = await response.text();
    return { ok: response.ok, status: response.status, headers: response.headers, text, url: response.url };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJson(url, options = {}) {
  const result = await fetchText(url, {
    ...options,
    accept: options.accept || "application/json",
  });
  let data = null;
  try {
    data = result.text ? JSON.parse(result.text) : null;
  } catch {
    data = null;
  }
  return { ...result, data };
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function firstSentence(text, fallback = "") {
  const clean = String(text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return fallback;
  const match = clean.match(/^(.+?[.!?。！？])(?:\s|$)/);
  const sentence = (match ? match[1] : clean).trim();
  return sentence.length > 180 ? `${sentence.slice(0, 177).trim()}...` : sentence;
}

export function normalizeLicense(raw) {
  if (!raw) return "See project";
  const value = String(raw).trim();
  if (!value || value === "NOASSERTION" || value === "Other") return "See project";
  const map = {
    "GPL 3.0": "GPL-3.0",
    "GPL-3.0": "GPL-3.0",
    GPLv3: "GPL-3.0",
    "GPL 2.0": "GPL-2.0",
    GPLv2: "GPL-2.0",
    "LGPL 3.0": "LGPL-3.0",
    "Apache 2.0": "Apache-2.0",
    Apache2: "Apache-2.0",
    "BSD 3-Clause": "BSD-3-Clause",
    MIT: "MIT",
    "CC BY-SA": "CC-BY-SA-4.0",
    "CC-BY-SA": "CC-BY-SA-4.0",
    "Creative Commons — Attribution — Share Alike": "CC-BY-SA-4.0",
    "Creative Commons — Attribution": "CC-BY-4.0",
    "Public Domain": "CC0-1.0",
  };
  return map[value] || value;
}

export function commercialOk(license) {
  const normalized = normalizeLicense(license);
  if (PERMISSIVE_LICENSES.has(normalized)) return true;
  if (/^(MIT|BSD|Apache|ISC|CC0|CC-BY-4)/i.test(normalized)) return true;
  return false;
}

export function isoDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

export function categoryByName(taxonomy, name) {
  return taxonomy.categories.find((category) => category.name === name);
}

export function chineseSummary(category, name, intro) {
  const zh = category?.name_zh || "开源项目";
  const snippet = firstSentence(intro, "");
  if (snippet && /[\u4e00-\u9fff]/.test(snippet)) return snippet.slice(0, 80);
  return `${name}：${zh}方向的公开项目。`;
}
