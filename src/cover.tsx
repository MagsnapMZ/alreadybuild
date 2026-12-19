import { useState } from "react";
import { chipBanner, chipBannerLabel } from "./chips";
import type { Project } from "./types";
import { useCaseColor, useCaseLabel } from "./usecases";

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "AB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function wrapLabel(value: string, max = 14) {
  if (value.length <= max) return [value];
  const words = value.split(/\s+/);
  if (words.length === 1) return [value];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function formatStars(value: number) {
  if (!value) return "No stars yet";
  if (value >= 1000) return `★ ${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `★ ${value}`;
}

function SplitCover({ project }: { project: Project }) {
  const chip = chipBanner(project);
  const category = useCaseColor(project.use_case || "software-devtools");
  const chipName = chipBannerLabel(project);
  const categoryName = project.use_case_label || useCaseLabel(project.use_case || "") || project.category;
  const categoryLines = wrapLabel(categoryName, 13);
  const chipLines = wrapLabel(chipName, 11);

  return (
    <svg className="cover-svg" viewBox="0 0 640 400" role="img" aria-label={`${project.name} split color banner`}>
      <defs>
        <pattern id={`grid-left-${project.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke={chip.accent} strokeOpacity="0.22" strokeWidth="1" />
        </pattern>
        <pattern id={`grid-right-${project.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke={category.accent} strokeOpacity="0.2" strokeWidth="1" />
        </pattern>
        <linearGradient id={`left-${project.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={chip.from} />
          <stop offset="100%" stopColor={chip.to} />
        </linearGradient>
        <linearGradient id={`right-${project.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={category.wash} />
          <stop offset="100%" stopColor={category.wash} stopOpacity="0.82" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="400" fill={`url(#left-${project.id})`} />
      <rect x="0" y="0" width="320" height="400" fill={`url(#grid-left-${project.id})`} />
      <rect x="320" y="0" width="320" height="400" fill={`url(#right-${project.id})`} />
      <rect x="320" y="0" width="320" height="400" fill={`url(#grid-right-${project.id})`} />
      <rect x="318" y="0" width="4" height="400" fill="#ffffff" fillOpacity="0.92" />

      <text x="28" y="48" fill={chip.accent} fontFamily="IBM Plex Mono, monospace" fontSize="14" fontWeight="600" letterSpacing="1.2">
        BOARD / CHIP
      </text>
      {chipLines.map((line, index) => (
        <text
          key={line}
          x="28"
          y={108 + index * 38}
          fill={chip.ink}
          fontFamily="IBM Plex Sans, sans-serif"
          fontSize="32"
          fontWeight="700"
        >
          {line}
        </text>
      ))}
      <text x="28" y="352" fill={chip.ink} fontFamily="IBM Plex Mono, monospace" fontSize="15" opacity="0.78">
        {project.domain}
      </text>

      <text x="448" y="48" fill={category.accent} fontFamily="IBM Plex Mono, monospace" fontSize="14" fontWeight="600" letterSpacing="1.2">
        USE CASE
      </text>
      {categoryLines.map((line, index) => (
        <text
          key={line}
          x="448"
          y={108 + index * 32}
          fill={category.ink}
          fontFamily="IBM Plex Sans, sans-serif"
          fontSize="24"
          fontWeight="700"
        >
          {line}
        </text>
      ))}
      <g transform="translate(448 312)">
        <rect width="156" height="40" rx="20" fill={category.accent} />
        <text x="78" y="26" textAnchor="middle" fill="#fff" fontFamily="IBM Plex Mono, monospace" fontSize="15">
          {formatStars(project.stars)}
        </text>
      </g>

      <g transform="translate(236 150)">
        <rect width="168" height="100" rx="28" fill="#ffffff" fillOpacity="0.94" stroke="#ffffff" strokeWidth="2" />
        <text x="84" y="56" textAnchor="middle" fill="#111827" fontFamily="IBM Plex Sans, sans-serif" fontSize="38" fontWeight="700">
          {initials(project.name)}
        </text>
        <text x="84" y="80" textAnchor="middle" fill="#4B5563" fontFamily="IBM Plex Mono, monospace" fontSize="13">
          {project.ab_id}
        </text>
      </g>
    </svg>
  );
}

export default function Cover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  const image = project.image?.trim();
  const chip = chipBanner(project);
  const category = useCaseColor(project.use_case || "software-devtools");

  if (image && !failed) {
    return (
      <div
        className="cover"
        style={{ background: `linear-gradient(90deg, ${chip.from} 50%, ${category.wash} 50%)` }}
      >
        <img src={image} alt="" onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div
      className="cover"
      style={{ background: `linear-gradient(90deg, ${chip.from} 50%, ${category.wash} 50%)` }}
    >
      <SplitCover project={project} />
    </div>
  );
}
