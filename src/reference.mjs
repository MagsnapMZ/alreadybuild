// The legacy price poll receives only an ID. Use the same policy for built feeds.
const references = new Set([
  "github-griffotron-fliptrack",
  "github-ren0x1-deskbuddy",
  "github-keralots-animatedpixelclock",
  "github-the-shop-mitnc",
  "github-mindpaw",
]);

export function isReference(id) {
  return references.has(id) || id.startsWith("ready-");
}
