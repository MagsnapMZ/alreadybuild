import { useEffect, useMemo, useState } from "react";
import taxonomyJson from "../data/taxonomy.json";
import ClaimStamp from "./ClaimStamp";
import { chipLabel, liveChipFamilies, projectHasChip } from "./chips";
import Cover from "./cover";
import {
  CANONICAL_LLMS,
  copyText,
  feedPrompt,
  mcpConfig,
  originUrl,
  tokensSavedLabel,
  universalPrompt,
} from "./feed";
import Gaps from "./Gaps";
import { closestProjects, DISCLAIMER, needsDisclaimer, overlapLabel, overlapLevel, REPRO_LABELS } from "./health";
import { searchProjects } from "./search";
import type { Access, Deliverable, Domain, IndexPayload, Project, Taxonomy } from "./types";

const taxonomy = taxonomyJson as Taxonomy;

const DOMAIN_CLASS: Record<Domain, string> = {
  Hardware: "hw",
  Software: "sw",
  Hybrid: "hy",
};

type QuickFilter = "all" | Domain | "commercial" | "oshw";

function formatStars(value: number) {
  if (!value) return "—";
  if (value >= 1000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return String(value);
}

function isGapsPath() {
  return window.location.pathname.replace(/\/$/, "") === "/gaps";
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
    tab: (params.get("tab") === "picks" ? "picks" : "index") as "index" | "picks",
  };
}

function licenseBadge(project: Project) {
  if (project.commercial_product) return "Commercial";
  if (project.commercial_ok) return `${project.license} · Commercial OK`;
  return `${project.license} · Check License`;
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
  const [tab, setTab] = useState<"index" | "picks">(initial.tab);
  const [copied, setCopied] = useState("");
  const [toast, setToast] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gapsView, setGapsView] = useState(isGapsPath());
  const [detail, setDetail] = useState<Project | null>(null);
  const [claimOpen, setClaimOpen] = useState(false);

  useEffect(() => {
    fetch("/index.json")
      .then((response) => {
        if (!response.ok) throw new Error("index.json unavailable");
        return response.json();
      })
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    const onPop = () => setGapsView(isGapsPath());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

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
    if (tab === "picks") params.set("tab", "picks");
    const next = params.toString();
    const url = next ? `/?${next}` : "/";
    window.history.replaceState(null, "", url);
  }, [query, domain, category, subcategory, access, commercialOnly, oshwOnly, deliverable, chip, tab, gapsView]);

  useEffect(() => {
    if (!detail && !claimOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDetail(null);
        setClaimOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, claimOpen]);

  const projects = data?.projects || [];
  const selectedCategory = taxonomy.categories.find((item) => item.name === category);

  const filtered = useMemo(() => {
    let rows = tab === "picks" ? projects.filter((project) => project.featured) : projects;
    rows = searchProjects(rows, query);
    return rows.filter((project) => {
      if (domain && project.domain !== domain) return false;
      if (category && project.category !== category) return false;
      if (subcategory && project.subcategory !== subcategory) return false;
      if (access && project.access !== access) return false;
      if (commercialOnly && !project.commercial_product) return false;
      if (oshwOnly && project.source !== "oshwhub") return false;
      if (deliverable && !project.deliverables.includes(deliverable)) return false;
      if (chip && !projectHasChip(project, chip)) return false;
      return true;
    });
  }, [projects, query, domain, category, subcategory, access, commercialOnly, oshwOnly, deliverable, chip, tab]);

  const picks = projects.filter((project) => project.featured);
  const chipFamilies = liveChipFamilies(projects, data?.taxonomy?.chips || []);
  const searching = query.trim().length > 0;
  const overlap = overlapLevel(filtered.length);
  const closest = closestProjects(filtered);
  const zeroResults = Boolean(data) && searching && filtered.length === 0;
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

  async function markCopied(label: string, value: string, toastText = "Copied") {
    await copyText(value);
    setCopied(label);
    setToast(toastText);
    window.setTimeout(() => {
      setCopied("");
      setToast("");
    }, 1800);
  }

  async function feedToAi(project: Project) {
    await markCopied(`feed-${project.id}`, feedPrompt(project), "Copied for your AI ✓");
  }

  function shareCard() {
    const status = filtered.length
      ? `IDEA HEALTH CHECK · ${overlapLabel(overlap)} · ${filtered.length} matches`
      : "IDEA HEALTH CHECK · 0 matches yet";
    const lines = [
      status,
      query ? `"${query}"` : "AlreadyBuild (AB)",
      ...closest.map(
        (project, index) =>
          `${index + 1}. ${project.ab_id} ${project.name} · ${REPRO_LABELS[project.reproducibility_status] || project.reproducibility_status}`,
      ),
    ];
    if (needsDisclaimer(filtered.length)) lines.push(DISCLAIMER);
    lines.push("Don't burn tokens rebuilding what's already built. Check AB first.");
    lines.push(window.location.href);
    return lines.join("\n");
  }

  function goIndex() {
    setGapsView(false);
    setTab("index");
  }

  function applyQuick(next: QuickFilter) {
    setOshwOnly(next === "oshw");
    setCommercialOnly(next === "commercial");
    setDomain(next === "Hardware" || next === "Software" || next === "Hybrid" ? next : "");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="/" onClick={() => setGapsView(false)}>
          <span className="mark">
            <img src="/logo-panda.png" alt="" width="36" height="36" />
          </span>
          <span>
            <strong>AlreadyBuild</strong>
            <em>(AB)</em>
          </span>
        </a>
        <nav>
          <button className={!gapsView && tab === "index" ? "nav-on" : ""} onClick={goIndex}>
            Index
          </button>
          <button
            className={!gapsView && tab === "picks" ? "nav-on" : ""}
            onClick={() => {
              setGapsView(false);
              setTab("picks");
            }}
          >
            Daily Picks
          </button>
          <button className={gapsView ? "nav-on" : ""} onClick={() => setGapsView(true)}>
            Gap Board
          </button>
          <a href="#ask-ai">Ask Your AI</a>
        </nav>
      </header>

      {!gapsView && chipFamilies.length > 0 && (
        <div className="chip-bar" role="navigation" aria-label="Chip and board platforms">
          <span className="chip-bar-label">MCU / Chip</span>
          <button className={!chip ? "chip on" : "chip"} onClick={() => setChip("")}>
            All boards
          </button>
          {chipFamilies.map((family) => (
            <button
              key={family.id}
              className={chip === family.id ? "chip on" : "chip"}
              onClick={() => {
                setGapsView(false);
                setTab("index");
                setChip(chip === family.id ? "" : family.id);
              }}
            >
              {family.label} <em>{family.count}</em>
            </button>
          ))}
        </div>
      )}

      <section className="hero">
        <p className="kicker">PURE REDIRECTION INDEX · HARDWARE · SOFTWARE · HYBRID · COMMERCIAL</p>
        <h1>Don't burn tokens rebuilding what's already built. Check AB first.</h1>
        <p className="slogan">Before you build anything, check AlreadyBuild.</p>
        {!gapsView && (
          <>
            <label className="search">
              <span>Search the library</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="What do you want to build? Check before you burn tokens..."
                autoFocus
              />
            </label>
            <div className="ai-bar">
              <div>
                <strong>Add to your AI (MCP / llms.txt)</strong>
                <span>One-click copy for agents. AlreadyBuild stays a redirection index.</span>
              </div>
              <div className="ai-bar-actions">
                <button onClick={() => markCopied("llms-bar", CANONICAL_LLMS, "Copied for your AI ✓")}>
                  {copied === "llms-bar" ? "Copied" : "Copy llms.txt"}
                </button>
                <button className="ghost" onClick={() => markCopied("mcp-bar", mcpConfig(), "Copied for your AI ✓")}>
                  {copied === "mcp-bar" ? "Copied" : "Copy MCP config"}
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {gapsView ? (
        <Gaps />
      ) : (
        <>
          {searching && data && !zeroResults && (
            <section className={`viral health ${filtered.length ? "built" : "open"}`}>
              <div>
                <p className="viral-kicker">IDEA HEALTH CHECK · 想法体检卡片</p>
                <h2>
                  {overlapLabel(overlap)} ·{" "}
                  {filtered.length === 1 ? "1 match" : `${filtered.length} matches`}
                </h2>
                <p>
                  “{query}” · Open the originals before you rebuild.
                </p>
                {closest.length > 0 && (
                  <ol className="closest">
                    {closest.map((project) => (
                      <li key={project.id}>
                        <span className="ab-id">{project.ab_id}</span>
                        <a href={project.url} target="_blank" rel="noreferrer">
                          {project.name}
                        </a>
                        <span className={`status ${project.reproducibility_status}`}>
                          {REPRO_LABELS[project.reproducibility_status] || project.reproducibility_status}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
                {needsDisclaimer(filtered.length) && <p className="disclaimer">{DISCLAIMER}</p>}
              </div>
              <div className="viral-actions">
                <button onClick={() => markCopied("card", shareCard())}>
                  {copied === "card" ? "Copied" : "Copy Share Card"}
                </button>
                <button className="ghost" onClick={() => markCopied("link", window.location.href)}>
                  {copied === "link" ? "Copied" : "Copy Link"}
                </button>
              </div>
            </section>
          )}

          <section className="directory">
            <div className="section-head">
              <h2>
                {tab === "picks"
                  ? "Daily Picks"
                  : chip
                    ? `${chipLabel(chip)} builds`
                    : searching
                      ? "Search results"
                      : "Model library"}
              </h2>
              <p>
                {data ? `${filtered.length} shown · ${data.count} indexed` : "Loading live index…"}
                {chip ? ` · ${chipLabel(chip)}` : ""}
                {error ? ` · ${error}` : ""}
              </p>
            </div>

            <div className="quick-pills">
              {(
                [
                  ["all", "All"],
                  ["Hardware", "Hardware"],
                  ["Software", "Software"],
                  ["Hybrid", "Hybrid"],
                  ["commercial", "Commercial"],
                  ["oshw", "OSHWHub 中文开源"],
                ] as [QuickFilter, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  className={`chip ${id === "Hardware" ? "hw" : id === "Software" ? "sw" : id === "Hybrid" ? "hy" : id === "commercial" ? "commercial" : ""} ${quick === id ? "on" : ""}`}
                  onClick={() => applyQuick(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <button className="filter-toggle" onClick={() => setFiltersOpen((value) => !value)}>
              {filtersOpen ? "Hide filters" : "More filters"}
            </button>

            <div className={`filters ${filtersOpen ? "open" : ""}`}>
              <div className="chip-row">
                {(["Free", "Paid Kit", "Freemium", "Paid"] as Access[]).map((item) => (
                  <button
                    key={item}
                    className={`chip access ${item.toLowerCase().replace(" ", "-")} ${access === item ? "on" : ""}`}
                    onClick={() => setAccess(access === item ? "" : item)}
                  >
                    {item === "Free" ? "FREE" : item === "Paid" ? "PAID" : item.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="selects">
                <label>
                  Category
                  <select
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      setSubcategory("");
                    }}
                  >
                    <option value="">All categories</option>
                    {taxonomy.categories.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name} · {item.name_zh}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Subcategory
                  <select
                    value={subcategory}
                    onChange={(event) => setSubcategory(event.target.value)}
                    disabled={!selectedCategory}
                  >
                    <option value="">All subcategories</option>
                    {(selectedCategory?.subcategories || []).map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name} · {item.name_zh}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Deliverable
                  <select
                    value={deliverable}
                    onChange={(event) => setDeliverable(event.target.value as Deliverable | "")}
                  >
                    <option value="">Any deliverable</option>
                    {taxonomy.deliverables.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {data && !searching && filtered.length === 0 ? (
              <p className="empty">No indexed projects match this chip and filter combination.</p>
            ) : zeroResults ? (
              <article className="claim-empty">
                <p className="kicker">ZERO-HIT · CLAIM THE STAMP</p>
                <h2>Not in our library yet — you might be first!</h2>
                <p>
                  “{query}” is not in the AlreadyBuild index. Claim a permanent Global-First Idea Stamp and post it to the
                  Gap Board.
                </p>
                <p className="disclaimer">{DISCLAIMER}</p>
                <button className="claim-cta" onClick={() => setClaimOpen(true)}>
                  Claim Global Idea Stamp (AB-#...) & Post to Gap Board
                </button>
              </article>
            ) : (
              <div className="grid">
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    copied={copied}
                    onOpen={() => setDetail(project)}
                    onFeed={() => feedToAi(project)}
                  />
                ))}
              </div>
            )}
          </section>

          {tab === "index" && !searching && !chip && picks.length > 0 && (
            <section className="picks">
              <div className="section-head">
                <h2>Daily Picks</h2>
                <p>Three standout hardware + software hooks for today's promo.</p>
              </div>
              <div className="pick-grid">
                {picks.map((project, index) => (
                  <button
                    key={project.id}
                    className={`pick ${DOMAIN_CLASS[project.domain]}`}
                    onClick={() => setDetail(project)}
                  >
                    <span>
                      0{index + 1} · {project.ab_id}
                    </span>
                    <strong>{project.name}</strong>
                    <em>{project.hook}</em>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="ask" id="ask-ai">
            <div className="ask-head">
              <p className="kicker">ASK YOUR AI TO CHECK AB</p>
              <h2>Connect Your AI to AB</h2>
              <p>
                Tell your agent: “I have an idea for X — check AB first.” Copy a prompt, MCP config, or endpoint.
              </p>
            </div>
            <div className="ask-grid">
              <article>
                <header>
                  <h3>Universal AI Prompt</h3>
                  <button onClick={() => markCopied("prompt", universalPrompt())}>
                    {copied === "prompt" ? "Copied" : "Copy"}
                  </button>
                </header>
                <pre>{universalPrompt()}</pre>
              </article>
              <article>
                <header>
                  <h3>MCP Server Config</h3>
                  <button onClick={() => markCopied("mcp", mcpConfig())}>
                    {copied === "mcp" ? "Copied" : "Copy"}
                  </button>
                </header>
                <pre>{mcpConfig()}</pre>
              </article>
            </div>
            <div className="endpoints">
              {[
                ["/llms.txt", "Short agent overview"],
                ["/llms-full.txt", "Full catalog"],
                ["/index.json", "Structured API"],
                ["/SKILL.md", "Installable agent skill"],
                ["/gaps", "Gap Board / Wish Wall"],
                ["/api/gaps", "Gap Board JSON"],
              ].map(([path, label]) => (
                <div className="endpoint" key={path}>
                  <div>
                    <code>{path}</code>
                    <span>{label}</span>
                  </div>
                  <div className="endpoint-actions">
                    <a href={path} target="_blank" rel="noreferrer">
                      Open
                    </a>
                    <button onClick={() => markCopied(path, `${originUrl()}${path}`)}>
                      {copied === path ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {detail && (
        <div className="detail-modal" role="dialog" aria-label={detail.name} onClick={() => setDetail(null)}>
          <article className={`detail-card ${DOMAIN_CLASS[detail.domain]}`} onClick={(event) => event.stopPropagation()}>
            <Cover project={detail} />
            <div className="detail-body">
              <div className="card-top">
                <span className="ab-id">{detail.ab_id}</span>
                <span className={`pill ${DOMAIN_CLASS[detail.domain]}`}>{detail.domain}</span>
                <span className={`status ${detail.reproducibility_status}`}>
                  {REPRO_LABELS[detail.reproducibility_status] || "Active"}
                </span>
                <span className="badge license">{licenseBadge(detail)}</span>
                <span className="tokens">{tokensSavedLabel(detail)}</span>
                {(detail.chips || []).map((id) => (
                  <span className="badge chip-badge" key={id}>
                    {chipLabel(id)}
                  </span>
                ))}
              </div>
              <h2>{detail.name}</h2>
              {detail.name_zh && detail.name_zh !== detail.name && <p className="zh">{detail.name_zh}</p>}
              <p>{detail.tagline}</p>
              <p className="zh">{detail.tagline_zh}</p>
              <div className="meta">
                <span>{detail.category}</span>
                <span>{detail.subcategory}</span>
                <span>★ {formatStars(detail.stars)}</span>
              </div>
              <div className="card-actions">
                <button className="feed" onClick={() => feedToAi(detail)}>
                  Feed to AI / 一键喂给 AI
                </button>
                <a href={detail.url} target="_blank" rel="noreferrer">
                  Source / Repo
                </a>
                <button className="ghost" onClick={() => setDetail(null)}>
                  Close
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {claimOpen && <ClaimStamp query={query.trim()} onClose={() => setClaimOpen(false)} />}

      {toast && <div className="toast">{toast}</div>}

      <footer>
        <p>AlreadyBuild (AB) stores metadata only and redirects to the original URL.</p>
        <p>Don't burn tokens rebuilding what's already built. Check AB first.</p>
        <p>{DISCLAIMER}</p>
      </footer>
    </div>
  );
}

function ProjectCard({
  project,
  copied,
  onOpen,
  onFeed,
}: {
  project: Project;
  copied: string;
  onOpen: () => void;
  onFeed: () => void;
}) {
  return (
    <article className={`card ${DOMAIN_CLASS[project.domain]}`}>
      <button className="card-hit" onClick={onOpen} aria-label={`Open ${project.name}`}>
        <Cover project={project} />
      </button>
      <div className="card-body">
        <div className="card-top">
          <span className="ab-id">{project.ab_id}</span>
          <span className={`status ${project.reproducibility_status}`}>
            {REPRO_LABELS[project.reproducibility_status] || "Active"}
          </span>
          <span className="badge license">{licenseBadge(project)}</span>
          <span className="tokens">{tokensSavedLabel(project)}</span>
        </div>
        <h3>
          <button className="title-hit" onClick={onOpen}>
            {project.name}
          </button>
        </h3>
        {project.name_zh && project.name_zh !== project.name && <p className="zh">{project.name_zh}</p>}
        <p className="tagline">{project.tagline}</p>
        <div className="meta">
          <span className={`pill ${DOMAIN_CLASS[project.domain]}`}>{project.domain}</span>
          {project.commercial_product && <span className="pill commercial">Commercial</span>}
          {project.source === "oshwhub" && <span className="status bilingual">中文 / EN</span>}
          {(project.domain === "Hardware" || project.domain === "Hybrid") && project.mcu && (
            <span className="badge chip-badge">{chipLabel(project.mcu)}</span>
          )}
          <span>★ {formatStars(project.stars)}</span>
        </div>
        <div className="card-actions">
          <button className="feed" onClick={onFeed}>
            {copied === `feed-${project.id}` ? "Copied for your AI ✓" : "Feed to AI / 一键喂给 AI"}
          </button>
          <a href={project.url} target="_blank" rel="noreferrer">
            Source / Repo
          </a>
        </div>
      </div>
    </article>
  );
}
