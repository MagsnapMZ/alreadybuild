import { useEffect, useState, type FormEvent } from "react";
import { copyText } from "./feed";
import { INSTALL_CURL, INSTALL_PROMPT } from "./fulfillment";
import type { TFunc } from "./i18n";

type GiveawayStatus = {
  round?: string;
  status?: string;
  prize?: string;
  ends_at?: string;
  entries_count?: number;
  commitment?: string;
};

export default function Giveaway({
  t,
  onClose,
  page = false,
}: {
  t: TFunc;
  onClose?: () => void;
  page?: boolean;
}) {
  const [status, setStatus] = useState<GiveawayStatus | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [follow, setFollow] = useState({ youtube: false, facebook: false, tiktok: false, x: false });
  const [contribution, setContribution] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState("");
  const [draw, setDraw] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch("/api/giveaway")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (!payload) return;
        setStatus({
          round: payload.round,
          status: payload.status,
          prize: payload.prize,
          ends_at: payload.ends_at,
          entries_count: payload.entries_count,
          commitment: payload.commitment,
        });
      })
      .catch(() => undefined);
    fetch("/api/giveaway/draw")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload?.status === "drawn") setDraw(payload);
      })
      .catch(() => undefined);
  }, []);

  async function markCopied(label: string, value: string) {
    await copyText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1600);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/giveaway/enter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), entry_code: code.trim(), follow, contribution: contribution.trim(), website }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error === "invalid_entry_code" ? t("giveawayBadCode") : t("giveawayError"));
      }
      setResult(payload.message || t("giveawaySuccess", { n: payload.entry_no }));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("giveawayError"));
    } finally {
      setBusy(false);
    }
  }

  const ends = (status?.ends_at || "2027-01-11").slice(0, 10);
  const body = (
    <article className={page ? "giveaway-page" : "inquiry-card giveaway-card"}>
      <h2>{t("giveawayTitle")}</h2>
      <p className="giveaway-lead">{t("giveawayLead", { date: ends })}</p>
      <div className="giveaway-copy">
        <button type="button" className="pill-btn" onClick={() => markCopied("prompt", INSTALL_PROMPT)}>
          {copied === "prompt" ? t("copied") : t("giveawayCopyInstall")}
        </button>
        <button type="button" className="pill-btn ghost" onClick={() => markCopied("curl", INSTALL_CURL)}>
          {copied === "curl" ? t("copied") : t("giveawayCopyCurl")}
        </button>
      </div>
      <form onSubmit={submit} className="giveaway-form">
        <label>
          {t("inquiryEmail")}
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          {t("giveawayCode")}
          <input required value={code} onChange={(event) => setCode(event.target.value)} placeholder={t("giveawayCodePlaceholder")} />
        </label>
        <fieldset className="giveaway-follow">
          <legend>{t("giveawayBonus")}</legend>
          {(
            [
              ["youtube", t("followYoutube")],
              ["facebook", t("followFacebook")],
              ["tiktok", t("followTiktok")],
              ["x", t("followX")],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={follow[key]}
                onChange={(event) => setFollow((current) => ({ ...current, [key]: event.target.checked }))}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <label>
          {t("giveawayContribute")}
          <input
            value={contribution}
            maxLength={500}
            placeholder={t("giveawayContributePlaceholder")}
            onChange={(event) => setContribution(event.target.value)}
          />
        </label>
        <label className="inquiry-hp" aria-hidden="true">
          {t("inquiryHoneypot")}
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
        {notice && <p className="inquiry-error">{notice}</p>}
        {result && <p className="inquiry-success">{result}</p>}
        <button type="submit" className="inquiry-submit" disabled={busy}>
          {busy ? t("orderSubmitting") : t("giveawayEnter")}
        </button>
      </form>
      <p className="giveaway-footnote">
        {t("giveawayRules")}
        {status?.commitment ? ` · ${status.commitment}` : ""}
      </p>
      {draw && (
        <pre className="draw-box">{JSON.stringify({ winners: draw.winners, seed: draw.seed, entries_sha256: draw.entries_sha256 }, null, 2)}</pre>
      )}
      {onClose && (
        <button type="button" className="ghost" onClick={onClose}>
          {t("close")}
        </button>
      )}
    </article>
  );

  if (page) return <section className="giveaway-wrap">{body}</section>;
  return (
    <div className="inquiry-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div onClick={(event) => event.stopPropagation()}>{body}</div>
    </div>
  );
}
