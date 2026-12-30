import type { Lang } from "./i18n";
import type { Project, PublicPrice } from "./types";
import { storefrontOffer } from "./storefrontPrice";

export type PandaKind = "in_stock" | "custom_build" | "software";

const TEMPLATES: Record<
  Lang,
  { in_stock: string; custom_build: string; software: string }
> = {
  en: {
    in_stock: "{title}. {short_pitch}. In stock for {price}, ships in 2 to 3 days — or send your AI to order.",
    custom_build: "{title}. {short_pitch}. Custom build around {price}, ready in {ship_time}.",
    software: "{title}. {short_pitch}. Free open-source, instant download.",
  },
  zh: {
    in_stock: "{title}。{short_pitch}。现货 {price}，2 到 3 天发货——也可以派你的 AI 来下单。",
    custom_build: "{title}。{short_pitch}。定制大约 {price}，{ship_time} 可交付。",
    software: "{title}。{short_pitch}。免费开源，即时下载。",
  },
  fr: {
    in_stock: "{title}. {short_pitch}. En stock à {price}, expédié en 2 à 3 jours — ou envoyez votre IA commander.",
    custom_build: "{title}. {short_pitch}. Fabrication sur mesure autour de {price}, prêt en {ship_time}.",
    software: "{title}. {short_pitch}. Open source gratuit, téléchargement immédiat.",
  },
  ru: {
    in_stock: "{title}. {short_pitch}. В наличии за {price}, отправка за 2–3 дня — или поручите заказ своему ИИ.",
    custom_build: "{title}. {short_pitch}. Индивидуальная сборка около {price}, готово за {ship_time}.",
    software: "{title}. {short_pitch}. Бесплатный open source, мгновенная загрузка.",
  },
  ja: {
    in_stock: "{title}。{short_pitch}。在庫あり {price}、2〜3日で発送。AIに注文させることもできます。",
    custom_build: "{title}。{short_pitch}。カスタム製作はおよそ {price}、{ship_time} で用意できます。",
    software: "{title}。{short_pitch}。無料のオープンソース、すぐにダウンロードできます。",
  },
  es: {
    in_stock: "{title}. {short_pitch}. En stock por {price}, envío en 2 a 3 días — o envía a tu IA a pedir.",
    custom_build: "{title}. {short_pitch}. Fabricación a medida alrededor de {price}, listo en {ship_time}.",
    software: "{title}. {short_pitch}. Código abierto gratis, descarga inmediata.",
  },
  de: {
    in_stock: "{title}. {short_pitch}. Auf Lager für {price}, Versand in 2 bis 3 Tagen — oder schick deine KI zum Bestellen.",
    custom_build: "{title}. {short_pitch}. Sonderanfertigung um {price}, fertig in {ship_time}.",
    software: "{title}. {short_pitch}. Kostenlos Open Source, sofortiger Download.",
  },
  ko: {
    in_stock: "{title}. {short_pitch}. 재고 {price}, 2~3일 배송 — 또는 AI에게 주문을 맡기세요.",
    custom_build: "{title}. {short_pitch}. 맞춤 제작 약 {price}, {ship_time} 안에 준비됩니다.",
    software: "{title}. {short_pitch}. 무료 오픈소스, 바로 다운로드.",
  },
  pt: {
    in_stock: "{title}. {short_pitch}. Em estoque por {price}, envio em 2 a 3 dias — ou mande sua IA pedir.",
    custom_build: "{title}. {short_pitch}. Montagem sob medida por cerca de {price}, pronto em {ship_time}.",
    software: "{title}. {short_pitch}. Open source gratuito, download imediato.",
  },
};

function fill(template: string, vars: Record<string, string>) {
  return Object.entries(vars).reduce((text, [key, value]) => text.split(`{${key}}`).join(value), template);
}

export function pandaPitch(
  project: Project,
  opts: {
    lang: Lang;
    title: string;
    tagline: string;
    price?: PublicPrice;
  },
) {
  const offer = storefrontOffer(project, opts.price);
  const table = TEMPLATES[opts.lang] || TEMPLATES.en;
  const price =
    offer.kind === "software"
      ? "$0"
      : offer.kind === "in_stock"
        ? `$${offer.price_usd.toFixed(2)}`
        : `$${Math.ceil(offer.price_usd)}`;
  if (project.showcase) {
    return `${opts.title}. ${opts.tagline.replace(/\s+/g, " ").trim()} Showcase. Estimated DIY build around ${price}, ${offer.ship_time}.`;
  }
  return fill(table[offer.kind], {
    title: opts.title,
    short_pitch: opts.tagline.replace(/\s+/g, " ").trim().replace(/[.。!?！？]+$/u, ""),
    price,
    ship_time: offer.ship_time,
  });
}
