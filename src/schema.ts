import type { Project } from "./types";

const ORIGIN = "https://alreadybuild.com";

type ShopOffer = {
  sku?: string;
  ab_id?: string;
  project_id?: string;
  title?: string;
  summary?: string;
  price_delivered_usd?: { US?: number; UK?: number; EU?: number };
  order_url?: string;
  stock?: string;
};

export function productJsonLd(project: Project, offer?: ShopOffer | null) {
  if (project.showcase) {
    return { "@context": "https://schema.org", "@type": "WebPage", name: project.name, url: project.url };
  }
  const inStock = Boolean(offer?.sku || project.ab_shop_sku || project.commerce?.kind === "in_stock");
  const software = project.domain === "Software" || project.commerce?.kind === "software";
  const price = software
    ? 0
    : Number(offer?.price_delivered_usd?.US ?? project.commerce?.price_usd ?? 0);
  const url = offer?.order_url || (project.ab_shop_sku ? `${ORIGIN}/shop/${project.ab_shop_sku}` : project.url);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: offer?.title || project.name,
    sku: offer?.sku || project.ab_shop_sku || project.ab_id,
    description: offer?.summary || project.tagline,
    brand: { "@type": "Brand", name: "AlreadyBuild" },
    url,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "USD",
      price: price.toFixed(2),
      availability: software
        ? "https://schema.org/InStock"
        : inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/MadeToOrder",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

export function catalogJsonLd(shop: ShopOffer[], projects: Project[]) {
  const items = (shop || []).map((offer, index) => {
    const project = projects.find((item) => item.id === offer.project_id || item.ab_shop_sku === offer.sku);
    return {
      "@type": "ListItem",
      position: index + 1,
      url: offer.order_url || `${ORIGIN}/shop/${offer.sku}`,
      item: project ? productJsonLd(project, offer) : {
        "@type": "Product",
        name: offer.title,
        sku: offer.sku,
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: Number(offer.price_delivered_usd?.US || 0).toFixed(2),
          availability: "https://schema.org/InStock",
          url: offer.order_url,
        },
      },
    };
  });
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AlreadyBuild in-stock hardware",
    numberOfItems: items.length,
    itemListElement: items,
  };
}

export function setJsonLd(data: unknown) {
  if (typeof document === "undefined") return;
  let node = document.getElementById("ab-jsonld") as HTMLScriptElement | null;
  if (!node) {
    node = document.createElement("script");
    node.type = "application/ld+json";
    node.id = "ab-jsonld";
    document.head.appendChild(node);
  }
  node.textContent = JSON.stringify(data);
}
