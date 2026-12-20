import { useEffect, useState, type FormEvent } from "react";
import IdeaStamp, { type IdeaStampData } from "./IdeaStamp";
import type { Lang, TFunc } from "./i18n";

type Wish = {
  id: string;
  idea: string;
  idea_zh?: string;
  description?: string;
  votes: number;
  seed?: boolean;
  claims?: { url: string }[];
  stamp_id?: string;
  stamp_timestamp?: string;
  created_at?: string;
  sha256?: string;
  anchor_status?: string;
};

type ZeroHit = {
  query: string;
  language: string;
  count: number;
  seed?: boolean;
};

type GapPayload = {
  disclaimer?: string;
  zero_hit_queries: ZeroHit[];
  wishes: Wish[];
};

async function loadGaps(): Promise<GapPayload> {
  try {
    const live = await fetch("/api/gaps", { cache: "no-store" });
    if (live.ok) return live.json();
  } catch {
    // Static snapshot keeps the board readable if the function is unavailable.
  }
  const fallback = await fetch("/gaps.json");
  if (!fallback.ok) throw new Error("Gap Board unavailable");
  return fallback.json();
}

function toStamp(wish: Wish): IdeaStampData | null {
  if (!wish.stamp_id || !wish.sha256) return null;
  return {
    stamp_id: wish.stamp_id,
    title: wish.idea,
    idea: wish.idea,
    description: wish.description || wish.idea_zh,
    timestamp: wish.stamp_timestamp || wish.created_at,
    sha256: wish.sha256,
    anchor_status: wish.anchor_status,
  };
}

export default function Gaps({ t, lang }: { t: TFunc; lang: Lang }) {
  const [data, setData] = useState<GapPayload | null>(null);
  const [error, setError] = useState("");
  const [idea, setIdea] = useState("");
  const [description, setDescription] = useState("");
  const [claimUrls, setClaimUrls] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [freshStamp, setFreshStamp] = useState<IdeaStampData | null>(null);
  const [openStamp, setOpenStamp] = useState<IdeaStampData | null>(null);

  async function refresh() {
    const payload = await loadGaps();
    setData(payload);
  }

  useEffect(() => {
    refresh().catch((err: Error) => setError(err.message));
  }, []);

  function errorText(payload: { error?: string }) {
    if (payload.error === "rate_limited") return t("rateLimited");
    return payload.error || t("requestFailed");
  }

  async function post(path: string, body: Record<string, string>) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(errorText(payload));
    return payload;
  }

  async function submitWish(event: FormEvent) {
    event.preventDefault();
    setNotice("");
    try {
      const payload = await post("/api/wishes", { idea, description });
      setIdea("");
      setDescription("");
      setFreshStamp(payload.stamp || toStamp(payload.wish));
      setNotice(t("wishPosted"));
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("couldNotPost"));
    }
  }

  async function upvote(id: string) {
    setNotice("");
    try {
      await post(`/api/wishes/${id}/upvote`, {});
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("couldNotUpvote"));
    }
  }

  async function claim(id: string) {
    setNotice("");
    try {
      await post(`/api/wishes/${id}/claim`, { url: claimUrls[id] || "" });
      setClaimUrls((current) => ({ ...current, [id]: "" }));
      setNotice(t("claimSaved"));
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("couldNotClaim"));
    }
  }

  async function openWishStamp(wish: Wish) {
    const local = toStamp(wish);
    if (local) setOpenStamp(local);
    try {
      const key = wish.stamp_id || wish.id;
      const response = await fetch(`/api/stamps/${encodeURIComponent(key)}`);
      if (response.ok) setOpenStamp(await response.json());
    } catch {
      // Keep the local stamp card if verification is unavailable.
    }
  }

  return (
    <section className="gaps">
      <div className="section-head">
        <p className="kicker">{t("gapsKicker")}</p>
        <h2>{t("gapsTitle")}</h2>
        <p>{t("gapsDesc")}</p>
      </div>
      <p className="disclaimer">{t("disclaimer")}</p>
      {error && <p className="empty">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      <form className="wish-form" onSubmit={submitWish}>
        <label>
          {t("wishLabel")}
          <input
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder={t("wishPlaceholder")}
            maxLength={120}
          />
        </label>
        <label>
          {t("descLabel")}
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t("descPlaceholder")}
            maxLength={120}
          />
        </label>
        <button type="submit">{t("postWish")}</button>
      </form>

      {freshStamp && <IdeaStamp stamp={freshStamp} t={t} lang={lang} />}

      <div className="gap-grid">
        <article>
          <h3>{t("topZero")}</h3>
          <ul className="gap-list">
            {(data?.zero_hit_queries || []).map((item) => (
              <li key={item.query}>
                <strong>{item.query}</strong>
                <span>
                  {item.count}× · {item.language}
                  {item.seed ? ` · ${t("seedExample")}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h3>{t("wishWall")}</h3>
          <ul className="wish-list">
            {(data?.wishes || []).map((wish) => (
              <li key={wish.id}>
                <div>
                  <strong>{wish.idea}</strong>
                  {wish.idea_zh && wish.idea_zh !== wish.idea && <em>{wish.idea_zh}</em>}
                  <span>
                    {t("wantThis", { n: wish.votes })}
                    {wish.stamp_id ? ` · ${wish.stamp_id}` : ""}
                    {wish.seed ? ` · ${t("seedExample")}` : ""}
                  </span>
                  {(wish.claims || []).map((item) => (
                    <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                      {t("claimLabel", { url: item.url })}
                    </a>
                  ))}
                </div>
                <div className="wish-actions">
                  <button type="button" onClick={() => upvote(wish.id)}>
                    {t("wantToo")}
                  </button>
                  <button type="button" onClick={() => openWishStamp(wish)}>
                    {t("stampShare")}
                  </button>
                  <input
                    value={claimUrls[wish.id] || ""}
                    onChange={(event) =>
                      setClaimUrls((current) => ({ ...current, [wish.id]: event.target.value }))
                    }
                    placeholder={t("claimUrlPlaceholder")}
                  />
                  <button type="button" onClick={() => claim(wish.id)}>
                    {t("claimBtn")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {openStamp && (
        <div className="stamp-modal" role="dialog" aria-label={t("stampKicker")}>
          <IdeaStamp stamp={openStamp} onClose={() => setOpenStamp(null)} t={t} lang={lang} />
        </div>
      )}
    </section>
  );
}
