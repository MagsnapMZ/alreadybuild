import { useEffect, useId, useState, type FormEvent } from "react";
import type { TFunc } from "./i18n";
import {
  isValidInquiryEmail,
  isValidInquiryQuantity,
  licenseNoticeKind,
  type InquiryRequestType,
} from "./inquiry";
import type { Project } from "./types";

const REQUEST_TYPES: InquiryRequestType[] = ["preorder_kit", "custom_mod", "build_scratch"];

const TYPE_KEYS: Record<InquiryRequestType, string> = {
  preorder_kit: "inquiryTypeKit",
  custom_mod: "inquiryTypeCustom",
  build_scratch: "inquiryTypeScratch",
};

export default function InquiryForm({
  project,
  projectName,
  t,
  onClose,
}: {
  project: Project;
  projectName: string;
  t: TFunc;
  onClose: () => void;
}) {
  const titleId = useId();
  const [requestType, setRequestType] = useState<InquiryRequestType>("preorder_kit");
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(false);
  const licenseKind = licenseNoticeKind(project);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setNotice("");
    if (!isValidInquiryEmail(email)) {
      setNotice(t("inquiryInvalidEmail"));
      return;
    }
    if (!isValidInquiryQuantity(quantity)) {
      setNotice(t("inquiryInvalidQuantity"));
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          project_id: project.id,
          ab_id: project.ab_id,
          project_name: project.name,
          domain: project.domain,
          license: project.license,
          commercial_ok: project.commercial_ok,
          request_type: requestType,
          email: email.trim(),
          quantity,
          notes: notes.trim(),
          website,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          payload.error === "rate_limited"
            ? t("rateLimited")
            : payload.error === "invalid_email"
              ? t("inquiryInvalidEmail")
              : payload.error === "invalid_quantity"
                ? t("inquiryInvalidQuantity")
                : t("inquiryError"),
        );
      }
      setDone(true);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("inquiryError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}>
      <form className="inquiry-card" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <p className="kicker">{t("inquiryKicker")}</p>
        <h2 id={titleId}>{t("inquiryTitle")}</h2>
        <p className="inquiry-lead">{t("inquiryLead")}</p>
        <p className="inquiry-project">
          <span className="ab-id">{project.ab_id}</span>
          <strong>{projectName}</strong>
        </p>
        {licenseKind === "nc" && <p className="inquiry-license nc">{t("inquiryLicenseNc")}</p>}
        {licenseKind === "check" && <p className="inquiry-license">{t("inquiryLicenseCheck")}</p>}

        {done ? (
          <p className="inquiry-success" role="status">
            {t("inquirySuccess")}
          </p>
        ) : (
          <>
            <fieldset className="inquiry-types">
              <legend>{t("inquiryType")}</legend>
              {REQUEST_TYPES.map((type) => (
                <label key={type} className={requestType === type ? "on" : ""}>
                  <input
                    type="radio"
                    name="request_type"
                    value={type}
                    checked={requestType === type}
                    onChange={() => setRequestType(type)}
                  />
                  {t(TYPE_KEYS[type])}
                </label>
              ))}
            </fieldset>
            <label>
              {t("inquiryEmail")}
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                placeholder={t("inquiryEmailPlaceholder")}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              {t("inquiryQuantity")}
              <input
                type="number"
                name="quantity"
                min={1}
                max={9999}
                step={1}
                required
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
            </label>
            <label>
              {t("inquiryNotes")}
              <textarea
                name="notes"
                rows={4}
                maxLength={2000}
                value={notes}
                placeholder={t("inquiryNotesPlaceholder")}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>
            <label className="inquiry-hp" aria-hidden="true">
              {t("inquiryHoneypot")}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
            <p className="inquiry-privacy">{t("inquiryPrivacy")}</p>
            {notice && <p className="inquiry-error">{notice}</p>}
          </>
        )}

        <div className="inquiry-actions">
          {!done && (
            <button type="submit" className="inquiry-submit" disabled={busy}>
              {busy ? t("inquirySubmitting") : t("inquirySubmit")}
            </button>
          )}
          <button type="button" className="ghost" onClick={onClose}>
            {t("close")}
          </button>
        </div>
      </form>
    </div>
  );
}
