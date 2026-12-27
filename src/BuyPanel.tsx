import type { TFunc } from "./i18n";
import type { Project, PublicPrice } from "./types";
import { fulfillmentKind } from "./fulfillment";

export default function BuyPanel({
  project,
  price,
  t,
  onBuy,
  onInquire,
}: {
  project: Project;
  price?: PublicPrice | null;
  t: TFunc;
  onBuy: () => void;
  onInquire: () => void;
}) {
  const kind = fulfillmentKind(project);
  const hero = project.id === "github-arendst-tasmota";
  if (!kind) return null;
  const unit = hero ? 19.99 : price?.price_1pc_usd;
  return (
    <section className="buy-price" aria-label={t("buyTitle")}>
      <div className="buy-head">
        <strong>{hero ? t("shopTitle") : t("buyTitle")}</strong>
        <span className={`stock-badge ${kind}`}>{kind === "in_stock" ? t("inStock") : t("customBuild")}</span>
      </div>
      {hero ? (
        <>
          <p>{t("shopLead")}</p>
          <p className="buy-hero-price">{t("shopPrices")}</p>
          <p className="muted">{t("shopShip")}</p>
          <p className="muted">
            {t("shopLicense")}{" "}
            <a href="https://github.com/arendst/Tasmota" target="_blank" rel="noreferrer">
              github.com/arendst/Tasmota
            </a>
          </p>
        </>
      ) : price?.sellable ? (
        <>
          <p>{kind === "in_stock" ? t("buyStatusReady") : t("buyStatusBuild")}</p>
          <p className="buy-hero-price">{t("buyFrom", { price: Number(unit || 0).toFixed(2) })}</p>
        </>
      ) : (
        <p>{t("customBuildLead")}</p>
      )}
      <div className="card-actions">
        {(hero || price?.sellable) && (
          <button type="button" className="buy-cta" onClick={onBuy}>
            {hero ? t("heroBuyCta") : t("buyButton", { price: Number(unit || 0).toFixed(2) })}
          </button>
        )}
        <button type="button" className="ghost" onClick={onInquire}>
          {t("preorderCta")}
        </button>
      </div>
    </section>
  );
}
