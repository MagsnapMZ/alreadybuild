import { useState, type FormEvent } from "react";
import IdeaStamp, { type IdeaStampData } from "./IdeaStamp";
import type { Lang, TFunc } from "./i18n";

function toStamp(wish: {
  stamp_id?: string;
  idea?: string;
  description?: string;
  stamp_timestamp?: string;
  created_at?: string;
  sha256?: string;
  anchor_status?: string;
}): IdeaStampData | null {
  if (!wish.stamp_id || !wish.sha256) return null;
  return {
    stamp_id: wish.stamp_id,
    title: wish.idea,
    idea: wish.idea,
    description: wish.description,
    timestamp: wish.stamp_timestamp || wish.created_at,
    sha256: wish.sha256,
    anchor_status: wish.anchor_status,
  };
}

export default function ClaimStamp({
  query,
  onClose,
  t,
  lang,
}: {
  query: string;
  onClose: () => void;
  t: TFunc;
  lang: Lang;
}) {
  const [idea, setIdea] = useState(query.slice(0, 120));
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [stamp, setStamp] = useState<IdeaStampData | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setNotice("");
    setBusy(true);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idea, description: description || idea }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error === "rate_limited" ? t("rateLimited") : payload.error || t("couldNotStamp"));
      }
      setStamp(payload.stamp || toStamp(payload.wish));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("couldNotStamp"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stamp-modal" role="dialog" aria-label={t("claimStampTitle")}>
      {stamp ? (
        <IdeaStamp stamp={stamp} onClose={onClose} t={t} lang={lang} />
      ) : (
        <form className="claim-modal" onSubmit={submit}>
          <p className="kicker">{t("stampKicker")}</p>
          <h2>{t("claimStampTitle")}</h2>
          <p>{t("claimStampDesc")}</p>
          <p className="disclaimer">{t("disclaimer")}</p>
          <label>
            {t("ideaLabel")}
            <input value={idea} onChange={(event) => setIdea(event.target.value)} maxLength={120} required />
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
          {notice && <p className="notice">{notice}</p>}
          <div className="claim-actions">
            <button type="submit" disabled={busy || !idea.trim()}>
              {busy ? t("claiming") : t("claimCta")}
            </button>
            <button type="button" className="ghost" onClick={onClose}>
              {t("close")}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
