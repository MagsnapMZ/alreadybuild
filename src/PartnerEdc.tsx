import type { TFunc } from "./i18n";

export default function PartnerEdc({ t }: { t: TFunc }) {
  return (
    <article className="partner-card">
      <img src="/logo-panda.png" alt="" width="40" height="40" />
      <div>
        <p className="kicker">{t("partnerKicker")}</p>
        <h3>EDC Glasses</h3>
        <p>EDC Glasses. Make Your Life Easier.</p>
        <p>{t("partnerPrice")}</p>
        <p>{t("partnerLenses")}</p>
        <p>{t("partnerMounts")}</p>
        <a href="https://edcglasses.com" target="_blank" rel="noreferrer">
          edcglasses.com
        </a>
      </div>
    </article>
  );
}
