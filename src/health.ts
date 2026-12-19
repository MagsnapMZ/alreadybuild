import type { Project, Reproducibility } from "./types";

export const DISCLAIMER = "Not listed ≠ doesn't exist / 未收录不代表不存在";

export const REPRO_LABELS: Record<Reproducibility, string> = {
  verified_build: "Verified Build",
  schematics_only: "Schematics Only",
  active: "Active",
  archived: "Archived",
};

export type OverlapLevel = "none" | "low" | "moderate" | "high";

export function overlapLevel(count: number): OverlapLevel {
  if (count <= 0) return "none";
  if (count <= 2) return "low";
  if (count <= 7) return "moderate";
  return "high";
}

export function overlapLabel(level: OverlapLevel) {
  if (level === "none") return "No AB overlap";
  if (level === "low") return "Low overlap";
  if (level === "moderate") return "Moderate overlap";
  return "High overlap";
}

export function needsDisclaimer(count: number) {
  return count <= 2;
}

export function closestProjects(projects: Project[], limit = 3) {
  return projects.slice(0, limit);
}
