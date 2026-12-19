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
