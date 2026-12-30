import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isReference } from "../src/reference.mjs";

// Documentation describes an MCU, product family or design. It does not prove a board revision.
const boardReferences = new Map([
  ["ready-stm32f103c8t6-blue-pill", ["https://www.st.com/en/microcontrollers-microprocessors/stm32f103c8.html", "MCU only · 仅芯片"]],
  ["ready-stm32f103zet6-core-board", ["https://www.st.com/en/microcontrollers-microprocessors/stm32f103ze.html", "MCU only · 仅芯片"]],
  ["ready-stm32f407vet6-core-board", ["https://www.st.com/en/microcontrollers-microprocessors/stm32f407ve.html", "MCU only · 仅芯片"]],
  ["ready-stm32f407zgt6-core-board", ["https://www.st.com/en/microcontrollers-microprocessors/stm32f407zg.html", "MCU only · 仅芯片"]],
  ["ready-alientek-explorer-stm32f407", ["https://www.openedv.com/docs/build/html/index.html", "Manufacturer library · 厂商资料库"]],
  ["ready-embedfire-challenger-stm32f407", ["https://doc.embedfire.com/products/link/zh/latest/", "Manufacturer library · 厂商资料库"]],
  ["ready-stm32h750vb-board", ["https://www.st.com/en/microcontrollers-microprocessors/stm32h750vb.html", "MCU only · 仅芯片"]],
  ["ready-nucleo-f446re", ["https://www.st.com/en/evaluation-tools/nucleo-f446re.html", "Model documentation · 型号资料"]],
  ["ready-nucleo-g071rb", ["https://www.st.com/en/evaluation-tools/nucleo-g071rb.html", "Model documentation · 型号资料"]],
  ["ready-esp32-devkit-v1", ["https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html", "Reference design · 参考设计"]],
  ["ready-esp32-s3-n16r8-devkit", ["https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html", "Reference design · 参考设计"]],
  ["ready-esp32-c3-supermini", ["https://documentation.espressif.com/ESP32-C3_Datasheet_en.pdf", "MCU only · 仅芯片"]],
  ["ready-esp32-c6-supermini", ["https://documentation.espressif.com/esp32-c6_dataSheet_en.pdf", "MCU only · 仅芯片"]],
  ["ready-esp8266-nodemcu", ["https://nodemcu.readthedocs.io/en/latest/", "Software only · 仅软件"]],
  ["ready-lichuang-esp32-s3-practical-board", ["https://wiki.lckfb.com/zh-hans/szpi-esp32s3/", "Model documentation · 型号资料"]],
  ["ready-xiaozhi-ai-voice-box-ready-made", ["https://github.com/78/xiaozhi-esp32/blob/main/README.md", "Software only · 仅软件"]],
  ["ready-m5stack-cores3", ["https://docs.m5stack.com/en/core/CoreS3", "Model documentation · 型号资料"]],
  ["ready-seeed-xiao-esp32s3", ["https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/", "Model documentation · 型号资料"]],
  ["ready-seeed-xiao-esp32s3-sense", ["https://wiki.seeedstudio.com/xiao_esp32s3_camera_usage/", "Model documentation · 型号资料"]],
  ["ready-rp2040-zero", ["https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf", "MCU only · 仅芯片"]],
  ["ready-raspberry-pi-pico", ["https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html", "Product family · 产品系列"]],
  ["ready-raspberry-pi-pico-w", ["https://magazine.raspberrypi.com/articles/raspberry-pi-pico-w", "Model documentation · 型号资料"]],
  ["ready-waveshare-rp2040-plus-16mb", ["https://docs.waveshare.com/RP2040-Plus", "Product family · 产品系列"]],
  ["ready-waveshare-rp2040-lcd-0-96", ["https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf", "MCU only · 仅芯片"]],
  ["ready-arduino-uno-r3-compatible", ["https://docs.arduino.cc/hardware/uno-rev3/", "Reference design · 参考设计"]],
  ["ready-arduino-nano-v3-compatible", ["https://docs.arduino.cc/hardware/nano/", "Reference design · 参考设计"]],
  ["ready-arduino-mega-2560-r3-compatible", ["https://docs.arduino.cc/hardware/mega-2560", "Reference design · 参考设计"]],
  ["ready-ch32v003-risc-v-board", ["https://www.wch-ic.com/products/CH32V003.html", "MCU only · 仅芯片"]],
  ["ready-luckfox-pico-rv1103", ["https://wiki.luckfox.com/Luckfox-Pico/Luckfox-Pico-RV1103/", "Product family · 产品系列"]],
  ["ready-luckfox-pico-mini", ["https://wiki.luckfox.com/Luckfox-Pico-Plus-Mini/Instructions/", "Product family · 产品系列"]],
  ["ready-luckfox-pico-plus-ethernet", ["https://wiki.luckfox.com/Luckfox-Pico-Plus-Mini/", "Product family · 产品系列"]],
  ["ready-luckfox-pico-pro-rv1106", ["https://wiki.luckfox.com/Luckfox-Pico-Pro-Max/", "Product family · 产品系列"]],
  ["ready-air780e-4g-dev-board", ["https://docs.openluat.com/air780e/product/file/Air780E%E7%A1%AC%E4%BB%B6%E6%89%8B%E5%86%8CV1.0.pdf", "Product family · 产品系列"]],
  ["ready-air780epm-4g-module", ["https://github.com/openLuat/LuatOS/blob/1e7c0dcc31d122bdd22c30e93cf5c54071135c2e/README.md", "Software only · 仅软件"]],
]);

const projectKeys = (
  "id ab_id name name_zh tagline tagline_zh url source domain category subcategory tags " +
  "pricing license commercial_ok deliverables stars updated_at featured hook verified_at " +
  "source_id access commercial_product source_language reproducibility_status chips mcu " +
  "use_case use_case_label difficulty author"
).split(" ");

export function discoveryProject(raw) {
  const board = boardReferences.get(raw.id);
  if (Boolean(board) !== (raw.source === "ready-made-cn") ||
      Boolean(board) !== raw.id.startsWith("ready-") || (!board && "ready_made" in raw)) {
    throw Error("Unreviewed board or inconsistent source");
  }
  if (!isReference(raw.id)) {
    if (raw.showcase) throw Error("Classify new showcases before release");
    return raw;
  }
  if (raw.ab_shop_sku || raw.build_review || raw.reproducibility_status === "verified_build")
    throw Error("Check showcase policy against changed project status");

  const p = { showcase: true };
  for (const key of projectKeys) {
    const v = raw[key];
    if (v === undefined) continue;
    if (["tags","deliverables","chips"].includes(key)) {
      if (!Array.isArray(v) || v.some(item => typeof item !== "string")) throw Error("Invalid public list");
    } else if (v !== null && typeof v === "object") throw Error("Unexpected nested property");
    p[key] = v;
  }
  p.commercial_ok = false;
  p.deliverables = (p.deliverables || []).filter(d => d !== "buyable_kit");
  if (board) {
    [p.url, p.reference_scope] = board;
    p.tags = [...new Set([...(p.chips || []), p.mcu, "board"].filter(Boolean))];
    p.tagline = p.name + " · " + p.reference_scope.split(" · ")[0] + ". Check the board revision.";
    p.tagline_zh = (p.name_zh || p.name) + " · " + p.reference_scope.split(" · ")[1] + "，请核对板卡版本。";
  }
  if (p.id === "github-griffotron-fliptrack") {
    p.deliverables = p.deliverables.filter(d => d !== "pcb_bom");
    p.tags = ["fliptrack","mechanical display","flip pixel clock","message board","翻点钟","机械显示器","ESP32-S3"];
    p.tagline = "A mechanical clock and message board. One stepper motor and nine solenoids flip individual pixels. The creator’s parts list is incomplete.";
    p.tagline_zh = "一台机械翻点钟，能显示短消息。一个步进电机和九个电磁铁控制像素。作者的零件清单尚不完整。";
    p.license = "MIT (firmware, CAD) / CERN-OHL-P v2 (PCB)";
  }
  if (p.id === "github-ren0x1-deskbuddy") {
    p.tagline = "Ren0X1’s round desk display. The Windows companion app supplies plane data over Wi-Fi.";
    p.tagline_zh = "Ren0X1 的圆形桌面屏。航班数据来自通过 Wi-Fi 连接的 Windows 配套程序。";
    p.license = "MIT (code) · check data and assets separately";
  }
  if (p.id === "github-keralots-animatedpixelclock") {
    p.tagline = "Keralots’ animated 128 × 64 clock. The creator describes it as a non-commercial hobby project.";
    p.tagline_zh = "Keralots 的 128 × 64 动画像素钟。作者将其描述为非商业爱好项目。";
    p.license = "MIT (code) · check trademark and artwork restrictions";
  }
  if (p.id === "github-mindpaw") p.license = "CC BY-NC 4.0 (hardware, models) / MIT (software) / CC BY 4.0 (original docs)";
  p.hook = p.tagline;
  return p;
}

// Rebuild entire reference entries. Do not try to redact individual keys or URL fragments in prose.
function aiGuide(full, references) {
  const byId = new Map(references.map(p => [p.id, p]));
  const blocks = full.split(/^## /m).map(block => {
    const id = block.match(/^- ID: (.+)$/m)?.[1];
    const p = byId.get(id);
    if (!p) {
      if (id && isReference(id)) throw Error("Unexpected AI reference");
      return block;
    }
    byId.delete(id);
    return [p.name, "", "- AB ID: " + p.ab_id, "- ID: " + p.id, "- URL: " + p.url,
      "- Listing: showcase only. No AB offer or test claim.", "- License: " + p.license,
      "- Deliverables: " + p.deliverables.join(", "), "- EN: " + p.tagline,
      "- ZH: " + p.tagline_zh, "", ""].join("\n");
  });
  if (byId.size) throw Error("Missing AI reference");
  return blocks.join("## ");
}

export function protectDiscovery(out) {
  const read = file => readFileSync(join(out, file), "utf8");
  const pending = new Map(), excluded = new Set();
  let identities, references;
  for (const file of ["index.json","projects.json"]) {
    const payload = JSON.parse(read(file));
    const pairs = payload.projects.map(p => [p.ab_id,p.id]);
    if (!pairs.length || pairs.some(([ab,id]) => !ab || !id) || new Set(pairs.map(p => p[0])).size !== pairs.length ||
        new Set(pairs.map(p => p[1])).size !== pairs.length ||
        (identities && identities !== JSON.stringify(pairs))) throw Error("Discovery IDs differ");
    identities = JSON.stringify(pairs);
    payload.projects = payload.projects.map(p => {
      const safe = discoveryProject(p);
      if (safe.url !== p.url && p.url) excluded.add(p.url);
      return safe;
    });
    const rows = payload.projects.filter(p => p.showcase);
    if (references && JSON.stringify(references) !== JSON.stringify(rows)) throw Error("Reference mismatch");
    references = rows;
    pending.set(file, JSON.stringify(payload, null, 2) + "\n");
  }
  const zh = JSON.parse(read("i18n/projects/zh.json"));
  for (const p of references) zh[p.id] = {name: p.name_zh || p.name, tagline: p.tagline_zh};
  pending.set("i18n/projects/zh.json", JSON.stringify(zh, null, 2) + "\n");
  pending.set("llms-full.txt", aiGuide(read("llms-full.txt"), references));
  pending.set("llms.txt", read("llms.txt").replace("on every entry.", "where applicable. Showcase entries have no AB offer."));

  for (const [file, data] of pending) writeFileSync(join(out, file), data);
  // Fail the build if another file still includes a removed destination or a raw object.
  for (const file of readdirSync(out, { recursive: true })) {
    if (!/\.(?:txt|json|html|m?js|xml|md|map)$/i.test(file)) continue;
    const data = read(file);
    if (/"ready_made"\s*:/.test(data) || [...excluded].some(url => data.includes(url)))
      throw Error("Unreviewed discovery output in " + file);
  }
}

