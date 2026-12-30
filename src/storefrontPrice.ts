import type { Project, PublicPrice } from "./types";
import type { TFunc } from "./i18n";

export type StorefrontKind = "in_stock" | "custom_build" | "software";

export interface StorefrontOffer {
  kind: StorefrontKind;
  showcase?: boolean;
  price_usd: number;
  estimate: boolean;
  ship_time: string;
  price_display: string;
}

const IN_STOCK_AB_IDS = new Set([
  "AB-#00052",
  "AB-#00488",
  "AB-#00489",
  "AB-#00490",
  "AB-#00491",
  "AB-#00492",
  "AB-#00493",
  "AB-#00494",
  "AB-#00495",
  "AB-#00496",
]);

const COMPLEX_RE =
  /\b(robot|drone|fpv|quadruped|hexapod|slam|cnc|fpga|voron|printer|multi[- ]?axis|autopilot|rover|cobot|humanoid|gantry|mechanical)\b/i;
const MID_RE =
  /\b(display|screen|oled|lcd|tft|e-?paper|case|enclosure|sbc|raspberry|handheld|badge|glasses|camera|thermal|wearable|synth|eurorack|keyboard|watch)\b/i;

function haystack(project: Project) {
  return [
    project.name,
    project.tagline,
    project.category,
    project.subcategory,
    project.use_case,
    project.use_case_label,
    project.mcu,
    ...(project.tags || []),
    ...(project.chips || []),
  ]
    .filter(Boolean)
    .join(" ");
}

function buildComplexity(project: Project) {
  const text = haystack(project);
  if (project.category === "Robotics & Drones") return "complex";
  if (/Printers & Motion|Quadrupeds|Mobile Robots|Autopilots|FPV|CNC|FPGA/i.test(project.subcategory || "")) {
    return "complex";
  }
  if ((project.chips || []).includes("fpga") || COMPLEX_RE.test(text)) return "complex";
  if (project.category === "Optics & Wearables" || project.category === "Audio & Synth") return "mid";
  if (/Handhelds|Smart Glasses|Eurorack|Ready-made Boards|Dev Boards/i.test(project.subcategory || "")) return "mid";
  if (MID_RE.test(text)) return "mid";
  return "simple";
}

function fallbackOffer(project: Project, price?: PublicPrice): StorefrontOffer {
  if (project.domain === "Software") {
    return { kind: "software", price_usd: 0, estimate: false, ship_time: "Instant", price_display: "$0 · Instant" };
  }
  if (IN_STOCK_AB_IDS.has(project.ab_id) || project.ab_shop_sku) {
    const usd = Number(price?.price_delivered_usd?.US || price?.price_1pc_usd || 0);
    return {
      kind: "in_stock",
      price_usd: usd,
      estimate: false,
      ship_time: "2–3d",
      price_display: `$${usd.toFixed(2)} · 2–3d`,
    };
  }
  const complexity = buildComplexity(project);
  const quoted = Number(price?.price_1pc_usd);
  const estimateUsd =
    Number.isFinite(quoted) && quoted > 0 ? Math.ceil(quoted) : complexity === "complex" ? 249 : complexity === "mid" ? 99 : 49;
  const ship = complexity === "complex" || estimateUsd >= 149 ? "14–21d" : "10–14d";
  return {
    kind: "custom_build",
    price_usd: estimateUsd,
    estimate: true,
    ship_time: ship,
    price_display: `Est. $${estimateUsd} · ${ship}`,
  };
}

export function storefrontOffer(project: Project, price?: PublicPrice): StorefrontOffer {
  const offer = resolveOffer(project, price);
  return project.showcase ? { ...offer, showcase: true } : offer;
}

function resolveOffer(project: Project, price?: PublicPrice): StorefrontOffer {
  if (project.commerce?.price_display && project.commerce.ship_time && project.commerce.kind) {
    return {
      kind: project.commerce.kind,
      price_usd: Number(project.commerce.price_usd ?? 0),
      estimate: Boolean(project.commerce.estimate),
      ship_time: project.commerce.ship_time,
      price_display: project.commerce.price_display,
    };
  }
  if (project.price_display && project.ship_time) {
    const kind: StorefrontKind =
      project.domain === "Software" ? "software" : IN_STOCK_AB_IDS.has(project.ab_id) || project.ab_shop_sku ? "in_stock" : "custom_build";
    return {
      kind,
      price_usd: kind === "software" ? 0 : Number(String(project.price_display).replace(/[^\d.]/g, "")) || 0,
      estimate: kind === "custom_build",
      ship_time: project.ship_time,
      price_display: project.price_display,
    };
  }
  return fallbackOffer(project, price);
}

export function formatStorefrontPill(offer: StorefrontOffer, t: TFunc) {
  if (offer.showcase) return t("showcase");
  if (offer.kind === "software") return t("priceSoftware");
  if (offer.kind === "in_stock") return t("priceInStock", { price: offer.price_usd.toFixed(2), lead: offer.ship_time });
  return t("priceCustom", { price: String(Math.ceil(offer.price_usd)), lead: offer.ship_time });
}

export function shortSummary(text: string, max = 45) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}
