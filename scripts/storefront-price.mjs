/** Deterministic storefront price + ship-time for every catalog card. */

export const IN_STOCK_AB_IDS = [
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
];

const COMPLEX_RE =
  /\b(robot|drone|fpv|quadruped|hexapod|slam|cnc|fpga|voron|printer|multi[- ]?axis|autopilot|rover|cobot|humanoid|gantry|mechanical)\b/i;
const MID_RE =
  /\b(display|screen|oled|lcd|tft|e-?paper|case|enclosure|sbc|raspberry|handheld|badge|glasses|camera|thermal|wearable|synth|eurorack|keyboard|watch)\b/i;

function haystack(project) {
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

export function buildComplexity(project) {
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

function bucketPrice(complexity) {
  if (complexity === "complex") return 249;
  if (complexity === "mid") return 99;
  return 49;
}

function moneyExact(value) {
  return `$${Number(value).toFixed(2)}`;
}

function moneyEst(value) {
  return `Est. $${Math.max(1, Math.ceil(Number(value)))}`;
}

export function shopPriceUsd(project, commerce) {
  const sku = project.ab_shop_sku;
  const item = (commerce?.shop || []).find(
    (row) => row.sku === sku || row.project_id === project.id || row.ab_id === project.ab_id,
  );
  const usd = item?.price_delivered_usd?.US;
  return Number.isFinite(usd) ? usd : null;
}

export function storefrontOffer(project, { commerce, prices } = {}) {
  if (project.domain === "Software") {
    return {
      kind: "software",
      price_usd: 0,
      estimate: false,
      ship_time: "Instant",
      price_display: "$0 · Instant",
    };
  }

  const inStock =
    IN_STOCK_AB_IDS.includes(project.ab_id) || Boolean(project.ab_shop_sku) || Boolean(shopPriceUsd(project, commerce));
  if (inStock) {
    const usd = shopPriceUsd(project, commerce);
    const price = Number.isFinite(usd) ? usd : 0;
    return {
      kind: "in_stock",
      price_usd: price,
      estimate: false,
      ship_time: "2–3d",
      price_display: `${moneyExact(price)} · 2–3d`,
    };
  }

  const complexity = buildComplexity(project);
  const quoted = prices?.[project.id];
  const quotedUsd = quoted?.sellable ? Number(quoted.price_1pc_usd) : NaN;
  const estimateUsd = Number.isFinite(quotedUsd) && quotedUsd > 0 ? Math.ceil(quotedUsd) : bucketPrice(complexity);
  const complexLead = complexity === "complex" || estimateUsd >= 149;
  const ship = complexLead ? "14–21d" : "10–14d";
  return {
    kind: "custom_build",
    price_usd: estimateUsd,
    estimate: true,
    ship_time: ship,
    price_display: `${moneyEst(estimateUsd)} · ${ship}`,
    complexity,
  };
}

export function applyStorefrontOffer(project, ctx) {
  const offer = storefrontOffer(project, ctx);
  project.price_display = offer.price_display;
  project.ship_time = offer.ship_time;
  project.commerce = {
    kind: offer.kind,
    price_usd: offer.price_usd,
    estimate: offer.estimate,
    ship_time: offer.ship_time,
    price_display: offer.price_display,
  };
  return project;
}
