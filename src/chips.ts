import type { ChipFamily, Project } from "./types";

export const CHIP_LABELS: Record<string, string> = {
  stm32: "STM32",
  esp32: "ESP32",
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
};

export const CHIP_COLORS: Record<string, string> = {
  stm32: "#2563EB",
  esp32: "#EA580C",
  rp2040: "#DB2777",
  nrf52: "#7C3AED",
  arduino: "#0D9488",
  fpga: "#D97706",
  riscv: "#059669",
  esp8266: "#0284C7",
  avr: "#E11D48",
  nrf51: "#4F46E5",
  teensy: "#A16207",
  samd: "#64748B",
  allwinner: "#0F766E",
};

export const CHIP_ORDER = Object.keys(CHIP_LABELS);

export function chipLabel(id: string) {
  return CHIP_LABELS[id] || id;
}

export function chipColor(id: string) {
  return CHIP_COLORS[id] || "#64748B";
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
