// Server-render the actual UI components without a browser, network calls or persistent storage.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
const vite = await createServer({ configFile: false, appType: "custom",
  esbuild: { jsx: "automatic" }, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true } });
try {
  const load = file => vite.ssrLoadModule("/src/" + file);
  const { storefrontOffer, formatStorefrontPill } = await load("storefrontPrice.ts");
  const { productJsonLd } = await load("schema.ts");
  const { pandaPitch } = await load("pandaPitch.ts");
  const { fulfillmentKind } = await load("fulfillment.ts");
  const { default: BuyPanel } = await load("BuyPanel.tsx");
  const { default: PricePoll } = await load("PricePoll.tsx");
  const { projects } = JSON.parse(readFileSync("dist/index.json", "utf8"));
  const references = projects.filter(p => p.showcase);
  const t = key => key;
  assert.ok(references.length);
  for (const project of references) {
    const price = { price_1pc_usd: 12345 };
    assert.equal(fulfillmentKind(project), null);
    assert.equal(formatStorefrontPill(storefrontOffer(project, price), t), "showcase");
    assert.equal(renderToStaticMarkup(createElement(BuyPanel, { project, price, t })), "");
    assert.equal(renderToStaticMarkup(createElement(PricePoll, { projectId: project.id, t })), "");
    assert.ok(!productJsonLd(project).offers);
    for (const lang of ["en", "zh"]) {
      const pitch = pandaPitch(project, {lang, title:project.name, tagline:project.tagline, price});
      assert.doesNotMatch(pitch, /\$|12345|in stock|ships in|发货|交付/i);
    }
  }
  console.log("Reference UI checks passed for", references.length, "projects.");
} finally {
  await vite.close();
}
