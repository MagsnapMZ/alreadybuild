/** License helpers shared by the inquiry API tests and (via duplicate TS) the UI. */

const NC_RE =
  /\b(?:cc[\s-]*)?by[\s-]*nc(?:[\s-]*sa|[\s-]*nd)?\b|non[\s-]*commercial|noncommercial|polyform\s+noncommercial|\bnc[\s-]*sa\b|\bnc[\s-]*nd\b/i;

export function isNonCommercialLicense(license) {
  return NC_RE.test(String(license || ""));
}

/**
 * "nc" — original files are non-commercial; inquiry is sourcing/consultation only.
 * "check" — commercial use is not cleared; still show a license caution.
 * null — no extra notice.
 */
export function licenseNoticeKind(project = {}) {
  if (isNonCommercialLicense(project.license)) return "nc";
  if (project.commercial_ok === false) return "check";
  return null;
}

export function isHardwareProject(project = {}) {
  return project.domain === "Hardware" || project.domain === "Hybrid";
}
