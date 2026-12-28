import { gateBuild } from "./build-review.mjs";
import { applyReviewedLicense } from "./source-licenses.mjs";

// This schema travels with the public repository, web index and AI client.
// A new nested field requires an explicit public schema before it can ship.
const fields = new Set((
  "id ab_id name name_zh tagline tagline_zh url source domain category subcategory tags " +
  "pricing license commercial_ok deliverables stars updated_at featured hook verified_at " +
  "source_id access commercial_product source_language reproducibility_status chips mcu " +
  "use_case use_case_label difficulty author ab_shop_sku"
).split(" "));
const lists = new Set(["tags", "deliverables", "chips"]);

const boardReferences = new Map([
  ["ready-nucleo-f446re", "https://www.st.com/en/evaluation-tools/nucleo-f446re.html"],
  ["ready-nucleo-g071rb", "https://www.st.com/en/evaluation-tools/nucleo-g071rb.html"],
]);

export function publicProject(raw) {
  const out = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!fields.has(key) || value === undefined) continue;
    if (lists.has(key)) {
      if (!Array.isArray(value) || value.some(v => typeof v !== "string")) throw Error("Invalid list: " + key);
    } else if (value !== null && typeof value === "object") {
      throw Error("Unexpected object: " + key);
    }
    out[key] = value;
  }
  if (out.source === "ready-made-cn") {
    // A third-party product listing is neither a license grant nor stock.
    out.commercial_ok = false;
    out.tags = (out.tags || []).filter(t => t.toLowerCase() !== "taobao");
    out.deliverables = (out.deliverables || []).filter(t => t !== "buyable_kit");
    if (boardReferences.has(out.id)) out.url = boardReferences.get(out.id);
  }
  // Keep the feature aligned with the creator's documented prototype when
  // older snapshots supply flight information or split-flap tags.
  if (out.id === "github-griffotron-fliptrack" && out.url === "https://github.com/griffotron/FlipTrack") {
    out.tagline = "A clock and message board with moving pixels. FlipTrack uses one stepper motor, nine solenoids and an ESP32-S3. The prototype has a partial parts list.";
    out.hook = out.tagline;
    out.tagline_zh = "把时间和短消息显示在会翻动的像素上。一个步进电机和九个电磁铁由 ESP32-S3 控制。作者公开了原型，零件清单尚不完整。";
    out.tags = ["fliptrack", "mechanical display", "flip pixel clock", "message board", "翻点钟", "机械显示器", "solenoid", "stepper", "ESP32-S3"];
  }
  // MITNC is a conditional license, not standard MIT. Require a scope check.
  if (/^MITNC\b/i.test(out.license)) out.commercial_ok = false;
  // Only the curated review map can add a physical report.
  return gateBuild(applyReviewedLicense(out));
}

// The collector has no feed for curated board references.
export function includeBoards(fresh, previous) {
  const seen = new Set(fresh.map(p => p.id));
  return fresh.concat(previous.filter(p => p.source === "ready-made-cn" && !seen.has(p.id)));
}
