import { useState, type FormEvent } from "react";
import IdeaStamp, { type IdeaStampData } from "./IdeaStamp";
import { DISCLAIMER } from "./health";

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
}: {
  query: string;
  onClose: () => void;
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
        throw new Error(payload.error === "rate_limited" ? "Rate limited. Try again in a minute." : payload.error || "Could not claim stamp");
      }
      setStamp(payload.stamp || toStamp(payload.wish));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not claim stamp");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stamp-modal" role="dialog" aria-label="Claim Global Idea Stamp">
      {stamp ? (
        <IdeaStamp stamp={stamp} onClose={onClose} />
      ) : (
        <form className="claim-modal" onSubmit={submit}>
          <p className="kicker">IDEA STAMP · 创意出生证</p>
          <h2>Claim Global Idea Stamp</h2>
          <p>Zero login. Your search becomes a permanent AB-# record and posts to the Gap Board.</p>
          <p className="disclaimer">{DISCLAIMER}</p>
          <label>
            Idea
            <input value={idea} onChange={(event) => setIdea(event.target.value)} maxLength={120} required />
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
          {notice && <p className="notice">{notice}</p>}
          <div className="claim-actions">
            <button type="submit" disabled={busy || !idea.trim()}>
              {busy ? "Claiming…" : "Claim Global Idea Stamp (AB-#...) & Post to Gap Board"}
            </button>
            <button type="button" className="ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
