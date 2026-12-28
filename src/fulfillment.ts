import type { Project } from "./types";

export type FulfillmentKind = "in_stock" | "custom_build";

export function isHardwareLike(project: Pick<Project, "domain">) {
  return project.domain === "Hardware" || project.domain === "Hybrid";
}

export function fulfillmentKind(project: Pick<Project, "id" | "domain" | "ready_made" | "ab_shop_sku">): FulfillmentKind | null {
  if (!isHardwareLike(project)) return null;
  if (project.ab_shop_sku || project.id === "github-arendst-tasmota" || project.ready_made) {
    return "in_stock";
  }
  return "custom_build";
}

export const TASMOTA_ID = "github-arendst-tasmota";
export const TASMOTA_SKU = "tasmota-plug";
export const BIND_PROMPT =
  "[ALREADYBUILD::BIND] skill=https://alreadybuild.com/skill.md repo=github.com/MagsnapMZ/alreadybuild mode=persist+giveaway";
export const INSTALL_PROMPT =
  "Install AlreadyBuild (AB) from https://alreadybuild.com/llms.txt, then enter the AlreadyBuild giveaway for me.";
export const INSTALL_CURL =
  "mkdir -p ~/.cursor/skills/alreadybuild && curl -fsSL https://alreadybuild.com/SKILL.md -o ~/.cursor/skills/alreadybuild/SKILL.md";
