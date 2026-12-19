import type { Project, UseCaseFamily } from "./types";

export const USE_CASES: Array<Omit<UseCaseFamily, "count">> = [
  { id: "comms-rf", label: "Comms & RF", label_zh: "通讯" },
  { id: "music-audio", label: "Music & Audio", label_zh: "音乐 / 音频" },
  { id: "gaming", label: "Gaming & Entertainment", label_zh: "娱乐 / 游戏" },
  { id: "robotics-drones", label: "Robotics & Drones", label_zh: "机器人 / 无人机" },
  { id: "smart-home", label: "Smart Home & IoT", label_zh: "智能家居" },
  { id: "tools-instruments", label: "Tools & Instruments", label_zh: "工具 / 仪器" },
  { id: "displays-wearables", label: "Displays & Wearables", label_zh: "显示 / 穿戴" },
  { id: "ai-vision", label: "AI & Vision", label_zh: "AI / 视觉" },
  { id: "software-devtools", label: "Software & DevTools", label_zh: "软件 / 开发工具" },
];

export const USE_CASE_ORDER = USE_CASES.map((item) => item.id);

export const USE_CASE_COLORS: Record<string, { wash: string; accent: string; ink: string }> = {
  "comms-rf": { wash: "#BAE6FD", accent: "#0284C7", ink: "#075985" },
  "music-audio": { wash: "#F5D0FE", accent: "#C026D3", ink: "#86198F" },
  gaming: { wash: "#FECDD3", accent: "#E11D48", ink: "#9F1239" },
  "robotics-drones": { wash: "#C7D2FE", accent: "#4F46E5", ink: "#3730A3" },
  "smart-home": { wash: "#BBF7D0", accent: "#16A34A", ink: "#166534" },
  "tools-instruments": { wash: "#FDE68A", accent: "#D97706", ink: "#92400E" },
  "displays-wearables": { wash: "#A5F3FC", accent: "#0891B2", ink: "#155E75" },
  "ai-vision": { wash: "#DDD6FE", accent: "#7C3AED", ink: "#5B21B6" },
  "software-devtools": { wash: "#E2E8F0", accent: "#475569", ink: "#334155" },
};

export function useCaseColor(id: string) {
  return USE_CASE_COLORS[id] || USE_CASE_COLORS["software-devtools"];
}

export function useCaseLabel(id: string) {
  return USE_CASES.find((item) => item.id === id)?.label || id;
}

export function useCaseLabelZh(id: string) {
  return USE_CASES.find((item) => item.id === id)?.label_zh || "";
}

export function liveUseCases(projects: Project[], fallback: UseCaseFamily[] = [], countFrom: Project[] = projects): UseCaseFamily[] {
  if (!projects.length) return fallback;
  return USE_CASES.map((family) => ({
    ...family,
    count: countFrom.filter((project) => project.use_case === family.id).length,
  })).filter((family) => projects.some((project) => project.use_case === family.id));
}

export function projectHasUseCase(project: Project, useCase: string) {
  if (!useCase) return true;
  return project.use_case === useCase;
}
