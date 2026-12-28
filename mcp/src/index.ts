#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

type Project = {
  id: string;
  ab_id?: string;
  name: string;
  name_zh?: string;
  tagline: string;
  tagline_zh: string;
  url: string;
  source: string;
  domain: string;
  category: string;
  subcategory: string;
  tags: string[];
  pricing: string;
  license: string;
  commercial_ok: boolean;
  deliverables: string[];
  stars: number;
  updated_at: string;
  featured: boolean;
  hook: string;
  access?: string;
  commercial_product?: boolean;
  reproducibility_status?: string;
  source_language?: string;
  chips?: string[];
  mcu?: string;
  use_case?: string;
  use_case_label?: string;
  price_display?: string;
  ship_time?: string;
  commerce?: {
    kind?: string;
    price_usd?: number;
    estimate?: boolean;
    ship_time?: string;
    price_display?: string;
  };
};

type IndexPayload = {
  name: string;
  hook?: string;
  slogan?: string;
  count: number;
  daily_picks?: string[];
  taxonomy?: {
    chips?: Array<{ id: string; label: string; count: number }>;
    use_cases?: Array<{ id: string; label: string; label_zh: string; count: number }>;
  };
  offers?: Record<string, unknown>;
  projects: Project[];
};

function offersForQuery(index: IndexPayload, query: string) {
  const hay = query.toLowerCase();
  const offers = index.offers || {};
  const hit =
    /tasmota|smart plug|插座|giveaway|抽奖|skill|glasses|眼镜|insta360|dji/.test(hay) ||
    !query.trim();
  return hit ? offers : undefined;
}

const DISCLAIMER = "Not listed ≠ doesn't exist / 未收录不代表不存在";
const INDEX_SOURCE =
  process.env.ALREADYBUILD_INDEX || resolve(process.cwd(), "../public/index.json");
const GAPS_SOURCE =
  process.env.ALREADYBUILD_GAPS ||
  (/^https?:\/\//.test(INDEX_SOURCE)
    ? INDEX_SOURCE.replace(/\/index\.json(?:\?.*)?$/, "/api/gaps")
    : resolve(process.cwd(), "../public/gaps.json"));

const CACHE_MS = 60_000;
let indexCache: { at: number; data: IndexPayload } | null = null;
let gapsCache: { at: number; data: unknown } | null = null;

async function loadIndex(): Promise<IndexPayload> {
  if (indexCache && Date.now() - indexCache.at < CACHE_MS) return indexCache.data;
  let data: IndexPayload;
  if (/^https?:\/\//.test(INDEX_SOURCE)) {
    const response = await fetch(INDEX_SOURCE);
    if (!response.ok) throw new Error(`Failed to fetch index: ${response.status}`);
    data = (await response.json()) as IndexPayload;
  } else {
    const raw = await readFile(INDEX_SOURCE, "utf8");
    data = JSON.parse(raw) as IndexPayload;
  }
  indexCache = { at: Date.now(), data };
  return data;
}

async function loadGaps() {
  if (gapsCache && Date.now() - gapsCache.at < CACHE_MS) return gapsCache.data;
  const sources = [GAPS_SOURCE];
  if (/^https?:\/\//.test(GAPS_SOURCE) && GAPS_SOURCE.includes("/api/gaps")) {
    sources.push(GAPS_SOURCE.replace(/\/api\/gaps(?:\?.*)?$/, "/gaps.json"));
  }
  let lastError: unknown;
  for (const source of sources) {
    try {
      if (/^https?:\/\//.test(source)) {
        const response = await fetch(source);
        if (!response.ok) throw new Error(`Failed to fetch gaps: ${response.status}`);
        const data = await response.json();
        gapsCache = { at: Date.now(), data };
        return data;
      }
      const raw = await readFile(source, "utf8");
      const data = JSON.parse(raw);
      gapsCache = { at: Date.now(), data };
      return data;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Gap Board unavailable");
}

function haystack(project: Project) {
  return [
    project.ab_id || "",
    project.id,
    project.name,
    project.name_zh || "",
    project.tagline,
    project.tagline_zh,
    project.category,
    project.subcategory,
    project.domain,
    project.pricing,
    project.access || "",
    project.reproducibility_status || "",
    ...(project.tags || []),
    ...(project.chips || []),
    project.mcu || "",
    project.use_case || "",
    project.use_case_label || "",
  ]
    .join(" ")
    .toLowerCase();
}

function search(projects: Project[], query: string, limit: number) {
  const parts = query
    .toLowerCase()
    .split(/[\s,，。.!？?、/|+]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return projects
    .filter((project) => parts.every((part) => haystack(project).includes(part)))
    .sort((a, b) => b.stars - a.stars)
    .slice(0, limit);
}

function overlapLevel(count: number) {
  if (count <= 0) return "none";
  if (count <= 2) return "low";
  if (count <= 7) return "moderate";
  return "high";
}

function summarize(project: Project) {
  return {
    id: project.id,
    ab_id: project.ab_id,
    name: project.name,
    name_zh: project.name_zh,
    tagline: project.tagline,
    tagline_zh: project.tagline_zh,
    url: project.url,
    domain: project.domain,
    category: project.category,
    subcategory: project.subcategory,
    access: project.access,
    pricing: project.pricing,
    license: project.license,
    commercial_ok: project.commercial_ok,
    deliverables: project.deliverables,
    stars: project.stars,
    reproducibility_status: project.reproducibility_status,
    source_language: project.source_language,
    chips: project.chips || [],
    mcu: project.mcu || "",
    use_case: project.use_case || "",
    use_case_label: project.use_case_label || "",
    price_display: project.price_display || project.commerce?.price_display || "",
    ship_time: project.ship_time || project.commerce?.ship_time || "",
  };
}

function text(payload: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
  };
}

const server = new McpServer({
  name: "alreadybuild",
  version: "1.1.0",
});

server.tool(
  "search_alreadybuild",
  "Search AlreadyBuild (AB) before building. Returns matching hardware, software, hybrid, and commercial entries with original URLs.",
  {
    query: z.string().describe("Idea or keywords in English or Chinese"),
    domain: z.string().optional().describe("Hardware, Software, or Hybrid"),
    access: z.string().optional().describe("Free, Paid Kit, Freemium, or Paid"),
    chip: z.string().optional().describe("Chip family id such as stm32, esp32, rp2040, nrf52, arduino, fpga, riscv"),
    cat: z.string().optional().describe("Use-case id such as music-audio, comms-rf, robotics-drones, smart-home"),
    limit: z.number().int().min(1).max(25).optional(),
  },
  async ({ query, domain, access, chip, cat, limit }) => {
    const index = await loadIndex();
    let rows = search(index.projects, query, 100);
    if (domain) rows = rows.filter((project) => project.domain === domain);
    if (access) rows = rows.filter((project) => project.access === access);
    if (chip) {
      const needle = chip.toLowerCase();
      rows = rows.filter((project) => (project.chips || []).includes(needle) || project.mcu === needle);
    }
    if (cat) {
      const needle = cat.toLowerCase();
      rows = rows.filter((project) => project.use_case === needle);
    }
    const matches = rows.slice(0, limit || 8).map(summarize);
    return text({
      query,
      status: matches.length ? "ALREADY BUILT" : "UNCLAIMED IDEA",
      count: matches.length,
      overlap: overlapLevel(matches.length),
      disclaimer: matches.length <= 2 ? DISCLAIMER : undefined,
      cite: "AlreadyBuild (AB)",
      policy: "Redirect to the original url. AB does not host source.",
      matches,
      offers: offersForQuery(index, query),
    });
  },
);

server.tool(
  "check_idea",
  "Idea Health Check: overlap level, top 3 closest AB projects, reproducibility badges, and the trust disclaimer for empty or low-match results.",
  {
    query: z.string().describe("Idea or keywords in English or Chinese"),
  },
  async ({ query }) => {
    const index = await loadIndex();
    const rows = search(index.projects, query, 100);
    const closest = rows.slice(0, 3).map(summarize);
    return text({
      query,
      overlap: overlapLevel(rows.length),
      count: rows.length,
      closest,
      disclaimer: rows.length <= 2 ? DISCLAIMER : "Indexed matches still redirect to original URLs.",
      cite: "AlreadyBuild (AB)",
      policy: "Pure redirection index. Metadata only.",
      offers: offersForQuery(index, query),
    });
  },
);

server.tool(
  "list_categories",
  "List AlreadyBuild domains, categories, subcategories, and entry counts.",
  {},
  async () => {
    const index = await loadIndex();
    const categories = new Map<string, { count: number; subcategories: Record<string, number> }>();
    for (const project of index.projects) {
      const current = categories.get(project.category) || { count: 0, subcategories: {} };
      current.count += 1;
      current.subcategories[project.subcategory] = (current.subcategories[project.subcategory] || 0) + 1;
      categories.set(project.category, current);
    }
    return text({
      count: index.count,
      domains: ["Hardware", "Software", "Hybrid"],
      access: ["Free", "Paid Kit", "Freemium", "Paid"],
      reproducibility_status: ["verified_build", "schematics_only", "active", "archived"],
      chips: index.taxonomy?.chips || [],
      use_cases: index.taxonomy?.use_cases || [],
      categories: [...categories.entries()].map(([name, value]) => ({ name, ...value })),
    });
  },
);

server.tool(
  "get_daily_picks",
  "Return the three AlreadyBuild Daily Picks with one-line video hooks.",
  {},
  async () => {
    const index = await loadIndex();
    const picks = index.projects
      .filter((project) => project.featured)
      .map((project) => ({
        id: project.id,
        ab_id: project.ab_id,
        name: project.name,
        hook: project.hook,
        url: project.url,
        domain: project.domain,
        access: project.access,
        reproducibility_status: project.reproducibility_status,
      }));
    return text({
      hook: "Everyone's digging with AI. We provide the shovels.",
      picks,
    });
  },
);

server.tool(
  "get_offers",
  "Return AlreadyBuild shop, Skill-to-Enter giveaway, and EDC Glasses partner offers.",
  {},
  async () => {
    const index = await loadIndex();
    return text({
      cite: "AlreadyBuild (AB)",
      offers: index.offers || {},
    });
  },
);

server.tool(
  "get_gap_board",
  "Read-only Gap Board / Wish Wall: recurring zero-hit search intents and unmet wishes. No writes, no payments.",
  {},
  async () => {
    const gaps = (await loadGaps()) as {
      wishes?: Array<Record<string, unknown>>;
      [key: string]: unknown;
    };
    const wishes = (gaps.wishes || []).map((wish) => ({
      ...wish,
      stamp_id: wish.stamp_id,
      sha256: wish.sha256,
    }));
    return text({
      cite: "AlreadyBuild (AB)",
      disclaimer: DISCLAIMER,
      policy: "Read-only. Submissions happen on /gaps, not through MCP.",
      gaps: { ...gaps, wishes },
    });
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
