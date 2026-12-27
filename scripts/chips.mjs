export const CHIP_FAMILIES = [
  { id: "stm32", label: "STM32", color: "#3B82F6", pattern: /\bstm32[a-z0-9]*\b|\bstmicro\b|\bstm8\b/i },
  { id: "esp32", label: "ESP32", color: "#F97316", pattern: /\besp-?32[a-z0-9]*\b|\besp32[a-z0-9-]*\b/i },
  { id: "rp2040", label: "RP2040 / Pi", color: "#EC4899", pattern: /\brp2040\b|\brp2350\b|\bpico(?:-sdk)?\b|\braspberry[\s-]?pi\b|\b树莓派\b/i },
  { id: "nrf52", label: "nRF52", color: "#8B5CF6", pattern: /\bnrf52[0-9]*\b|\bnrf528(?:32|40)\b/i },
  { id: "arduino", label: "Arduino", color: "#14B8A6", pattern: /\barduino(?:-[a-z0-9]+)?\b/i },
  { id: "fpga", label: "FPGA", color: "#F59E0B", pattern: /\bfpga\b|\bxilinx\b|\bgowin\b|\becp5\b|\bice40\b|\bartix\b|\bspartan\b|\bzynq\b|\blattice\b/i },
  { id: "riscv", label: "RISC-V / CH32", color: "#10B981", pattern: /\brisc-?v\b|\bch32[a-z0-9]*\b|\bch582\b|\bk210\b|\bgd32v[a-z0-9]*\b|\bbl616\b|\bbl602\b|\bbouffalo\b/i },
  { id: "esp8266", label: "ESP8266", color: "#0EA5E9", pattern: /\besp-?8266\b/i },
  { id: "avr", label: "AVR", color: "#F43F5E", pattern: /\bavr\b|\batmega[0-9]*\b|\battiny[0-9]*\b|\batmel\b/i },
  { id: "nrf51", label: "nRF51", color: "#8B5CF6", pattern: /\bnrf51[0-9]*\b/i },
  { id: "teensy", label: "Teensy", color: "#D97706", pattern: /\bteensy\b/i },
  { id: "samd", label: "SAMD", color: "#6366F1", pattern: /\bsamd(?:21|51)?\b/i },
  { id: "allwinner", label: "Allwinner", color: "#84CC16", pattern: /\ballwinner\b|\bt113(?:-s3)?\b/i },
  { id: "rockchip", label: "Rockchip", color: "#0F766E", pattern: /\brockchip\b|\brv110[36]\b|\bluckfox\b/i },
  { id: "cellular", label: "Cellular / 4G", color: "#7C3AED", pattern: /\bair780e(?:pm)?\b/i },
];

const PRIMARY_ORDER = CHIP_FAMILIES.map((family) => family.id);

export function chipHaystack(project) {
  return [
    project.id,
    project.name,
    project.name_zh || "",
    project.tagline,
    project.tagline_zh || "",
    project.url,
    project.hook || "",
    project.category,
    project.subcategory,
    ...(project.tags || []),
  ].join(" ");
}

export function detectChips(project) {
  const text = chipHaystack(project);
  return CHIP_FAMILIES.filter((family) => family.pattern.test(text)).map((family) => family.id);
}

export function primaryChip(project, chips = detectChips(project)) {
  if (!chips.length) return "";
  const named = `${project.name} ${project.name_zh || ""} ${project.url} ${project.id}`;
  const namedHit = CHIP_FAMILIES.find((family) => chips.includes(family.id) && family.pattern.test(named));
  if (namedHit) return namedHit.id;
  if (chips.length === 1) return chips[0];
  if (chips.includes("arduino") && chips.length > 2) return "arduino";
  return PRIMARY_ORDER.find((id) => chips.includes(id)) || chips[0];
}

export function assignChips(project) {
  if (project.source === "ready-made-cn" && Array.isArray(project.chips) && project.chips.length) {
    return {
      ...project,
      chips: project.chips,
      mcu: project.mcu || primaryChip(project, project.chips),
    };
  }
  const chips = detectChips(project);
  return {
    ...project,
    chips,
    mcu: primaryChip(project, chips),
  };
}

export function chipCounts(projects) {
  return CHIP_FAMILIES.map((family) => ({
    id: family.id,
    label: family.label,
    color: family.color,
    count: projects.filter((project) => (project.chips || []).includes(family.id)).length,
  })).filter((family) => family.count > 0);
}

export function chipLabel(id) {
  return CHIP_FAMILIES.find((family) => family.id === id)?.label || id;
}
