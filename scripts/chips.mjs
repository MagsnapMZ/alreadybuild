export const CHIP_FAMILIES = [
  { id: "stm32", label: "STM32", pattern: /\bstm32[a-z0-9]*\b|\bstmicro\b|\bstm8\b/i },
  { id: "esp32", label: "ESP32", pattern: /\besp-?32[a-z0-9]*\b|\besp32[a-z0-9-]*\b/i },
  { id: "rp2040", label: "RP2040 / Pi", pattern: /\brp2040\b|\brp2350\b|\bpico(?:-sdk)?\b|\braspberry[\s-]?pi\b|\b树莓派\b/i },
  { id: "nrf52", label: "nRF52", pattern: /\bnrf52[0-9]*\b|\bnrf528(?:32|40)\b/i },
  { id: "arduino", label: "Arduino", pattern: /\barduino(?:-[a-z0-9]+)?\b/i },
  { id: "fpga", label: "FPGA", pattern: /\bfpga\b|\bxilinx\b|\bgowin\b|\becp5\b|\bice40\b|\bartix\b|\bspartan\b|\bzynq\b|\blattice\b/i },
  { id: "riscv", label: "RISC-V / CH32", pattern: /\brisc-?v\b|\bch32[a-z0-9]*\b|\bch582\b|\bk210\b|\bgd32v[a-z0-9]*\b|\bbl616\b|\bbl602\b|\bbouffalo\b/i },
  { id: "esp8266", label: "ESP8266", pattern: /\besp-?8266\b/i },
  { id: "avr", label: "AVR", pattern: /\bavr\b|\batmega[0-9]*\b|\battiny[0-9]*\b|\batmel\b/i },
  { id: "nrf51", label: "nRF51", pattern: /\bnrf51[0-9]*\b/i },
  { id: "teensy", label: "Teensy", pattern: /\bteensy\b/i },
  { id: "samd", label: "SAMD", pattern: /\bsamd(?:21|51)?\b/i },
  { id: "allwinner", label: "Allwinner", pattern: /\ballwinner\b|\bt113(?:-s3)?\b/i },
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
    count: projects.filter((project) => (project.chips || []).includes(family.id)).length,
  })).filter((family) => family.count > 0);
}

export function chipLabel(id) {
  return CHIP_FAMILIES.find((family) => family.id === id)?.label || id;
}
