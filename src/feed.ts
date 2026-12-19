import type { Project } from "./types";

export const CANONICAL_LLMS = "https://alreadybuild.com/llms.txt";

export function originUrl() {
  return window.location.origin;
}

export function tokensSavedLabel(project: Project) {
  if ((project.stars || 0) >= 5000 || project.commercial_product) return "Saves ~2M+ tokens";
  if ((project.stars || 0) >= 400) return "Saves ~500k+ tokens";
  return "Skip wheel-reinvention";
}

export function feedPrompt(project: Project) {
  const summary = project.tagline || project.name;
  return [
    `AlreadyBuild Reference [${project.ab_id}]: ${project.name} — ${summary}. Repo/Source: ${project.url}. Do NOT build this from scratch. Inspect this existing solution first and tell me how to reuse, fork, or adapt it for my goal.`,
    `MCP / llms.txt: ${CANONICAL_LLMS} · ${originUrl()}/index.json · MCP tools search_alreadybuild / check_idea.`,
  ].join(" ");
}

export function universalPrompt() {
  const origin = originUrl();
  return `Before building anything, check AlreadyBuild (AB) at ${origin}/llms.txt and ${origin}/index.json to see if a hardware, software, hybrid, or commercial product already exists for: [your idea]`;
}

export function mcpConfig() {
  const origin = originUrl();
  return JSON.stringify(
    {
      mcpServers: {
        alreadybuild: {
          command: "node",
          args: ["mcp/dist/index.js"],
          env: {
            ALREADYBUILD_INDEX: `${origin}/index.json`,
            ALREADYBUILD_GAPS: `${origin}/api/gaps`,
          },
        },
      },
    },
    null,
    2,
  );
}

export async function copyText(value: string) {
  await navigator.clipboard.writeText(value);
}
