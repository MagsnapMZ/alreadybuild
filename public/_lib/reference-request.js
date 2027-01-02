import catalog from "../projects.json" with { type: "json" };
import { isReference } from "./reference-policy.js";
import { clip } from "./kv.js";

// Build from the catalog used by this runtime, including raw dev data and compiled feeds.
// Keep the front-end policy in force even if an old client has a different copy.
const aliases = new Set();
for (const p of catalog.projects) {
  if (!p.showcase && !isReference(p.id)) continue;
  for (const value of [p.id, p.ab_id, p.ab_shop_sku]) {
    if (value) aliases.add(value.trim().toLowerCase());
  }
}

function blocked(value) {
  return aliases.has(value.toLowerCase()) || isReference(value);
}

export function isReferenceRequest(body) {
  return blocked(clip(body?.project_id, 128)) ||
    blocked(clip(body?.ab_id, 16)) ||
    blocked(clip(body?.sku, 64));
}
