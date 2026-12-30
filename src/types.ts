export type Domain = "Hardware" | "Software" | "Hybrid";
export type Access = "Free" | "Paid Kit" | "Freemium" | "Paid";
export type Pricing =
  | "Free Open-Source"
  | "Open-Source + Paid Kit"
  | "Freemium"
  | "Paid / Commercial";

export type Deliverable = "code" | "pcb_bom" | "cad_3d" | "firmware" | "buyable_kit" | "docs";
export type Reproducibility = "verified_build" | "schematics_only" | "active" | "archived";
export type SourceLanguage = "en" | "zh" | "bilingual";

export interface Project {
  id: string;
  ab_id: string;
  name: string;
  image?: string;
  images?: string[];
  image_credit?: string;
  video_url?: string;
  showcase?: boolean;
  name_zh?: string;
  tagline: string;
  tagline_zh: string;
  url: string;
  source: string;
  domain: Domain;
  category: string;
  subcategory: string;
  tags: string[];
  pricing: Pricing;
  license: string;
  commercial_ok: boolean;
  deliverables: Deliverable[];
  stars: number;
  updated_at: string;
  featured: boolean;
  hook: string;
  access: Access;
  commercial_product?: boolean;
  reproducibility_status: Reproducibility;
  build_review?: { report: string; version: string; date: string; test: string };
  source_language?: SourceLanguage;
  chips?: string[];
  mcu?: string;
  use_case?: string;
  use_case_label?: string;
  difficulty?: string;
  ready_made?: {
    procurement_cny: number;
    channel: string;
    price_basis: string;
    checked_at: string;
    source_url: string;
    fulfillment: string;
  };
  ab_shop_sku?: string;
  author?: string;
  price_display?: string;
  ship_time?: string;
  commerce?: {
    kind: "in_stock" | "custom_build" | "software";
    price_usd: number;
    estimate: boolean;
    ship_time: string;
    price_display: string;
  };
}

export interface ChipFamily {
  id: string;
  label: string;
  color?: string;
  count: number;
}

export interface UseCaseFamily {
  id: string;
  label: string;
  label_zh: string;
  count: number;
}

export interface IndexPayload {
  name: string;
  aka: string;
  slogan: string;
  hook: string;
  generated_at: string;
  count: number;
  daily_picks: string[];
  taxonomy?: { chips?: ChipFamily[]; use_cases?: UseCaseFamily[] };
  offers?: {
    shop?: Array<Record<string, unknown>>;
    giveaway?: Record<string, unknown>;
    partners?: Array<Record<string, unknown>>;
  };
  projects: Project[];
}

export interface PublicPrice {
  sellable: boolean;
  reason?: string;
  status?: string;
  sku?: string;
  currency?: string;
  moq?: number;
  price_1pc_usd?: number;
  price_delivered_usd?: { US: number; UK: number; EU: number };
  price_tiers?: Array<{ qty: number; total_usd: number; per_set_usd: number; shipping_usd?: number }>;
}

export interface TaxonomyCategory {
  id: string;
  name: string;
  name_zh: string;
  aliases: string[];
  subcategories: { name: string; name_zh: string; aliases: string[] }[];
}

export interface Taxonomy {
  domains: Domain[];
  access: Access[];
  colors: Record<string, string>;
  pricing: Pricing[];
  deliverables: Deliverable[];
  categories: TaxonomyCategory[];
}
