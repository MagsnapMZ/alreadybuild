// Shared by discovery builds, price polls and request handlers.
const references = new Set([
  "github-griffotron-fliptrack",
  "github-ren0x1-deskbuddy",
  "github-keralots-animatedpixelclock",
  "github-the-shop-mitnc",
  "github-mindpaw",
]);

export function isReference(id) {
  const key = typeof id === "string" ? id.trim().toLowerCase() : "";
  return references.has(key) || key.startsWith("ready-");
}
