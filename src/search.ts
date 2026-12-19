import type { Project } from "./types";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFKC");
}

function tokens(query: string) {
  return normalize(query)
    .split(/[\s,，。.!？?、/|+]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function haystack(project: Project) {
  return normalize(
    [
      project.ab_id || "",
      project.id,
      project.name,
      project.name_zh || "",
      project.tagline,
      project.tagline_zh,
      project.category,
      project.subcategory,
      project.domain,
      project.pricing,
      project.access,
      project.license,
      project.source,
      ...(project.tags || []),
      ...(project.chips || []),
      project.mcu || "",
      project.use_case || "",
      project.use_case_label || "",
    ].join(" "),
  );
}

export function scoreProject(project: Project, query: string) {
  const q = normalize(query.trim());
  if (!q) return 1;
  const text = haystack(project);
  const parts = tokens(q);
  if (!parts.every((part) => text.includes(part))) return 0;
  let score = 1;
  if (normalize(project.name).includes(q) || normalize(project.name_zh || "").includes(q)) score += 8;
  if (project.tags.some((tag) => normalize(tag).includes(q))) score += 4;
  if (normalize(project.tagline_zh).includes(q) || normalize(project.tagline).includes(q)) score += 3;
  if (normalize(project.category).includes(q) || normalize(project.subcategory).includes(q)) score += 2;
  score += Math.min(3, Math.log10((project.stars || 0) + 1));
  return score;
}

export function searchProjects(projects: Project[], query: string) {
  if (!query.trim()) return projects;
  return projects
    .map((project) => ({ project, score: scoreProject(project, query) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || b.project.stars - a.project.stars)
    .map((row) => row.project);
}
