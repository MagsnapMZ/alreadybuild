import { useEffect, useState, type FormEvent } from "react";
import IdeaStamp, { type IdeaStampData } from "./IdeaStamp";
import { DISCLAIMER } from "./health";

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

export default function Gaps() {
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

  async function post(path: string, body: Record<string, string>) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error === "rate_limited" ? "Rate limited. Try again in a minute." : payload.error || "Request failed");
    }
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
      setNotice("Wish posted. Your Idea Stamp is ready.");
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not post wish");
    }
  }

  async function upvote(id: string) {
    setNotice("");
    try {
      await post(`/api/wishes/${id}/upvote`, {});
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not upvote");
    }
  }

  async function claim(id: string) {
    setNotice("");
    try {
      await post(`/api/wishes/${id}/claim`, { url: claimUrls[id] || "" });
      setClaimUrls((current) => ({ ...current, [id]: "" }));
      setNotice("Claim link saved. AB only stores the URL.");
      await refresh();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not claim");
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
        <p className="kicker">GAP BOARD · 缺口榜 · WISH WALL · 想法许愿墙</p>
        <h2>AB Match v1 — zero money, zero login</h2>
        <p>
          Recurring unmet searches and wishes. Anyone can submit “我想做但没人做”, upvote “I want this too (+1)”,
          or drop an “I can build / Claim” link. Each new idea gets a free Idea Stamp / 创意出生证.
        </p>
      </div>
      <p className="disclaimer">{data?.disclaimer || DISCLAIMER}</p>
      {error && <p className="empty">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      <form className="wish-form" onSubmit={submitWish}>
        <label>
          Unmet idea / 我想做但没人做
          <input
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder="Open FPV goggles under $100 / 离线翻译眼镜"
            maxLength={120}
          />
        </label>
        <label>
          One-line description
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional detail for the Idea Stamp"
            maxLength={120}
          />
        </label>
        <button type="submit">Post wish</button>
      </form>

      {freshStamp && <IdeaStamp stamp={freshStamp} />}

      <div className="gap-grid">
        <article>
          <h3>Top zero-hit intents</h3>
          <ul className="gap-list">
            {(data?.zero_hit_queries || []).map((item) => (
              <li key={item.query}>
                <strong>{item.query}</strong>
                <span>
                  {item.count}× · {item.language}
                  {item.seed ? " · seed example" : ""}
                </span>
              </li>
            ))}
          </ul>
        </article>
        <article>
          <h3>Wish Wall</h3>
          <ul className="wish-list">
            {(data?.wishes || []).map((wish) => (
              <li key={wish.id}>
                <div>
                  <strong>{wish.idea}</strong>
                  {wish.idea_zh && <em>{wish.idea_zh}</em>}
                  <span>
                    {wish.votes} want this
                    {wish.stamp_id ? ` · ${wish.stamp_id}` : ""}
                    {wish.seed ? " · seed example" : ""}
                  </span>
                  {(wish.claims || []).map((item) => (
                    <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                      Claim: {item.url}
                    </a>
                  ))}
                </div>
                <div className="wish-actions">
                  <button type="button" onClick={() => upvote(wish.id)}>
                    I want this too (+1)
                  </button>
                  <button type="button" onClick={() => openWishStamp(wish)}>
                    Idea Stamp / Share
                  </button>
                  <input
                    value={claimUrls[wish.id] || ""}
                    onChange={(event) =>
                      setClaimUrls((current) => ({ ...current, [wish.id]: event.target.value }))
                    }
                    placeholder="https:// original build URL"
                  />
                  <button type="button" onClick={() => claim(wish.id)}>
                    I can build / Claim
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {openStamp && (
        <div className="stamp-modal" role="dialog" aria-label="Idea Stamp">
          <IdeaStamp stamp={openStamp} onClose={() => setOpenStamp(null)} />
        </div>
      )}
    </section>
  );
}
