import { isReference } from "./reference.mjs";
import { useEffect, useState } from "react";
import type { TFunc } from "./i18n";

export const PRICE_TIERS = [20, 40, 80, 0] as const;
type Tier = (typeof PRICE_TIERS)[number];
type Counts = Record<string, number>;

function voterId() {
  try {
    let id = window.localStorage.getItem("ab-voter-id");
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem("ab-voter-id", id);
    }
    return id;
  } catch {
    return "anon";
  }
}

function storedVote(projectId: string): Tier | null {
  try {
    const value = Number(window.localStorage.getItem(`ab-price-vote:${projectId}`));
    return (PRICE_TIERS as readonly number[]).includes(value) && window.localStorage.getItem(`ab-price-vote:${projectId}`) !== null
      ? (value as Tier)
      : null;
  } catch {
    return null;
  }
}

type Props = { projectId: string; t: TFunc };
export default function PricePoll(props: Props) {
  return isReference(props.projectId) ? null : <Poll {...props} />;
}

function Poll({ projectId, t }: Props) {
  const [vote, setVote] = useState<Tier | null>(() => storedVote(projectId));
  const [counts, setCounts] = useState<Counts | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setVote(storedVote(projectId));
    setCounts(null);
    let alive = true;
    fetch(`/api/price-votes?project=${encodeURIComponent(projectId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no api"))))
      .then((data) => {
        if (alive && data?.counts) setCounts(data.counts);
      })
      .catch(() => {
        /* static-only deploy: results fall back to this browser's vote */
      });
    return () => {
      alive = false;
    };
  }, [projectId]);

  async function cast(tier: Tier) {
    if (busy) return;
    setBusy(true);
    const previous = vote;
    setVote(tier);
    try {
      window.localStorage.setItem(`ab-price-vote:${projectId}`, String(tier));
    } catch {
      /* ignore */
    }
    // Optimistic local tally when the API is unreachable.
    setCounts((current) => {
      const next: Counts = { "20": 0, "40": 0, "80": 0, "0": 0, ...(current || {}) };
      if (previous !== null && next[String(previous)] > 0) next[String(previous)] -= 1;
      next[String(tier)] = (next[String(tier)] || 0) + 1;
      return next;
    });
    try {
      const response = await fetch("/api/price-votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project_id: projectId, tier, voter: voterId() }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data?.counts) setCounts(data.counts);
      }
    } catch {
      /* keep optimistic tally */
    } finally {
      setBusy(false);
    }
  }

  const total = counts ? PRICE_TIERS.reduce<number>((sum, tier) => sum + (counts[String(tier)] || 0), 0) : 0;
  const labels: Record<Tier, string> = {
    20: t("priceTier20"),
    40: t("priceTier40"),
    80: t("priceTier80"),
    0: t("priceTier0"),
  };

  return (
    <details className="price-poll">
      <summary>{t("pricePollTitle")}</summary>
      <div className="price-poll-head">
        <strong>{t("pricePollTitle")}</strong>
        <span>{vote === null ? t("pricePollHint") : t("pricePollTotal", { total })}</span>
      </div>
      <div className="price-poll-options">
        {PRICE_TIERS.map((tier) => {
          const count = counts?.[String(tier)] || 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const mine = vote === tier;
          return (
            <button
              key={tier}
              type="button"
              className={`price-option${mine ? " mine" : ""}`}
              disabled={busy}
              aria-pressed={mine}
              onClick={() => cast(tier)}
            >
              {vote !== null && <span className="price-bar" style={{ width: `${pct}%` }} aria-hidden="true" />}
              <span className="price-label">{labels[tier]}</span>
              {vote !== null && (
                <span className="price-result">
                  {pct}% · {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </details>
  );
}
