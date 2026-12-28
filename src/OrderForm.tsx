import { useEffect, useId, useState, type FormEvent } from "react";
import type { Lang, TFunc } from "./i18n";
import type { Project, PublicPrice } from "./types";
import { TASMOTA_SKU } from "./fulfillment";
import { storefrontOffer } from "./storefrontPrice";
import TalkingPanda from "./TalkingPanda";

type Region = "US" | "UK" | "EU";

export default function OrderForm({
  project,
  projectName,
  price,
  t,
  lang,
  pandaPitchText,
  pandaAutoSpeak,
  onClose,
}: {
  project: Project;
  projectName: string;
  price?: PublicPrice | null;
  t: TFunc;
  lang: Lang;
  pandaPitchText: string;
  pandaAutoSpeak: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const shopSku = project.ab_shop_sku || (project.id === "github-arendst-tasmota" ? TASMOTA_SKU : "");
  const shop = Boolean(shopSku);
  const needsPlug = shopSku === TASMOTA_SKU;
  const offer = storefrontOffer(project, price || undefined);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postal, setPostal] = useState("");
  const [country, setCountry] = useState("US");
  const [shipRegion, setShipRegion] = useState<Region>("US");
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState(
    shop ? "" : `${project.ab_id} · ${projectName} · Est. $${Math.ceil(offer.price_usd)} · ${offer.ship_time}`,
  );
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<{
    order_id: string;
    amount_usd: number;
    payment: { mode: string; url?: string; address?: string };
  } | null>(null);

  const unit = shop
    ? price?.price_delivered_usd?.[shipRegion] || 0
    : offer.price_usd || price?.price_tiers?.find((tier) => tier.qty === quantity)?.per_set_usd || price?.price_1pc_usd || 0;
  const total = shop
    ? Math.round(unit * quantity * 100) / 100
    : Math.round(Number(unit || 0) * quantity * 100) / 100;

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
    setBusy(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sku: shop ? shopSku : project.id,
          project_id: project.id,
          ab_id: project.ab_id,
          project_title: projectName,
          email: email.trim(),
          name: name.trim(),
          plug_type: needsPlug ? shipRegion : undefined,
          ship_region: shop ? shipRegion : shipRegion,
          quantity,
          fulfillment: shop ? "in_stock" : "custom_build",
          estimate: !shop,
          lead_time: offer.ship_time,
          estimated_price_usd: shop ? undefined : offer.price_usd,
          ship_to: {
            line1: line1.trim(),
            line2: line2.trim(),
            city: city.trim(),
            region: region.trim(),
            postal_code: postal.trim(),
            country: country.trim(),
          },
          note: note.trim(),
          website,
          utm_source: params.get("utm_source") || "",
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error === "rate_limited" ? t("rateLimited") : t("orderError"));
      }
      setResult(payload);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : t("orderError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}>
      <form className="inquiry-card order-card" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <p className="kicker">{shop ? t("shopKicker") : t("customBuild")}</p>
        {shop && (
          <TalkingPanda
            pitch={pandaPitchText}
            lang={lang}
            t={t}
            autoSpeak={pandaAutoSpeak}
            speakKey={project.id}
          />
        )}
        <h2 id={titleId}>{shop ? t("orderShopTitle") : t("customOrderTitle")}</h2>
        <p className="inquiry-project">
          <span className="ab-id">{project.ab_id}</span>
          <strong>{projectName}</strong>
        </p>
        {shop ? (
          <p className="inquiry-lead">{t("orderLead")}</p>
        ) : (
          <>
            <p className={`price-pill ${offer.kind}`}>{t("customEstimateNote", { price: String(Math.ceil(offer.price_usd)), lead: offer.ship_time })}</p>
            <p className="inquiry-lead">{t("customOrderLead")}</p>
          </>
        )}
        {result ? (
          <div className="order-confirm" role="status">
            <p>{t("orderSaved", { id: result.order_id, email })}</p>
            <p>
              {t("orderSummary", {
                item: projectName,
                plug: shop ? shipRegion : "—",
                total: result.amount_usd.toFixed(2),
              })}
            </p>
            {result.payment?.mode === "link" && result.payment.url ? (
              <a className="buy-cta" href={result.payment.url} target="_blank" rel="noreferrer">
                {t("orderPay", { price: result.amount_usd.toFixed(2) })}
              </a>
            ) : result.payment?.mode === "usdc" && result.payment.address ? (
              <p>{t("orderUsdc", { address: result.payment.address })}</p>
            ) : (
              <p>{t("orderInvoice", { email })}</p>
            )}
            <a href="/giveaway">{t("heroBuyWin")}</a>
          </div>
        ) : (
          <>
            <fieldset className="inquiry-types">
              <legend>{needsPlug ? t("orderPlug") : t("orderShipRegion")}</legend>
              {(["US", "UK", "EU"] as Region[]).map((item) => (
                <label key={item} className={shipRegion === item ? "on" : ""}>
                  <input
                    type="radio"
                    name="ship_region"
                    checked={shipRegion === item}
                    onChange={() => {
                      setShipRegion(item);
                      setCountry(item === "UK" ? "GB" : item);
                    }}
                  />
                  {shop ? `${item} · $${price?.price_delivered_usd?.[item]?.toFixed(2) || "0.00"}` : item}
                </label>
              ))}
            </fieldset>
            <p className="order-total">{t("orderTotal", { price: Number(total || 0).toFixed(2) })}</p>
            <label>
              {t("inquiryEmail")}
              <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label>
              {t("orderName")}
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label>
              {t("orderLine1")}
              <input required value={line1} onChange={(event) => setLine1(event.target.value)} />
            </label>
            <label>
              {t("orderLine2")}
              <input value={line2} onChange={(event) => setLine2(event.target.value)} />
            </label>
            <label>
              {t("orderCity")}
              <input required value={city} onChange={(event) => setCity(event.target.value)} />
            </label>
            <label>
              {t("orderRegion")}
              <input value={region} onChange={(event) => setRegion(event.target.value)} />
            </label>
            <label>
              {t("orderPostal")}
              <input value={postal} onChange={(event) => setPostal(event.target.value)} />
            </label>
            <label>
              {t("orderCountry")}
              <input required value={country} onChange={(event) => setCountry(event.target.value)} />
            </label>
            <label>
              {t("inquiryQuantity")}
              <input
                type="number"
                min={1}
                max={5}
                step={1}
                required
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
            </label>
            <label>
              {t("orderNote")}
              <textarea rows={3} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} />
            </label>
            <label className="inquiry-hp" aria-hidden="true">
              {t("inquiryHoneypot")}
              <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
            </label>
            {notice && <p className="inquiry-error">{notice}</p>}
          </>
        )}
        <div className="inquiry-actions">
          {!result && (
            <button type="submit" className="inquiry-submit" disabled={busy}>
              {busy ? t("orderSubmitting") : t("orderSubmit")}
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
