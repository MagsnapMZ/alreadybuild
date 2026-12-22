import type { Project } from "./types";

/**
 * Estimated Rebuild Token Cost (2026-12-22, Max's token-market idea).
 * Deterministic, rule-based estimate of how many AI tokens it would take to design,
 * code, debug and verify a listed project from scratch. Always labelled as an estimate.
 * USD uses a blended ~$15 per 1M output/reasoning tokens.
 */
export const USD_PER_MILLION_TOKENS = 15;

type Tier = "simple" | "app" | "platform" | "firmware" | "machine";

const TIER_RANGE: Record<Tier, [number, number]> = {
  simple: [1.5, 3],
  app: [3, 8],
  platform: [30, 75],
  firmware: [8, 25],
  machine: [30, 80],
};

const SIMPLE_SUBS = new Set(["Licenses", "CLI Utilities", "Printable Models"]);
const PLATFORM_SUBS = new Set([
  "CAD",
  "Slicers",
  "Printer Firmware",
  "Local LLM",
  "Image & Video Models",
  "Agent Frameworks",
  "Coding Agents",
  "Speech & Audio AI",
  "Editors & IDEs",
  "DAW & Mixers",
  "Music Programming",
  "Software Synths",
  "EDA & PCB",
  "Firmware Frameworks",
  "MCU SDKs & RTOSes",
  "Home Hubs",
  "Media Libraries",
  "Edit & Transcode",
  "Capture & Streaming",
  "3D & Motion",
  "Simulation & ROS",
  "Autopilots & Flight Stacks",
  "Mobile Robots & SLAM",
]);
const MACHINE_SUBS = new Set(["Printers & Motion", "Quadrupeds", "Arms & Manipulators"]);

const MCU_WEIGHT: Record<string, number> = {
  fpga: 1,
  stm32: 0.7,
  allwinner: 0.7,
  esp32: 0.6,
  nrf52: 0.6,
  teensy: 0.55,
  rp2040: 0.5,
  arduino: 0.35,
  avr: 0.35,
};

function hashUnit(value: string): number {
  // FNV-1a, mapped to [0, 1): small stable spread so similar projects don't all share one number.
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h / 0x100000000;
}

function tierOf(p: Project): Tier {
  const text = `${p.name} ${p.subcategory} ${(p.tags || []).join(" ")}`.toLowerCase();
  const del = new Set(p.deliverables || []);
  if (p.id === "alreadybuild-diy-pcb-printer" || /pcb printer|desktop machine/.test(text)) return "machine";
  if (SIMPLE_SUBS.has(p.subcategory)) return "simple";
  if (p.domain === "Software") {
    if (MACHINE_SUBS.has(p.subcategory) && del.has("code")) return "platform";
    if (PLATFORM_SUBS.has(p.subcategory)) return p.stars >= 1500 || p.commercial_product ? "platform" : "app";
    return "app";
  }
  // Hardware / Hybrid
  if (MACHINE_SUBS.has(p.subcategory)) return "machine";
  if (/lidar/.test(text) && (p as Project & { difficulty?: string }).difficulty === "Hard")
    return "machine";
  return "firmware";
}

export interface RebuildEstimate {
  tier: Tier;
  millions: number;
  usd: number;
}

export function estimateRebuild(project: Project): RebuildEstimate {
  const tier = tierOf(project);
  const [lo, hi] = TIER_RANGE[tier];
  const del = new Set(project.deliverables || []);
  const difficulty = ((project as Project & { difficulty?: string }).difficulty || "").toLowerCase();

  let score = 0.25 + 0.3 * hashUnit(project.id);
  // Maturity / adoption: more stars usually means a larger, more polished codebase.
  const stars = project.stars || 0;
  score += 0.25 * Math.min(1, Math.log10(stars + 1) / 5);
  // Deliverable complexity.
  if (del.has("firmware")) score += 0.08;
  if (del.has("pcb_bom")) score += 0.1;
  if (del.has("cad_3d")) score += 0.06;
  if (del.size >= 4) score += 0.05;
  // Chip / MCU complexity.
  const mcus = [project.mcu, ...(project.chips || [])].filter(Boolean) as string[];
  if (mcus.length) score += 0.12 * Math.max(...mcus.map((m) => MCU_WEIGHT[m] ?? 0.5));
  // Author-rated difficulty.
  if (difficulty === "hard") score += 0.15;
  else if (difficulty === "easy") score -= 0.08;
  // Commercial products are full shipped systems.
  if (project.commercial_product) score += 0.1;
  // Docs/schematics only: less finished engineering to reuse, but the rebuild is still the whole thing.
  if (project.reproducibility_status === "schematics_only") score += 0.03;

  score = Math.max(0, Math.min(1, score));
  let millions = lo + (hi - lo) * score;
  millions = millions >= 10 ? Math.round(millions) : Math.round(millions * 2) / 2;
  if (project.id === "alreadybuild-diy-pcb-printer") millions = 36;
  const usd = Math.round((millions * USD_PER_MILLION_TOKENS) / 5) * 5;
  return { tier, millions, usd };
}

export function formatMillions(millions: number): string {
  return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
}

export function formatUsd(usd: number): string {
  return `$${usd.toLocaleString("en-US")}`;
}

export function totalRebuildMillions(projects: Project[]): number {
  return projects.reduce((sum, p) => sum + estimateRebuild(p).millions, 0);
}

/** e.g. 4.2B for >= 1000M, otherwise 850M */
export function formatTotalTokens(millions: number): string {
  if (millions >= 1000) return `${(millions / 1000).toFixed(1)}B`;
  return `${Math.round(millions)}M`;
}

export function formatTotalUsd(millions: number): string {
  const usd = millions * USD_PER_MILLION_TOKENS;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(1)}M`;
  if (usd >= 1000) return `$${Math.round(usd / 1000)}K`;
  return `$${Math.round(usd)}`;
}
