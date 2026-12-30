import type { TFunc } from "./i18n";
import type { Project, PublicPrice } from "./types";
import { fulfillmentKind } from "./fulfillment";
import { formatStorefrontPill, storefrontOffer } from "./storefrontPrice";

export default function BuyPanel({
  project,
  price,
  t,
  onBuy,
  onInquire,
  onCustomBuild,
}: {
  project: Project;
  price?: PublicPrice | null;
  t: TFunc;
  onBuy: () => void;
  onInquire: () => void;
  onCustomBuild?: () => void;
}) {
  const kind = fulfillmentKind(project);
  const shop = Boolean(project.ab_shop_sku);
  const offer = storefrontOffer(project, price || undefined);
  if (project.showcase) {
    return (
      <section className="buy-price" aria-label={t("showcase")}>
        <div className="buy-head">
          <strong>{t("showcase")}</strong>
          <span className="stock-badge showcase">{t("showcase")}</span>
        </div>
        <p className={`price-pill ${offer.kind}`}>{formatStorefrontPill(offer, t)}</p>
        <p className="muted">{t("showcaseLead")}</p>
      </section>
    );
  }
  if (!kind) return null;
  const delivered = price?.price_delivered_usd;
  const unit = shop ? delivered?.US : offer.price_usd;
  return (
    <section className="buy-price" aria-label={t("buyTitle")}>
      <div className="buy-head">
        <strong>{shop ? t("shopKicker") : t("buyTitle")}</strong>
        <span className={`stock-badge ${kind}`}>{kind === "in_stock" ? t("inStock") : t("customBuild")}</span>
      </div>
      <p className={`price-pill ${offer.kind}`}>{formatStorefrontPill(offer, t)}</p>
      {shop ? (
        <>
          <p className="buy-hero-price">
            US ${Number(delivered?.US || 0).toFixed(2)} · UK ${Number(delivered?.UK || 0).toFixed(2)} · EU $
            {Number(delivered?.EU || 0).toFixed(2)}
          </p>
          <p className="muted">{t("shopShip")}</p>
        </>
      ) : (
        <p className="muted">{t("customOrderLead")}</p>
      )}
      <div className="card-actions">
        {shop ? (
          <button type="button" className="buy-cta" onClick={onBuy}>
            {t("shopBuy", { price: Number(unit || 0).toFixed(2) })}
          </button>
        ) : (
          <button type="button" className="buy-cta" onClick={onCustomBuild || onBuy}>
            {t("orderCustomBuild")}
          </button>
        )}
        <button type="button" className="ghost" onClick={onInquire}>
          {t("preorderCta")}
        </button>
      </div>
    </section>
  );
}
