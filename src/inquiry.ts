import type { Project } from "./types";

const NC_RE =
  /\b(?:cc[\s-]*)?by[\s-]*nc(?:[\s-]*sa|[\s-]*nd)?\b|non[\s-]*commercial|noncommercial|polyform\s+noncommercial|\bnc[\s-]*sa\b|\bnc[\s-]*nd\b/i;

export type InquiryRequestType = "preorder_kit" | "custom_mod" | "build_scratch";
export type LicenseNoticeKind = "nc" | "check" | null;

export function isNonCommercialLicense(license: string | undefined) {
  return NC_RE.test(String(license || ""));
}

export function licenseNoticeKind(project: Pick<Project, "license" | "commercial_ok">): LicenseNoticeKind {
  if (isNonCommercialLicense(project.license)) return "nc";
  if (project.commercial_ok === false) return "check";
  return null;
}

export function isHardwareProject(project: Pick<Project, "domain"> & { ready_made?: unknown; source?: string }) {
  return (
    project.domain === "Hardware" ||
    project.domain === "Hybrid" ||
    Boolean(project.ready_made) ||
    project.source === "ready-made-cn"
  );
}

export function isValidInquiryEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidInquiryQuantity(quantity: number) {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= 9999;
}
