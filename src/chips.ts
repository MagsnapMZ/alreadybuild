import type { ChipFamily, Project } from "./types";

export interface ChipBanner {
  from: string;
  to: string;
  accent: string;
  ink: string;
}

export const CHIP_LABELS: Record<string, string> = {
  stm32: "STM32",
  esp32: "ESP32",
  rockchip: "Rockchip",
  rp2040: "RP2040 / Pi",
  nrf52: "nRF52",
  arduino: "Arduino",
  fpga: "FPGA",
  riscv: "RISC-V / CH32",
  esp8266: "ESP8266",
  avr: "AVR",
  nrf51: "nRF51",
  teensy: "Teensy",
  samd: "SAMD",
  allwinner: "Allwinner",
  cellular: "Cellular / 4G",
};

export const CHIP_SHORT_LABELS: Record<string, string> = {
  stm32: "STM32",
  esp32: "ESP32",
  rockchip: "Rockchip",
  rp2040: "RP2040",
  nrf52: "nRF52",
  arduino: "Arduino",
  fpga: "FPGA",
  riscv: "RISC-V",
  esp8266: "ESP8266",
  avr: "AVR",
  nrf51: "nRF51",
  teensy: "Teensy",
  samd: "SAMD",
  allwinner: "Allwinner",
  cellular: "4G",
};

export const CHIP_COLORS: Record<string, string> = {
  stm32: "#3B82F6",
  esp32: "#F97316",
  rockchip: "#0F766E",
  rp2040: "#EC4899",
  nrf52: "#8B5CF6",
  arduino: "#14B8A6",
  fpga: "#F59E0B",
  riscv: "#10B981",
  esp8266: "#0EA5E9",
  avr: "#F43F5E",
  nrf51: "#8B5CF6",
  teensy: "#D97706",
  samd: "#6366F1",
  allwinner: "#84CC16",
  cellular: "#0369A1",
};

export const CHIP_BANNERS: Record<string, ChipBanner> = {
  stm32: { from: "#DBEAFE", to: "#BFDBFE", accent: "#3B82F6", ink: "#1E3A8A" },
  esp32: { from: "#FFEDD5", to: "#FED7AA", accent: "#F97316", ink: "#9A3412" },
  rockchip: { from: "#CCFBF1", to: "#99F6E4", accent: "#0F766E", ink: "#134E4A" },
  rp2040: { from: "#FCE7F3", to: "#FBCFE8", accent: "#EC4899", ink: "#9D174D" },
  nrf52: { from: "#EDE9FE", to: "#DDD6FE", accent: "#8B5CF6", ink: "#5B21B6" },
  arduino: { from: "#CCFBF1", to: "#99F6E4", accent: "#14B8A6", ink: "#115E59" },
  fpga: { from: "#FEF3C7", to: "#FDE68A", accent: "#F59E0B", ink: "#92400E" },
  riscv: { from: "#D1FAE5", to: "#A7F3D0", accent: "#10B981", ink: "#065F46" },
  esp8266: { from: "#E0F2FE", to: "#BAE6FD", accent: "#0EA5E9", ink: "#075985" },
  avr: { from: "#FFE4E6", to: "#FECDD3", accent: "#F43F5E", ink: "#9F1239" },
  nrf51: { from: "#EDE9FE", to: "#DDD6FE", accent: "#8B5CF6", ink: "#5B21B6" },
  teensy: { from: "#FEF3C7", to: "#FDE68A", accent: "#D97706", ink: "#92400E" },
  samd: { from: "#E0E7FF", to: "#C7D2FE", accent: "#6366F1", ink: "#3730A3" },
  allwinner: { from: "#ECFCCB", to: "#D9F99D", accent: "#84CC16", ink: "#3F6212" },
  cellular: { from: "#E0F2FE", to: "#BAE6FD", accent: "#0369A1", ink: "#0C4A6E" },
};

export const STONE_BANNER: ChipBanner = { from: "#F5F5F4", to: "#E7E5E4", accent: "#78716C", ink: "#44403C" };
export const SLATE_BANNER: ChipBanner = { from: "#F1F5F9", to: "#E2E8F0", accent: "#64748B", ink: "#334155" };

export const CHIP_ORDER = Object.keys(CHIP_LABELS);

export function chipLabel(id: string) {
  return CHIP_LABELS[id] || id;
}

export function chipShortLabel(id: string) {
  return CHIP_SHORT_LABELS[id] || chipLabel(id);
}

export function chipColor(id: string) {
  return CHIP_COLORS[id] || "#57534E";
}

export function chipBanner(project: Pick<Project, "mcu" | "domain">): ChipBanner {
  if (project.mcu && CHIP_BANNERS[project.mcu]) return CHIP_BANNERS[project.mcu];
  return project.domain === "Software" ? SLATE_BANNER : STONE_BANNER;
}

export function chipBannerLabel(project: Pick<Project, "mcu" | "domain">) {
  if (project.mcu) return chipShortLabel(project.mcu);
  return project.domain === "Software" ? "Software" : "General HW";
}

export function liveChipFamilies(projects: Project[], fallback: ChipFamily[] = [], countFrom: Project[] = projects): ChipFamily[] {
  if (!projects.length) return fallback;
  return CHIP_ORDER.map((id) => ({
    id,
    label: chipLabel(id),
    color: chipColor(id),
    count: countFrom.filter((project) => (project.chips || []).includes(id)).length,
  })).filter((family) => projects.some((project) => (project.chips || []).includes(family.id)));
}

export function projectHasChip(project: Project, chip: string) {
  if (!chip) return true;
  return (project.chips || []).includes(chip) || project.mcu === chip;
}

// Pinned lead cards (2026-12-22 daily hot picks, hottest first), then MITNC-1.0.
const PINNED_LEAD_IDS = [
  "github-earthtojake-text-to-cad",
  "github-jonathanmuller-nomodem",
  "github-twotoz-c5vrx",
  "github-mediacutlet-pocket-tank",
  "github-m-abozaid-airusb",
  // AlreadyBuild Original flagship (2026-12-22): DIY desktop PCB printer BOM, right after the daily hot picks.
  "alreadybuild-diy-pcb-printer",
  "github-the-shop-mitnc",
];

export function showcaseChipOrder(projects: Project[]) {
  const buckets = new Map<string, Project[]>();
  const rest: Project[] = [];
  for (const project of projects) {
    if (project.mcu && CHIP_BANNERS[project.mcu]) {
      const list = buckets.get(project.mcu) || [];
      list.push(project);
      buckets.set(project.mcu, list);
    } else {
      rest.push(project);
    }
  }
  const mixed: Project[] = [];
  const seenCats = new Set<string>();
  let added = true;
  while (added) {
    added = false;
    for (const id of CHIP_ORDER) {
      const bucket = buckets.get(id);
      if (!bucket?.length) continue;
      const fresh = bucket.findIndex((project) => project.use_case && !seenCats.has(project.use_case));
      const next = fresh >= 0 ? bucket.splice(fresh, 1)[0] : bucket.shift();
      if (!next) continue;
      if (next.use_case) seenCats.add(next.use_case);
      mixed.push(next);
      added = true;
    }
  }
  const ordered = [...mixed, ...rest];
  // Pinned lead card (2026-12-22, Max): MITNC-1.0 shows first on the homepage.
  const lead = PINNED_LEAD_IDS.map((id) => ordered.find((project) => project.id === id)).filter(
    (project): project is Project => Boolean(project),
  );
  const leadIds = new Set(lead.map((project) => project.id));
  return [...lead, ...ordered.filter((project) => !leadIds.has(project.id))];
}
