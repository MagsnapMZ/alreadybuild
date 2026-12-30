import { useEffect, useMemo, useRef, useState } from "react";
import taxonomyJson from "../data/taxonomy.json";
import ClaimStamp from "./ClaimStamp";
import { chipBanner, chipColor, chipLabel, liveChipFamilies, projectHasChip, showcaseChipOrder } from "./chips";
import Cover from "./cover";
import { estimateRebuild, formatMillions, formatUsd } from "./rebuildCost";
import { chipShortLabel } from "./chips";
import {
  copyText,
  feedPrompt,
  mcpConfig,
  originUrl,
  universalPrompt,
} from "./feed";
import BuyPanel from "./BuyPanel";
import Gaps from "./Gaps";
import Giveaway from "./Giveaway";
import InquiryForm from "./InquiryForm";
import OrderForm from "./OrderForm";
import Shop from "./Shop";
import PartnerEdc from "./PartnerEdc";
import { BIND_PROMPT, fulfillmentKind, isInStockLead, pinInStockLead } from "./fulfillment";
import { formatStorefrontPill, shortSummary, storefrontOffer } from "./storefrontPrice";
import { isHardwareProject } from "./inquiry";
import PricePoll from "./PricePoll";
import { closestProjects, needsDisclaimer, overlapLevel } from "./health";
import { searchProjects } from "./search";
import type { Access, Deliverable, Domain, IndexPayload, Project, PublicPrice, Taxonomy } from "./types";
import { liveUseCases, projectHasUseCase, useCaseColor, useCaseLabel } from "./usecases";
import { LANGS, useI18n, type Lang, type TFunc } from "./i18n";
import TalkingPanda, { stopPandaSpeech } from "./TalkingPanda";
import { pandaPitch } from "./pandaPitch";
import { catalogJsonLd, productJsonLd, setJsonLd } from "./schema";

const taxonomy = taxonomyJson as Taxonomy;

const DOMAIN_CLASS: Record<Domain, string> = {
  Hardware: "hw",
  Software: "sw",
  Hybrid: "hy",
};

type QuickFilter = "all" | Domain | "commercial" | "oshw";
type StockFilter = "" | "in_stock" | "custom_build";

function formatStars(value: number) {
  if (!value) return "—";
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return String(value);
}

function currentPath() {
  return window.location.pathname.replace(/\/$/, "") || "/";
}

function isGapsPath() {
  return currentPath() === "/gaps";
}

function isGiveawayPath() {
  return currentPath() === "/giveaway";
}

function shopSkuFromPath() {
  const path = currentPath();
  if (path === "/shop") return "";
  const custom = path.match(/^\/shop\/custom\/([a-z0-9][a-z0-9._-]{0,127})$/i);
  if (custom) return `custom:${custom[1]}`;
  const match = path.match(/^\/shop\/([a-z0-9-]+)$/);
  return match ? match[1] : null;
}

function isShopPath() {
  return shopSkuFromPath() !== null;
}

function shopPathFor(sku: string) {
  if (!sku) return "/shop";
  if (sku.startsWith("custom:")) return `/shop/custom/${sku.slice(7)}`;
  return `/shop/${sku}`;
}

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const quick = (params.get("filter") || "") as QuickFilter | "";
  return {
    q: params.get("q") || "",
    domain: (params.get("domain") || "") as Domain | "",
    category: params.get("category") || "",
    subcategory: params.get("subcategory") || "",
    access: (params.get("access") || "") as Access | "",
    commercial: params.get("commercial") === "1" || quick === "commercial",
    oshw: params.get("oshw") === "1" || quick === "oshw",
    deliverable: (params.get("deliverable") || "") as Deliverable | "",
    chip: (params.get("chip") || "").toLowerCase(),
    cat: (params.get("cat") || "").toLowerCase(),
    tab: (params.get("tab") === "picks" ? "picks" : "index") as "index" | "picks",
    stock: (params.get("stock") || "") as StockFilter,
  };
}

function licenseBadge(project: Project, t: TFunc) {
  if (project.commercial_product) return t("commercial");
  if (project.commercial_ok) return `${project.license === "See project" ? t("seeProject") : project.license} · ${t("commercialOk")}`;
  const license = project.license === "See project" ? t("seeProject") : project.license;
  return `${license} · ${t("checkLicense")}`;
}

const OVERLAP_KEYS: Record<string, string> = { none: "overlapNone", low: "overlapLow", moderate: "overlapModerate", high: "overlapHigh" };

const CATEGORY_KEYS: Record<string, string> = {
  "Robotics & Drones": "tc_robotics",
  "AI & Agents": "tc_ai",
  "Audio & Synth": "tc_audio",
  "Embedded & IoT": "tc_embedded",
  "Developer Tools": "tc_devtools",
  "3D & Fabrication": "tc_3d",
  "Optics & Wearables": "tc_optics",
  "Home & Automation": "tc_home",
  "Media & Video": "tc_media",
};

const DOMAIN_KEYS: Record<Domain, string> = { Hardware: "hardware", Software: "software", Hybrid: "hybrid" };

const CHIP_PREFIX: Record<string, string[]> = {
  esp32: ["esp32"], esp8266: ["esp8266"], stm32: ["stm32"], rp2040: ["rp2040", "rp2350"], nrf52: ["nrf52"], nrf51: ["nrf51"],
  avr: ["atmega"], samd: ["atsamd"], teensy: ["teensy"], riscv: ["ch32"], allwinner: ["t113", "allwinner"], arduino: ["atmega", "esp", "stm32", "rp2040", "samd"],
};

/** Specific chip part if the project's own text names one (e.g. ESP32-S3, STM32H743VI), else the chip family. Never invented. */
export function chipDisplay(project: Project) {
  const text = `${project.name} ${project.tagline} ${project.tagline_zh || ""}`;
  const match = text.match(/\b(ESP32(?:-[A-Z]\d)?|ESP8266|STM32[A-Z]\d{2,3}[A-Z0-9]*|RP2040|RP2350|nRF5[12]\d{3}|ATmega\d+[A-Z0-9]*|ATtiny\d+|Teensy ?\d(?:\.\d)?|CH32[VF]\d{3}[A-Z0-9]*|STC\d+[A-Z]\d+[A-Z0-9]*|T113-S3)\b/i);
  if (match && project.mcu) {
    const part = match[1];
    const prefixes = CHIP_PREFIX[project.mcu] || [project.mcu];
    if (prefixes.some((prefix) => part.toLowerCase().startsWith(prefix))) return part.replace(/^(esp|stm)/i, (m) => m.toUpperCase());
  }
  if (project.mcu) return chipShortLabel(project.mcu);
  return "";
}

function LanguageSelect({ lang, setLang, label }: { lang: Lang; setLang: (lang: Lang) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const current = LANGS.find((item) => item.id === lang) || LANGS[0];
  return (
    <div className="lang-select" ref={ref} title={label}>
      <button
        type="button"
        className="lang-trigger"
        aria-label={label + ": " + current.label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="lang-globe" aria-hidden="true">🌐</span>
        <span className="lang-current">{current.label}</span>
        <span className="lang-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className="lang-menu" role="listbox" aria-label={label}>
          {LANGS.map((item) => (
            <li key={item.id} role="option" aria-selected={item.id === lang}>
              <button
                type="button"
                lang={item.htmlLang}
                className={item.id === lang ? "lang-option on" : "lang-option"}
                onClick={() => {
                  setLang(item.id);
                  setOpen(false);
                }}
              >
                <span>{item.label}</span>
                <small>{item.id.toUpperCase()}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function App() {
  const initial = readParams();
  const [data, setData] = useState<IndexPayload | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(initial.q);
  const [domain, setDomain] = useState<Domain | "">(initial.domain);
  const [category, setCategory] = useState(initial.category);
  const [subcategory, setSubcategory] = useState(initial.subcategory);
  const [access, setAccess] = useState<Access | "">(initial.access);
  const [commercialOnly, setCommercialOnly] = useState(initial.commercial);
  const [oshwOnly, setOshwOnly] = useState(initial.oshw);
  const [deliverable, setDeliverable] = useState<Deliverable | "">(initial.deliverable);
  const [chip, setChip] = useState(initial.chip);
  const [cat, setCat] = useState(initial.cat);
  const [tab, setTab] = useState<"index" | "picks">(initial.tab);
  const [copied, setCopied] = useState("");
  const [toast, setToast] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gapsView, setGapsView] = useState(isGapsPath());
  const [giveawayView, setGiveawayView] = useState(isGiveawayPath());
  const [shopView, setShopView] = useState(isShopPath());
  const [detail, setDetail] = useState<Project | null>(null);
  const [inquiry, setInquiry] = useState<Project | null>(null);
  const [orderProject, setOrderProject] = useState<Project | null>(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [stock, setStock] = useState<StockFilter>(initial.stock === "in_stock" || initial.stock === "custom_build" ? initial.stock : "");
  const [prices, setPrices] = useState<Record<string, PublicPrice>>({});
  const [pandaSpeak, setPandaSpeak] = useState(false);
  const { lang, setLang, t, pt } = useI18n();

  useEffect(() => {
    fetch("/index.json")
      .then((response) => {
        if (!response.ok) throw new Error("index.json unavailable");
        return response.json();
      })
      .then(setData)
      .catch((err: Error) => setError(err.message));
    fetch("/prices.json")
      .then((response) => (response.ok ? response.json() : {}))
      .then(setPrices)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const onPop = () => {
      setGapsView(isGapsPath());
      setGiveawayView(isGiveawayPath());
      setShopView(isShopPath());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!data || !shopView) return;
    const sku = shopSkuFromPath();
    if (!sku) return;
    if (sku.startsWith("custom:")) {
      const projectId = sku.slice(7);
      const project = data.projects.find((item) => item.id === projectId || item.ab_id === projectId);
      if (project?.showcase) {
        setShopView(false);
        setDetail(project);
        return;
      }
      if (project) setOrderProject(project);
      return;
    }
    const offer = (data.offers?.shop || []).find((item) => item.sku === sku);
    const project = data.projects.find((item) => item.ab_shop_sku === sku || item.id === offer?.project_id);
    if (project) setOrderProject(project);
  }, [data, shopView]);

  useEffect(() => {
    if (gapsView) {
      if (!isGapsPath()) window.history.pushState(null, "", "/gaps");
      return;
    }
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (domain) params.set("domain", domain);
    if (category) params.set("category", category);
    if (subcategory) params.set("subcategory", subcategory);
    if (access) params.set("access", access);
    if (commercialOnly) params.set("commercial", "1");
    if (oshwOnly) params.set("oshw", "1");
    if (deliverable) params.set("deliverable", deliverable);
    if (chip) params.set("chip", chip);
    if (cat) params.set("cat", cat);
    if (tab === "picks") params.set("tab", "picks");
    if (stock) params.set("stock", stock);
    if (lang !== "en" || new URLSearchParams(window.location.search).has("lang")) params.set("lang", lang);
    const next = params.toString();
    if (giveawayView) {
      const url = next ? `/giveaway?${next}` : "/giveaway";
      window.history.replaceState(null, "", url);
      return;
    }
    if (shopView) {
      const sku = shopSkuFromPath();
      const path = shopPathFor(sku || "");
      const url = next ? `${path}?${next}` : path;
      window.history.replaceState(null, "", url);
      return;
    }
    const url = next ? `/?${next}` : "/";
    window.history.replaceState(null, "", url);
  }, [query, domain, category, subcategory, access, commercialOnly, oshwOnly, deliverable, chip, cat, tab, gapsView, giveawayView, shopView, lang, stock]);

  useEffect(() => {
    if (!gapsView) return;
    const next = lang !== "en" || new URLSearchParams(window.location.search).has("lang") ? `/gaps?lang=${lang}` : "/gaps";
    if (isGapsPath() && `${window.location.pathname}${window.location.search}` !== next) window.history.replaceState(null, "", next);
  }, [gapsView, lang]);

  useEffect(() => {
    if (!detail && !claimOpen && !inquiry) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (inquiry) {
          setInquiry(null);
          return;
        }
        stopPandaSpeech();
        setDetail(null);
        setPandaSpeak(false);
        setClaimOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, claimOpen, inquiry]);

  const projects = data?.projects || [];
  const selectedCategory = taxonomy.categories.find((item) => item.name === category);

  useEffect(() => {
    if (!data) return;
    const sku = shopSkuFromPath();
    if (sku && !sku.startsWith("custom:")) {
      const offer = (data.offers?.shop || []).find((item) => item.sku === sku) as
        | {
            sku?: string;
            project_id?: string;
            title?: string;
            summary?: string;
            price_delivered_usd?: { US?: number };
            order_url?: string;
          }
        | undefined;
      const project = data.projects.find((item) => item.ab_shop_sku === sku || item.id === offer?.project_id);
      if (project) {
        setJsonLd(productJsonLd(project, offer || null));
        return;
      }
    }
    if (sku?.startsWith("custom:")) {
      const project = data.projects.find((item) => item.id === sku.slice(7) || item.ab_id === sku.slice(7));
      if (project) {
        setJsonLd(productJsonLd(project, null));
        return;
      }
    }
    setJsonLd(catalogJsonLd((data.offers?.shop || []) as Array<{ sku?: string; project_id?: string; title?: string; summary?: string; price_delivered_usd?: { US?: number }; order_url?: string }>, data.projects));
  }, [data, shopView, detail]);

  const matchesBase = (project: Project) => {
    if (domain && project.domain !== domain) return false;
    if (category && project.category !== category) return false;
    if (subcategory && project.subcategory !== subcategory) return false;
    if (access && project.access !== access) return false;
    if (commercialOnly && !project.commercial_product) return false;
    if (oshwOnly && project.source !== "oshwhub") return false;
    if (deliverable && !project.deliverables.includes(deliverable)) return false;
    if (stock && fulfillmentKind(project) !== stock) return false;
    return true;
  };

  const scoped = useMemo(() => {
    let rows = tab === "picks" ? projects.filter((project) => project.featured) : projects;
    rows = searchProjects(rows, query);
    return rows.filter(matchesBase);
  }, [projects, query, domain, category, subcategory, access, commercialOnly, oshwOnly, deliverable, tab, stock]);

  const filtered = useMemo(() => {
    const rows = scoped.filter((project) => {
      if (chip && !projectHasChip(project, chip)) return false;
      if (cat && !projectHasUseCase(project, cat)) return false;
      return true;
    });
    const ordered = query.trim() ? rows : showcaseChipOrder(rows);
    if (query.trim()) return ordered;
    return pinInStockLead(ordered);
  }, [scoped, chip, cat, query]);

  const picks = projects.filter((project) => project.featured);
  const chipCountBase = scoped.filter((project) => !cat || projectHasUseCase(project, cat));
  const catCountBase = scoped.filter((project) => !chip || projectHasChip(project, chip));
  const chipFamilies = liveChipFamilies(projects, data?.taxonomy?.chips || [], chipCountBase);
  const useCases = liveUseCases(projects, data?.taxonomy?.use_cases || [], catCountBase);
  const searching = query.trim().length > 0;
  const overlap = overlapLevel(filtered.length);
  const ucLabel = (id: string) => (id ? t("uc_" + id) : "");
  const catLabel = (name: string) => (CATEGORY_KEYS[name] ? t(CATEGORY_KEYS[name]) : name);
  const reproLabel = (status: string) => (status ? t(status) : t("active"));
  const closest = closestProjects(filtered);
  const filtersActive = Boolean(
    query || domain || category || subcategory || access || commercialOnly || oshwOnly || deliverable || chip || cat || stock,
  );
  const emptyResults = Boolean(data) && filtered.length === 0;
  const claimQuery =
    query.trim() ||
    [chip ? chipLabel(chip) : "", cat ? useCaseLabel(cat) : ""].filter(Boolean).join(" · ") ||
    t("untitled");
  const quick: QuickFilter = oshwOnly
    ? "oshw"
    : commercialOnly
      ? "commercial"
      : domain || "all";

  useEffect(() => {
    if (!searching || query.trim().length < 2) return;
    const handle = window.setTimeout(() => {
      fetch("/api/search-log", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          language: /[\u4e00-\u9fff]/.test(query) ? "zh" : "en",
          hit_count: filtered.length,
        }),
      }).catch(() => undefined);
    }, 700);
    return () => window.clearTimeout(handle);
  }, [query, filtered.length, searching]);

  async function markCopied(label: string, value: string, toastText = t("copied")) {
    await copyText(value);
    setCopied(label);
    setToast(toastText);
    window.setTimeout(() => {
      setCopied("");
      setToast("");
    }, 1800);
  }

  async function feedToAi(project: Project) {
    await markCopied(`feed-${project.id}`, feedPrompt(project, lang), t("copiedForAi"));
  }

  function shareCard() {
    const status = filtered.length
      ? `${t("healthKicker")} · ${t(OVERLAP_KEYS[overlap] || "overlapNone")} · ${t("matches", { n: filtered.length })}`
      : `${t("healthKicker")} · ${t("matches", { n: 0 })}`;
    const lines = [
      status,
      query ? `"${query}"` : "AlreadyBuild (AB)",
      ...closest.map(
        (project, index) =>
          `${index + 1}. ${project.ab_id} ${project.name} · ${reproLabel(project.reproducibility_status)}`,
      ),
    ];
    if (needsDisclaimer(filtered.length)) lines.push(t("disclaimer"));
    lines.push(t("heroTitle"));
    lines.push(window.location.href);
    return lines.join("\n");
  }

  function goIndex() {
    setGapsView(false);
    setGiveawayView(false);
    setShopView(false);
    setTab("index");
  }

  function goGiveaway() {
    setGapsView(false);
    setShopView(false);
    setGiveawayView(true);
    window.history.pushState(null, "", lang !== "en" ? `/giveaway?lang=${lang}` : "/giveaway");
  }

  function goShop() {
    setGapsView(false);
    setGiveawayView(false);
    setShopView(true);
    window.history.pushState(null, "", lang !== "en" ? `/shop?lang=${lang}` : "/shop");
  }

  function openProjectDetail(project: Project) {
    stopPandaSpeech();
    setOrderProject(null);
    setPandaSpeak(true);
    setDetail(project);
  }

  function openStorefrontProject(project: Project) {
    const offer = storefrontOffer(project, prices[project.id]);
    if (offer.kind === "in_stock" && project.ab_shop_sku) {
      stopPandaSpeech();
      setDetail(null);
      setGapsView(false);
      setGiveawayView(false);
      setShopView(true);
      setPandaSpeak(true);
      setOrderProject(project);
      const path = `/shop/${project.ab_shop_sku}`;
      window.history.pushState(null, "", lang !== "en" ? `${path}?lang=${lang}` : path);
      return;
    }
    openProjectDetail(project);
  }

  function orderCustomBuild(project: Project) {
    if (project.showcase) {
      openProjectDetail(project);
      return;
    }
    stopPandaSpeech();
    setDetail(null);
    setPandaSpeak(false);
    setGapsView(false);
    setGiveawayView(false);
    setShopView(true);
    setOrderProject(project);
    const path = `/shop/custom/${project.id}`;
    window.history.pushState(null, "", lang !== "en" ? `${path}?lang=${lang}` : path);
  }

  function applyQuick(next: QuickFilter) {
    setOshwOnly(next === "oshw");
    setCommercialOnly(next === "commercial");
    setDomain(next === "Hardware" || next === "Software" || next === "Hybrid" ? next : "");
  }

  function clearFilters() {
    setQuery("");
    setDomain("");
    setCategory("");
    setSubcategory("");
    setAccess("");
    setCommercialOnly(false);
    setOshwOnly(false);
    setDeliverable("");
    setChip("");
    setCat("");
    setStock("");
    setTab("index");
  }

  function selectUseCase(next: string) {
    setGapsView(false);
    setGiveawayView(false);
    setTab("index");
    setCat(cat === next ? "" : next);
  }

  return (
    <div className="shell">
      <header className="topbar">
        <a
          className="brand"
          href="/"
          onClick={() => {
            setGapsView(false);
            setGiveawayView(false);
          }}
        >
          <span className="mark">
            <img src="/logo-panda.png" alt="" width="36" height="36" />
          </span>
          <span>
            <strong>AlreadyBuild</strong>
            <em>(AB)</em>
          </span>
        </a>
        <nav>
          <button className={!gapsView && !giveawayView && !shopView && tab === "index" ? "nav-on" : ""} onClick={goIndex}>
            {t("navIndex")}
          </button>
          <button className={giveawayView ? "nav-on" : ""} onClick={goGiveaway}>
            {t("navGiveaway")}
          </button>
          <button className={shopView ? "nav-on" : ""} onClick={goShop}>
            {t("navShop")}
          </button>
          <a href="#ask-ai">{t("navAsk")}</a>
          <LanguageSelect lang={lang} setLang={setLang} label={t("language")} />
        </nav>
      </header>

      {!gapsView && !giveawayView && !shopView && (
        <section className="hero">
          <h1>{t("heroTitle")}</h1>
          <p className="slogan">{t("heroSub")}</p>
          <div className="bind-box">
            <p className="bind-label">{t("bindLabel")}</p>
            <div className="bind-row">
              <code className="bind-prompt">{BIND_PROMPT}</code>
              <button
                type="button"
                className="bind-copy"
                onClick={() => {
                  void copyText(BIND_PROMPT).then(() => {
                    setCopied("bind");
                    window.setTimeout(() => setCopied((current) => (current === "bind" ? "" : current)), 2000);
                  });
                }}
              >
                {copied === "bind" ? t("bindCopied") : t("copy")}
              </button>
            </div>
          </div>
          <label className="search">
            <span className="sr-only">{t("searchLabel")}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder", { n: data?.count || 496 })}
              aria-label={t("searchLabel")}
            />
          </label>
        </section>
      )}

      {!gapsView && !giveawayView && !shopView && chipFamilies.length > 0 && (
        <div className="chip-bar" role="navigation" aria-label={t("chipBarLabel")}>
          <span className="chip-bar-label">{t("chipBarLabel")}</span>
          <button className={!chip ? "chip tag-all on" : "chip tag-all"} onClick={() => setChip("")}>
            {t("allBoards")}
          </button>
          {chipFamilies.map((family) => (
            <button
              key={family.id}
              className={chip === family.id ? "chip tag on" : "chip tag"}
              style={{
                ["--tag" as string]: family.color || chipColor(family.id),
                ["--tag-soft" as string]: chipBanner({ mcu: family.id, domain: "Hybrid" }).from,
                ["--tag-mid" as string]: chipBanner({ mcu: family.id, domain: "Hybrid" }).to,
              }}
              onClick={() => {
                setGapsView(false);
                setTab("index");
                setChip(chip === family.id ? "" : family.id);
              }}
            >
              <i className="tag-dot" aria-hidden="true" />
              {family.label} <em>{family.count}</em>
            </button>
          ))}
        </div>
      )}

      {gapsView ? (
        <Gaps lang={lang} t={t} />
      ) : giveawayView ? (
        <Giveaway t={t} page />
      ) : shopView ? (
        <Shop
          offers={(data?.offers?.shop || []) as Array<{
            sku?: string;
            ab_id?: string;
            project_id?: string;
            title?: string;
            summary?: string;
            price_delivered_usd?: { US?: number; UK?: number; EU?: number };
          }>}
          projects={projects}
          prices={prices}
          t={t}
          text={(project) => pt(project)}
          onBuy={(project) => {
            stopPandaSpeech();
            setPandaSpeak(true);
            setOrderProject(project);
            if (project.ab_shop_sku) {
              const path = `/shop/${project.ab_shop_sku}`;
              window.history.pushState(null, "", lang !== "en" ? `${path}?lang=${lang}` : path);
            }
          }}
        />
      ) : (
        <>
          {searching && data && !emptyResults && (
            <section className={`viral health ${filtered.length ? "built" : "open"}`}>
              <div>
                <p className="viral-kicker">{t("healthKicker")}</p>
                <h2>
                  {t(OVERLAP_KEYS[overlap] || "overlapNone")} ·{" "}
                  {filtered.length === 1 ? t("match1") : t("matches", { n: filtered.length })}
                </h2>
                <p>
                  “{query}” · {t("healthNote")}
                </p>
                {closest.length > 0 && (
                  <ol className="closest">
                    {closest.map((project) => (
                      <li key={project.id}>
                        <span className="ab-id">{project.ab_id}</span>
                        <a href={project.url} target="_blank" rel="noreferrer">
                          {pt(project).name}
                        </a>
                        <span className={`status ${project.reproducibility_status}`}>
                          {reproLabel(project.reproducibility_status)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
                {needsDisclaimer(filtered.length) && <p className="disclaimer">{t("disclaimer")}</p>}
              </div>
              <div className="viral-actions">
                <button onClick={() => markCopied("card", shareCard())}>
                  {copied === "card" ? t("copied") : t("copyShare")}
                </button>
                <button className="ghost" onClick={() => markCopied("link", window.location.href)}>
                  {copied === "link" ? t("copied") : t("copyLink")}
                </button>
              </div>
            </section>
          )}

          <section className="matrix">
            <aside className="use-rail" aria-label={t("useCase")}>
              <p className="use-rail-label">{t("useCase")}</p>
              <button className={!cat ? "use-item on" : "use-item"} onClick={() => setCat("")}>
                <span>{t("allUseCases")}</span>
                <em>{catCountBase.length}</em>
              </button>
              {useCases.map((family) => {
                const tone = useCaseColor(family.id);
                return (
                  <button
                    key={family.id}
                    className={cat === family.id ? "use-item on" : "use-item"}
                    style={{
                      ["--cat" as string]: tone.accent,
                      ["--cat-soft" as string]: tone.wash,
                      ["--cat-ink" as string]: tone.ink,
                    }}
                    onClick={() => selectUseCase(family.id)}
                  >
                    <span className="use-item-copy">
                      <i className="cat-dot" aria-hidden="true" />
                      <span>
                        {ucLabel(family.id)}
                      </span>
                    </span>
                    <em>{family.count}</em>
                  </button>
                );
              })}
            </aside>

            <div className="use-strip" role="navigation" aria-label={t("useCase")}>
              <button className={!cat ? "chip on" : "chip"} onClick={() => setCat("")}>
                {t("allUseCases")} <em>{catCountBase.length}</em>
              </button>
              {useCases.map((family) => {
                const tone = useCaseColor(family.id);
                return (
                  <button
                    key={family.id}
                    className={cat === family.id ? "chip use-tag on" : "chip use-tag"}
                    style={{
                      ["--cat" as string]: tone.accent,
                      ["--cat-soft" as string]: tone.wash,
                      ["--cat-ink" as string]: tone.ink,
                    }}
                    onClick={() => selectUseCase(family.id)}
                  >
                    <i className="cat-dot" aria-hidden="true" />
                    {ucLabel(family.id)} <em>{family.count}</em>
                  </button>
                );
              })}
            </div>

          <section className="directory">
            <div className="section-head">
              <div>
                <h2>
                  {tab === "picks"
                    ? t("dailyPicks")
                    : chip && cat
                      ? `${chipLabel(chip)} · ${ucLabel(cat)}`
                      : chip
                        ? t("buildsSuffix", { chip: chipLabel(chip) })
                        : cat
                          ? ucLabel(cat)
                          : searching
                            ? t("searchResults")
                            : t("library")}
                </h2>
                <p>
                  {data ? t("shownIndexed", { n: filtered.length }) : t("loading")}
                  {chip ? ` · ${chipLabel(chip)}` : ""}
                  {cat ? ` · ${ucLabel(cat)}` : ""}
                  {error ? ` · ${error}` : ""}
                </p>
              </div>
              {filtersActive && (
                <button className="clear-filters" onClick={clearFilters}>
                  {t("clearFilters")}
                </button>
              )}
            </div>

            <div className="quick-pills">
              {(
                [
                  ["all", t("all")],
                  ["in_stock", t("inStock")],
                  ["custom_build", t("customBuild")],
                  ["Hardware", t("hardware")],
                  ["Software", t("software")],
                ] as [QuickFilter | "in_stock" | "custom_build", string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  className={`chip ${id === "Hardware" ? "hw" : id === "Software" ? "sw" : id === "in_stock" ? "stock-in" : id === "custom_build" ? "stock-custom" : ""} ${
                    id === "in_stock" || id === "custom_build" ? (stock === id ? "on" : "") : quick === id ? "on" : ""
                  }`}
                  onClick={() => {
                    if (id === "in_stock" || id === "custom_build") setStock(stock === id ? "" : id);
                    else applyQuick(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <button className="filter-toggle" onClick={() => setFiltersOpen((value) => !value)}>
              {filtersOpen ? t("hideFilters") : t("moreFilters")}
            </button>

            <div className={`filters ${filtersOpen ? "open" : ""}`}>
              <div className="chip-row">
                {(
                  [
                    ["Hybrid", t("hybrid")],
                    ["commercial", t("commercial")],
                    ["oshw", t("oshw")],
                  ] as [QuickFilter, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    className={`chip ${id === "Hybrid" ? "hy" : id === "commercial" ? "commercial" : ""} ${quick === id ? "on" : ""}`}
                    onClick={() => applyQuick(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="chip-row">
                {(["Free", "Paid Kit", "Freemium", "Paid"] as Access[]).map((item) => (
                  <button
                    key={item}
                    className={`chip access ${item.toLowerCase().replace(" ", "-")} ${access === item ? "on" : ""}`}
                    onClick={() => setAccess(access === item ? "" : item)}
                  >
                    {item === "Free" ? t("free") : item === "Paid Kit" ? t("paidKit") : item === "Freemium" ? t("freemium") : t("paid")}
                  </button>
                ))}
              </div>

              <div className="selects">
                <label>
                  {t("category")}
                  <select
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      setSubcategory("");
                    }}
                  >
                    <option value="">{t("allCategories")}</option>
                    {taxonomy.categories.map((item) => (
                      <option key={item.id} value={item.name}>
                        {lang === "zh" ? `${item.name_zh} · ${item.name}` : lang === "en" ? item.name : `${catLabel(item.name)} · ${item.name}`}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("subcategory")}
                  <select
                    value={subcategory}
                    onChange={(event) => setSubcategory(event.target.value)}
                    disabled={!selectedCategory}
                  >
                    <option value="">{t("allSubcategories")}</option>
                    {(selectedCategory?.subcategories || []).map((item) => (
                      <option key={item.name} value={item.name}>
                        {lang === "zh" && item.name_zh ? `${item.name_zh} · ${item.name}` : item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("deliverable")}
                  <select
                    value={deliverable}
                    onChange={(event) => setDeliverable(event.target.value as Deliverable | "")}
                  >
                    <option value="">{t("anyDeliverable")}</option>
                    {taxonomy.deliverables.map((item) => (
                      <option key={item} value={item}>
                        {t("deliv_" + item)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {emptyResults ? (
              <article className="claim-empty">
                <p className="kicker">{t("zeroKicker")}</p>
                <h2>{t("zeroTitle")}</h2>
                <p>
                  {searching
                    ? t("zeroQuery", { q: query })
                    : t("zeroIntersection")}{" "}
                  {t("zeroBody")}
                </p>
                <p className="disclaimer">{t("disclaimer")}</p>
                <div className="claim-empty-actions">
                  {filtersActive && (
                    <button className="ghost" onClick={clearFilters}>
                      {t("clearFilters")}
                    </button>
                  )}
                  <button className="buy-cta" onClick={goGiveaway}>
                    {t("heroGiveawayCta")}
                  </button>
                  <button className="ghost" onClick={() => setClaimOpen(true)}>
                    {t("claimCta")}
                  </button>
                </div>
              </article>
            ) : (
              <div className="grid">
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    lang={lang}
                    t={t}
                    text={pt(project)}
                    onOpen={() => openProjectDetail(project)}
                    price={prices[project.id]}
                  />
                ))}
              </div>
            )}
          </section>
          </section>

          {tab === "index" && !searching && !chip && !cat && picks.length > 0 && (
            <section className="picks">
              <div className="section-head">
                <h2>{t("dailyPicks")}</h2>
                <p>{t("picksDesc")}</p>
              </div>
              <div className="pick-grid">
                {picks.map((project, index) => (
                  <button
                    key={project.id}
                    className={`pick ${DOMAIN_CLASS[project.domain]}`}
                    onClick={() => openProjectDetail(project)}
                  >
                    <span>
                      0{index + 1} · {project.ab_id}
                    </span>
                    <strong>{pt(project).name}</strong>
                    <em>{lang === "en" ? project.hook : pt(project).tagline}</em>
                  </button>
                ))}
              </div>
            </section>
          )}

          <PartnerEdc t={t} />

          <section className="mission-strip">
            <h2>{t("missionTitle")}</h2>
            <p>{t("missionBody")}</p>
          </section>

          <section className="ask" id="ask-ai">
            <div className="ask-head">
              <p className="kicker">{t("askKicker")}</p>
              <h2>{t("askTitle")}</h2>
              <p>
                {t("askDesc")}
              </p>
            </div>
            <div className="ask-grid">
              <article>
                <header>
                  <h3>{t("universalPromptTitle")}</h3>
                  <button onClick={() => markCopied("prompt", universalPrompt(lang))}>
                    {copied === "prompt" ? t("copied") : t("copy")}
                  </button>
                </header>
                <pre>{universalPrompt(lang)}</pre>
              </article>
              <article>
                <header>
                  <h3>{t("mcpConfigTitle")}</h3>
                  <button onClick={() => markCopied("mcp", mcpConfig())}>
                    {copied === "mcp" ? t("copied") : t("copy")}
                  </button>
                </header>
                <pre>{mcpConfig()}</pre>
              </article>
            </div>
            <div className="endpoints">
              {[
                ["/llms.txt", t("epLlms")],
                ["/llms-full.txt", t("epLlmsFull")],
                ["/index.json", t("epIndex")],
                ["/SKILL.md", t("epSkill")],
                ["/gaps", t("epGaps")],
                ["/api/gaps", t("epGapApi")],
              ].map(([path, label]) => (
                <div className="endpoint" key={path}>
                  <div>
                    <code>{path}</code>
                    <span>{label}</span>
                  </div>
                  <div className="endpoint-actions">
                    <a href={path} target="_blank" rel="noreferrer">
                      {t("open")}
                    </a>
                    <button onClick={() => markCopied(path, `${originUrl()}${path}`)}>
                      {copied === path ? t("copied") : t("copy")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {detail && (
        <div
          className="detail-modal"
          role="dialog"
          aria-label={detail.name}
          onClick={() => {
            stopPandaSpeech();
            setDetail(null);
            setPandaSpeak(false);
          }}
        >
          <article className={`detail-card ${DOMAIN_CLASS[detail.domain]}`} onClick={(event) => event.stopPropagation()}>
            <Cover project={detail} lang={lang} t={t} />
            <div className="detail-body">
              <TalkingPanda
                pitch={pandaPitch(detail, {
                  lang,
                  title: pt(detail).name,
                  tagline: pt(detail).tagline,
                  price: prices[detail.id],
                })}
                lang={lang}
                t={t}
                autoSpeak={pandaSpeak}
                speakKey={detail.id}
              />
              <div className="card-top">
                <span className="ab-id">{detail.ab_id}</span>
                <span className={`pill ${DOMAIN_CLASS[detail.domain]}`}>{t(DOMAIN_KEYS[detail.domain])}</span>
                <span className={`status ${detail.reproducibility_status}`}>
                  {reproLabel(detail.reproducibility_status)}
                </span>
                <span className="badge license">{licenseBadge(detail, t)}</span>
                {detail.showcase ? (
                  <span className="stock-badge showcase">{t("showcase")}</span>
                ) : storefrontOffer(detail, prices[detail.id]).kind !== "software" && (
                  <span className={`stock-badge ${storefrontOffer(detail, prices[detail.id]).kind}`}>
                    {storefrontOffer(detail, prices[detail.id]).kind === "in_stock" ? t("inStock") : t("customBuild")}
                  </span>
                )}
                <RebuildBadge project={detail} t={t} />
                {detail.use_case && (
                  <span
                    className="badge use-badge"
                    style={{
                      ["--cat" as string]: useCaseColor(detail.use_case).accent,
                      ["--cat-soft" as string]: useCaseColor(detail.use_case).wash,
                    }}
                  >
                    {ucLabel(detail.use_case)}
                  </span>
                )}
                {(detail.chips || []).map((id) => (
                  <span className="badge chip-badge" key={id} style={{ ["--tag" as string]: chipColor(id) }}>
                    <i className="tag-dot" aria-hidden="true" />
                    {chipLabel(id)}
                  </span>
                ))}
              </div>
              <h2>{pt(detail).name}</h2>
              {pt(detail).name !== detail.name && <p className="zh orig-name">{detail.name}</p>}
              {detail.image_credit && <p className="photo-credit">{detail.image_credit}</p>}
              {(detail.images || []).length > 1 && (
                <div className="detail-gallery">
                  {(detail.images || []).map((src) => (
                    <img key={src} src={src} alt={detail.image_credit || detail.name} />
                  ))}
                </div>
              )}
              {detail.video_url && (
                <p className="project-video">
                  <a href={detail.video_url} target="_blank" rel="noreferrer">
                    Video
                  </a>
                </p>
              )}
              <p className={`price-pill ${storefrontOffer(detail, prices[detail.id]).kind}`}>
                {formatStorefrontPill(storefrontOffer(detail, prices[detail.id]), t)}
              </p>
              <p><span className="fact-label">{t("solves")}</span>{pt(detail).tagline}</p>
              {lang !== "en" && pt(detail).tagline !== detail.tagline && <p className="zh orig-tagline">{detail.tagline}</p>}
              {chipDisplay(detail) && (
                <p className="chip-fact"><span className="fact-label">{t("chipUsed")}</span><b>{chipDisplay(detail)}</b></p>
              )}
              <div className="meta">
                <span>{catLabel(detail.category)}</span>
                <span>{detail.subcategory}</span>
                <span>★ {formatStars(detail.stars)}</span>
              </div>
              <BuyPanel
                project={detail}
                price={prices[detail.id]}
                t={t}
                onBuy={() => {
                  const offer = storefrontOffer(detail, prices[detail.id]);
                  if (offer.kind === "in_stock") openStorefrontProject(detail);
                  else orderCustomBuild(detail);
                }}
                onInquire={() => setInquiry(detail)}
                onCustomBuild={() => orderCustomBuild(detail)}
              />
              <PricePoll projectId={detail.id} t={t} />
              <div className="card-actions">
                {detail.build_review?.report?.startsWith("https://") && (
                  <a href={detail.build_review.report} target="_blank" rel="noreferrer">
                    {lang === "zh" ? "实测报告" : "Test report"} · {detail.build_review.version}
                  </a>
                )}
                {detail.id === "github-griffotron-fliptrack" && (
                  <a href="/projects/fliptrack/?utm_source=index">{lang === "zh" ? "试试翻点屏" : "Try the display"}</a>
                )}
                {isHardwareProject(detail) && !detail.showcase && (
                  <button className="ghost" type="button" onClick={() => setInquiry(detail)}>
                    {t("preorderCta")}
                  </button>
                )}
                <button className="feed" onClick={() => feedToAi(detail)}>
                  {copied === `feed-${detail.id}` ? t("copiedForAi") : t("feed")}
                </button>
                <a href={detail.url} target="_blank" rel="noreferrer">
                  {t("sourceRepo")}
                </a>
                <button
                  className="ghost"
                  onClick={() => {
                    stopPandaSpeech();
                    setDetail(null);
                    setPandaSpeak(false);
                  }}
                >
                  {t("close")}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {claimOpen && <ClaimStamp query={claimQuery} onClose={() => setClaimOpen(false)} t={t} lang={lang} />}

      {inquiry && (
        <InquiryForm
          project={inquiry}
          projectName={pt(inquiry).name}
          t={t}
          onClose={() => setInquiry(null)}
        />
      )}

      {orderProject && (
        <OrderForm
          project={orderProject}
          projectName={pt(orderProject).name}
          price={prices[orderProject.id]}
          t={t}
          lang={lang}
          pandaPitchText={pandaPitch(orderProject, {
            lang,
            title: pt(orderProject).name,
            tagline: pt(orderProject).tagline,
            price: prices[orderProject.id],
          })}
          pandaAutoSpeak={pandaSpeak && Boolean(orderProject.ab_shop_sku)}
          onClose={() => {
            stopPandaSpeech();
            setOrderProject(null);
            setPandaSpeak(false);
            if ((shopSkuFromPath() || "").startsWith("custom:")) {
              setShopView(false);
              window.history.pushState(null, "", lang !== "en" ? `/?lang=${lang}` : "/");
            }
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}

      <footer>
        <p>{t("footer1")}</p>
        <p>{t("footer2")}</p>
        <p>
          <a href="mailto:hello@alreadybuild.com">hello@alreadybuild.com</a>
          {" · "}
          <a href="/giveaway">{t("navGiveaway")}</a>
          {" · "}
          <a href="/gaps">{t("navGaps")}</a>
          {" · "}
          <a href="/SKILL.md">{t("epSkill")}</a>
        </p>
        <p className="footer-social">
          <a href="https://www.youtube.com/@alreadybuild" target="_blank" rel="noreferrer">YouTube</a>
          <a href="https://www.facebook.com/alreadybuild" target="_blank" rel="noreferrer">Facebook</a>
          <a href="https://www.tiktok.com/@alreadybuild" target="_blank" rel="noreferrer">TikTok</a>
          <a href="https://x.com/AlreadyBuild" target="_blank" rel="noreferrer">X</a>
          <a href="https://www.instagram.com/alreadybuildai/" target="_blank" rel="noreferrer">Instagram</a>
        </p>
        <p>
          EDC Glasses · <a href="https://edcglasses.com">edcglasses.com</a> · EDC Glasses. Make Your Life Easier.
        </p>
        <p>{t("disclaimer")}</p>
      </footer>
    </div>
  );
}

function RebuildBadge({ project, t }: { project: Project; t: TFunc }) {
  const estimate = estimateRebuild(project);
  return (
    <span className="tokens rebuild-badge" title={t("rebuildHint")}>
      {t("rebuildBadge", { tokens: formatMillions(estimate.millions), usd: formatUsd(estimate.usd) })}
    </span>
  );
}

function ProjectCard({
  project,
  onOpen,
  lang,
  t,
  text,
  price,
}: {
  project: Project;
  onOpen: () => void;
  lang: Lang;
  t: TFunc;
  text: { name: string; tagline: string };
  price?: PublicPrice;
}) {
  const offer = storefrontOffer(project, price);
  return (
    <article
      className={`card ${DOMAIN_CLASS[project.domain]}${project.mcu ? " tagged" : ""}${isInStockLead(project.ab_id) ? " pinned" : ""}`}
      style={{ ["--tag" as string]: chipBanner(project).accent }}
    >
      <button className="card-hit" onClick={onOpen} aria-label={`${t("open")} ${text.name}`}>
        <Cover project={project} lang={lang} t={t} />
      </button>
      <div className="card-body">
        <h3>
          <button className="title-hit" onClick={onOpen}>
            {text.name}
          </button>
        </h3>
        <p className={`price-pill ${offer.kind}`}>{formatStorefrontPill(offer, t)}</p>
        <p className="tagline">{shortSummary(text.tagline, 45)}</p>
      </div>
    </article>
  );
}
