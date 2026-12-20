import { useState } from "react";
import type { Lang, TFunc } from "./i18n";

export type IdeaStampData = {
  stamp_id: string;
  title?: string;
  idea?: string;
  description?: string;
  timestamp?: string;
  stamp_timestamp?: string;
  sha256: string;
  anchor_status?: string;
  anchor_label?: string;
};

function truncateHash(value: string) {
  if (!value) return "";
  return `${value.slice(0, 10)}…${value.slice(-8)}`;
}

function anchorLabel(stamp: IdeaStampData, t: TFunc) {
  if (stamp.anchor_label) return stamp.anchor_label;
  return stamp.anchor_status === "anchored" ? t("anchorAnchored") : t("anchorPending");
}

export function stampShareText(stamp: IdeaStampData, t: TFunc) {
  return [
    `AlreadyBuild · ${t("stampKicker")}`,
    stamp.stamp_id,
    stamp.title || stamp.idea || "",
    stamp.timestamp || stamp.stamp_timestamp || "",
    stamp.sha256,
    anchorLabel(stamp, t),
  ].join("\n");
}

export default function IdeaStamp({
  stamp,
  onClose,
  t,
}: {
  stamp: IdeaStampData;
  onClose?: () => void;
  t: TFunc;
  lang?: Lang;
}) {
  const [copied, setCopied] = useState("");
  const idea = stamp.title || stamp.idea || "";
  const timestamp = stamp.timestamp || stamp.stamp_timestamp || "";

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1400);
  }

  return (
    <article className="stamp-card">
      <div className="stamp-head">
        <img className="stamp-logo" src="/logo-panda.png" alt="" width="40" height="40" />
        <div>
          <p className="stamp-kicker">{t("stampKicker")}</p>
          <h3>{stamp.stamp_id}</h3>
        </div>
      </div>
      <p className="stamp-idea">{idea}</p>
      {stamp.description && stamp.description !== idea && <p className="stamp-desc">{stamp.description}</p>}
      <dl>
        <div>
          <dt>UTC</dt>
          <dd>{timestamp}</dd>
        </div>
        <div>
          <dt>SHA-256</dt>
          <dd>
            <code title={stamp.sha256}>{truncateHash(stamp.sha256)}</code>
            <button type="button" onClick={() => copy("hash", stamp.sha256)}>
              {copied === "hash" ? t("copied") : t("copyHash")}
            </button>
          </dd>
        </div>
        <div>
          <dt>{t("anchor")}</dt>
          <dd>{anchorLabel(stamp, t)}</dd>
        </div>
      </dl>
      <div className="stamp-actions">
        <button type="button" onClick={() => copy("share", stampShareText(stamp, t))}>
          {copied === "share" ? t("copied") : t("shareStamp")}
        </button>
        {onClose && (
          <button type="button" className="ghost" onClick={onClose}>
            {t("close")}
          </button>
        )}
      </div>
    </article>
  );
}
