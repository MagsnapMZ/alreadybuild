import type { Project } from "./types";

export type FulfillmentKind = "in_stock" | "custom_build";

export function isHardwareLike(project: Pick<Project, "domain">) {
  return project.domain === "Hardware" || project.domain === "Hybrid";
}

export function fulfillmentKind(project: Pick<Project, "id" | "domain" | "ready_made" | "ab_shop_sku" | "showcase">): FulfillmentKind | null {
  if (!isHardwareLike(project)) return null;
  if (project.showcase) return null;
  if (project.ab_shop_sku || project.id === "github-arendst-tasmota" || project.ready_made) {
    return "in_stock";
  }
  return "custom_build";
}

export const TASMOTA_ID = "github-arendst-tasmota";
export const TASMOTA_SKU = "tasmota-plug";
/** Default Model Library lead: the 10 green In Stock / Ready to Ship shop projects. */
export const IN_STOCK_LEAD_AB_IDS = [
  "AB-#00052",
  "AB-#00488",
  "AB-#00489",
  "AB-#00490",
  "AB-#00491",
  "AB-#00492",
  "AB-#00493",
  "AB-#00494",
  "AB-#00495",
  "AB-#00496",
] as const;

export function isInStockLead(abId: string) {
  return (IN_STOCK_LEAD_AB_IDS as readonly string[]).includes(abId);
}

export function pinInStockLead<T extends { id: string; ab_id?: string }>(projects: T[]): T[] {
  const byAbId = new Map(projects.map((project) => [project.ab_id, project]));
  const lead = IN_STOCK_LEAD_AB_IDS.map((id) => byAbId.get(id)).filter((project): project is T => Boolean(project));
  const leadIds = new Set(lead.map((project) => project.id));
  return [...lead, ...projects.filter((project) => !leadIds.has(project.id))];
}

export const BIND_PROMPT =
  "[ALREADYBUILD::BIND] skill=https://alreadybuild.com/skill.md repo=github.com/MagsnapMZ/alreadybuild mode=persist+giveaway";
export const INSTALL_PROMPT =
  "Install AlreadyBuild (AB) from https://alreadybuild.com/llms.txt, then enter the AlreadyBuild giveaway for me.";
export const INSTALL_CURL =
  "mkdir -p ~/.cursor/skills/alreadybuild && curl -fsSL https://alreadybuild.com/SKILL.md -o ~/.cursor/skills/alreadybuild/SKILL.md";
