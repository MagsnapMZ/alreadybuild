// Public, human-reviewed evidence only. Never put supplier or order data here.
// Key by project ID. Each entry needs the exact upstream URL, version, test,
// ISO date and an HTTPS report describing the results on physical hardware.
// The review concerns reproducibility only. It does not authorize sales.
const reviewedBuilds = new Map();

export function physical(project) {
  return project.domain === "Hardware" || project.domain === "Hybrid";
}

export function buildReview(project) {
  const proof = reviewedBuilds.get(project.id);
  if (!proof || proof.source !== project.url || !proof.version?.trim() ||
      !proof.test?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(proof.date || "") ||
      proof.date > new Date().toISOString().slice(0, 10) ||
      !Number.isFinite(Date.parse(proof.date)) ||
      new Date(proof.date).toISOString().slice(0, 10) !== proof.date ||
      !URL.canParse(proof.report) || new URL(proof.report).protocol !== "https:") return null;
  return proof;
}

export function gateBuild(project) {
  if (!physical(project)) return project;
  const result = { ...project };
  // A crawl cannot issue a test report or silently promote a project.
  delete result.build_review;
  const review = buildReview(project);
  if (review) {
    result.build_review = review;
    result.reproducibility_status = "verified_build";
  } else if (result.reproducibility_status === "verified_build") {
    result.reproducibility_status = "active";
  }
  return result;
}
