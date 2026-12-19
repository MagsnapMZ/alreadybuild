import { useState } from "react";
import type { Domain, Project } from "./types";

const DOMAIN_COLOR: Record<Domain, string> = {
  Hardware: "#FF4D00",
  Software: "#2563EB",
  Hybrid: "#059669",
};

function hashId(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function initials(name: string) {
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "AB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function HardwareMark({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="3">
      <rect x="18" y="18" width="44" height="44" rx="6" />
      <path d="M28 18v-8M40 18v-8M52 18v-8M28 62v8M40 62v8M52 62v8M18 28h-8M18 40h-8M18 52h-8M62 28h8M62 40h8M62 52h8" />
      <rect x="30" y="30" width="20" height="20" rx="3" fill={color} stroke="none" opacity="0.9" />
    </g>
  );
}

function SoftwareMark({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
      <rect x="12" y="16" width="56" height="44" rx="6" />
      <path d="M12 28h56" />
      <circle cx="22" cy="22" r="2" fill={color} stroke="none" />
      <circle cx="30" cy="22" r="2" fill={color} stroke="none" />
      <path d="M28 40l-8 8 8 8M52 40l8 8-8 8M44 38l-8 20" />
    </g>
  );
}

function HybridMark({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
      <circle cx="40" cy="40" r="10" />
      <path d="M40 18v8M40 54v8M18 40h8M54 40h8M24 24l6 6M50 50l6 6M56 24l-6 6M24 56l6-6" />
      <rect x="30" y="30" width="20" height="20" rx="3" />
    </g>
  );
}

function SchematicCover({ project }: { project: Project }) {
  const color = project.commercial_product ? "#7C3AED" : DOMAIN_COLOR[project.domain];
  const seed = hashId(project.id);
  const tilt = (seed % 7) - 3;
  const spec = project.stars ? `★ ${project.stars >= 1000 ? `${(project.stars / 1000).toFixed(1)}k` : project.stars}` : project.subcategory;
  const Mark = project.domain === "Hardware" ? HardwareMark : project.domain === "Software" ? SoftwareMark : HybridMark;

  return (
    <svg className="cover-svg" viewBox="0 0 640 400" role="img" aria-label={`${project.name} schematic preview`}>
      <defs>
        <pattern id={`grid-${project.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke={color} strokeOpacity="0.16" strokeWidth="1" />
        </pattern>
        <linearGradient id={`wash-${project.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={color} stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill={`url(#wash-${project.id})`} />
      <rect width="640" height="400" fill={`url(#grid-${project.id})`} />
      <rect x="0" y="0" width="12" height="400" fill={color} />
      <g transform={`translate(48 48) rotate(${tilt} 40 40)`}>
        <Mark color={color} />
      </g>
      <text x="48" y="188" fill="#111827" fontFamily="IBM Plex Sans, sans-serif" fontSize="42" fontWeight="700">
        {initials(project.name)}
      </text>
      <text x="48" y="228" fill="#4B5563" fontFamily="IBM Plex Mono, monospace" fontSize="18">
        {project.category}
      </text>
      <text x="48" y="258" fill={color} fontFamily="IBM Plex Mono, monospace" fontSize="16">
        {project.domain.toUpperCase()} · {project.ab_id}
      </text>
      <g transform="translate(48 292)">
        <rect width="168" height="36" rx="18" fill={color} />
        <text x="84" y="24" textAnchor="middle" fill="#fff" fontFamily="IBM Plex Mono, monospace" fontSize="14">
          {spec}
        </text>
      </g>
      <g transform="translate(430 48)" opacity="0.9">
        <rect width="162" height="92" rx="12" fill="#fff" stroke={color} strokeWidth="2" />
        <text x="81" y="38" textAnchor="middle" fill="#6B7280" fontFamily="IBM Plex Mono, monospace" fontSize="12">
          BLUEPRINT
        </text>
        <text x="81" y="66" textAnchor="middle" fill="#111827" fontFamily="IBM Plex Sans, sans-serif" fontSize="16" fontWeight="600">
          {project.subcategory.slice(0, 16)}
        </text>
      </g>
    </svg>
  );
}

export default function Cover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  const image = project.image?.trim();

  if (image && !failed) {
    return (
      <div className="cover">
        <img src={image} alt="" onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div className="cover">
      <SchematicCover project={project} />
    </div>
  );
}
