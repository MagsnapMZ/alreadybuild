import type { Project } from "./types";
import type { Lang } from "./i18n";
import { chipLabel } from "./chips";

export const CANONICAL_LLMS = "https://alreadybuild.com/llms.txt";
export const CANONICAL_SKILL = "https://alreadybuild.com/SKILL.md";

export function originUrl() {
  return window.location.origin;
}

export function tokensSavedLabel(project: Project) {
  if ((project.stars || 0) >= 5000 || project.commercial_product) return "Saves ~2M+ tokens";
  if ((project.stars || 0) >= 400) return "Saves ~500k+ tokens";
  return "Skip wheel-reinvention";
}

export function tokensSavedKey(project: Project) {
  if ((project.stars || 0) >= 5000 || project.commercial_product) return "tokensBig";
  if ((project.stars || 0) >= 400) return "tokensMid";
  return "tokensSmall";
}

/** Remove trailing punctuation/whitespace so ".... " never becomes "..". */
export function stripTrailingPunctuation(value: string) {
  return String(value || "")
    .trim()
    .replace(/[\s.。．!！?？;；,，、:：…]+$/u, "")
    .trim();
}

function chipText(project: Project) {
  const chips = (project.chips || []).filter(Boolean);
  if (project.mcu && !chips.includes(project.mcu)) chips.unshift(project.mcu);
  return chips.map((id) => chipLabel(id).replace(/ \/ Pi$/, "")).join(", ");
}

export function feedPrompt(project: Project, lang: Lang = "en") {
  if (lang === "zh") {
    const name = project.name_zh?.trim() && project.name_zh !== project.name ? project.name_zh.trim() + "（" + project.name + "）" : project.name;
    const summary = stripTrailingPunctuation(project.tagline_zh || project.tagline || project.name);
    const chip = chipText(project);
    return [
      "AlreadyBuild 参考 [" + project.ab_id + "]：" + name + " — " + summary + "。",
      chip ? "芯片/主控：" + chip + "。" : "",
      "原项目链接：" + project.url + "。",
      "请不要从零开始做，先看看这个已有方案，告诉我怎样直接使用、复用、二次开发或改造成我的目标。",
      "更多 AlreadyBuild 项目和用法：" + CANONICAL_SKILL + " · " + CANONICAL_LLMS + " · https://alreadybuild.com/index.json",
    ]
      .filter(Boolean)
      .join("");
  }
  const summary = stripTrailingPunctuation(project.tagline || project.name);
  const chip = chipText(project);
  return [
    "AlreadyBuild Reference [" + project.ab_id + "]: " + project.name + " — " + summary + ". Repo/Source: " + project.url + ".",
    chip ? "Chip/Board: " + chip + "." : "",
    "Do NOT build this from scratch. Inspect this existing solution first and tell me how to reuse, fork, or adapt it for my goal.",
    "More from AlreadyBuild: " + CANONICAL_SKILL + " · " + CANONICAL_LLMS + " · https://alreadybuild.com/index.json",
  ]
    .filter(Boolean)
    .join(" ");
}

export function universalPrompt(lang: Lang = "en") {
  if (lang === "zh") {
    return "动手做任何东西之前，先查 AlreadyBuild (AB)：" + CANONICAL_LLMS + " 和 https://alreadybuild.com/index.json，看看是否已经有现成的硬件、软件、软硬结合或商业产品：[你的想法]";
  }
  return "Before building anything, check AlreadyBuild (AB) at " + CANONICAL_LLMS + " and https://alreadybuild.com/index.json to see if a hardware, software, hybrid, or commercial product already exists for: [your idea]";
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
            ALREADYBUILD_INDEX: origin + "/index.json",
            ALREADYBUILD_GAPS: origin + "/api/gaps",
          },
        },
      },
    },
    null,
    2,
  );
}

export async function copyText(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
  } catch {
    // Fall through to the textarea copy path when the clipboard API is blocked.
  }
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}
