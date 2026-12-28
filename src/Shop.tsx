import type { TFunc } from "./i18n";
import type { Project, PublicPrice } from "./types";

type ShopOffer = {
  sku?: string;
  ab_id?: string;
  project_id?: string;
  title?: string;
  summary?: string;
  needs_plug?: boolean;
  price_delivered_usd?: { US?: number; UK?: number; EU?: number };
};

export default function Shop({
  offers,
  projects,
  prices,
  t,
  text,
  onBuy,
}: {
  offers: ShopOffer[];
  projects: Project[];
  prices: Record<string, PublicPrice>;
  t: TFunc;
  text: (project: Project) => { name: string; tagline: string };
  onBuy: (project: Project) => void;
}) {
  return (
    <section className="shop-page">
      <h1>{t("shopPageTitle")}</h1>
      <p className="shop-page-lead">{t("shopPageLead")}</p>
      <div className="shop-grid">
        {offers.map((offer) => {
          const project = projects.find((item) => item.id === offer.project_id);
          const localized = project ? text(project) : { name: "", tagline: "" };
          const copy = {
            name: localized.name && localized.name !== project?.name ? localized.name : offer.title || localized.name || "",
            tagline: offer.summary && (!localized.tagline || localized.tagline === project?.tagline) ? offer.summary : localized.tagline || offer.summary || "",
          };
          const delivered = offer.price_delivered_usd || prices[offer.project_id || ""]?.price_delivered_usd;
          const us = Number(delivered?.US || 0).toFixed(2);
          return (
            <article key={offer.sku} className="shop-card">
              <div className="card-top">
                <span className="ab-id">{offer.ab_id}</span>
                <span className="stock-badge in_stock">{t("inStock")}</span>
              </div>
              <h2>{copy.name}</h2>
              <p>{copy.tagline}</p>
              <p className="buy-hero-price">${us}</p>
              <p className="muted">
                US ${Number(delivered?.US || 0).toFixed(2)} · UK ${Number(delivered?.UK || 0).toFixed(2)} · EU $
                {Number(delivered?.EU || 0).toFixed(2)}
              </p>
              <button
                type="button"
                className="buy-cta"
                disabled={!project}
                onClick={() => project && onBuy(project)}
              >
                {t("shopBuy", { price: us })}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
