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

export const CHIP_ORDER = Object.keys(CHIP_LABELS);

export function chipLabel(id: string) {
  return CHIP_LABELS[id] || id;
}

export function liveChipFamilies(projects: Project[], fallback: ChipFamily[] = []): ChipFamily[] {
  if (!projects.length) return fallback;
  return CHIP_ORDER.map((id) => ({
    id,
    label: chipLabel(id),
    count: projects.filter((project) => (project.chips || []).includes(id)).length,
  })).filter((family) => family.count > 0);
}

export function projectHasChip(project: Project, chip: string) {
  if (!chip) return true;
  return (project.chips || []).includes(chip) || project.mcu === chip;
}
