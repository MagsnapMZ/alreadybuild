import { physical, buildReview } from "./build-review.mjs";
import { assignChips } from "./chips.mjs";
import { assignUseCase } from "./usecases.mjs";

const GENERIC_GLOSSARY = [
  ["四足机器人", "quadruped robot"],
  ["机器狗", "robot dog"],
  ["机械臂", "robot arm"],
  ["无人机", "drone"],
  ["飞控", "flight controller"],
  ["智能家居", "smart home"],
  ["合成器", "synthesizer"],
  ["开发板", "development board"],
  ["数控电源", "digital power supply"],
  ["3D打印", "3D printing"],
  ["迷你", "mini"],
  ["开源", "open-source"],
];

export function hasChinese(value) {
  return /[\u4e00-\u9fff]/.test(String(value || ""));
}

export function detectLanguage(value) {
  const text = String(value || "");
  const zh = hasChinese(text);
  const en = /[A-Za-z]/.test(text);
  if (zh && en) return "bilingual";
  if (zh) return "zh";
  return "en";
}

export function glossaryTranslate(text) {
  let out = String(text || "");
  for (const [zh, en] of GENERIC_GLOSSARY) out = out.split(zh).join(en);
  return out.replace(/\s+/g, " ").trim();
}

export function reproducibilityStatus(project, now = Date.now()) {
  if (physical(project) && buildReview(project)) return "verified_build";
  if (!physical(project) && project.source === "official") return "verified_build";
  const updated = Date.parse(project.updated_at || "");
  const ageDays = Number.isNaN(updated) ? 0 : (now - updated) / 86400000;
  if (ageDays > 730) return "archived";
  const deliverables = new Set(project.deliverables || []);
  const buildable =
    deliverables.has("code") || deliverables.has("firmware") || deliverables.has("buyable_kit");
  const schematics = deliverables.has("pcb_bom") || deliverables.has("cad_3d");
  if (schematics && !buildable) return "schematics_only";
  if (!physical(project) && buildable && ageDays <= 540) return "verified_build";
  return "active";
}

export function enrichProject(project, translations = {}) {
  const translated = translations[project.id];
  const chineseOrigin = project.source === "oshwhub" || hasChinese(project.name) || hasChinese(project.tagline);
  const nameZh = project.name_zh || (chineseOrigin ? project.name : "");
  const taglineZh = project.tagline_zh || (chineseOrigin ? project.tagline : project.tagline_zh);
  const name = translated?.name || (chineseOrigin && hasChinese(project.name) ? glossaryTranslate(project.name) : project.name);
  const tagline =
    translated?.tagline ||
    (chineseOrigin && hasChinese(project.tagline)
      ? glossaryTranslate(project.tagline)
      : project.tagline);
  const sourceLanguage = chineseOrigin ? (hasChinese(name) ? "zh" : "bilingual") : detectLanguage(`${project.name} ${project.tagline}`);
  const tagged = assignUseCase(
    assignChips({
      ...project,
      name,
      name_zh: nameZh || undefined,
      tagline,
      tagline_zh: taglineZh || project.tagline_zh,
    }),
  );
  return {
    ...project,
    name,
    name_zh: nameZh || undefined,
    tagline,
    tagline_zh: taglineZh || project.tagline_zh,
    source_language: sourceLanguage,
    reproducibility_status: reproducibilityStatus(project),
    hook: chineseOrigin && hasChinese(project.hook) ? tagline : project.hook,
    chips: tagged.chips,
    mcu: tagged.mcu,
    use_case: tagged.use_case,
    use_case_label: tagged.use_case_label,
  };
}

export const REPRO_LABELS = {
  verified_build: "Verified Build",
  schematics_only: "Schematics Only",
  active: "Active",
  archived: "Archived",
};
