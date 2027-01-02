import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { protectDiscovery } from "./scripts/discovery.mjs";
import commerce from "./data/commerce.json";
import projectsFile from "./data/projects.json";
import { handleGapApi } from "./functions/_lib/gap-api.js";
import { handleGiveawayApi } from "./public/_lib/giveaway-api.js";
import { handleInquiryApi } from "./public/_lib/inquiry-api.js";
import { handleOrdersApi } from "./public/_lib/orders-api.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const RUNTIME = join(ROOT, "data", "runtime", "gap-state.json");

function gapApiPlugin(): Plugin {
  const seed = JSON.parse(readFileSync(new URL("./data/gaps-seed.json", import.meta.url), "utf8"));
  mkdirSync(dirname(RUNTIME), { recursive: true });
  const env = {
    AB_FILE: {
      read: async () => readFileSync(RUNTIME, "utf8"),
      write: async (value: string) => writeFileSync(RUNTIME, value),
    },
  };
  const attach = (server: { middlewares: { use: (fn: (req: any, res: any, next: () => void) => void) => void } }) => {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith("/api/")) return next();
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const body = Buffer.concat(chunks);
      const host = req.headers.host || "127.0.0.1";
      const request = new Request(`http://${host}${req.url}`, {
        method: req.method,
        headers: req.headers as HeadersInit,
        body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
      });
      const orders = await handleOrdersApi(request, env);
      const giveaway = orders ? null : await handleGiveawayApi(request, env);
      const inquiry = orders || giveaway ? null : await handleInquiryApi(request, env);
      const response = orders || giveaway || inquiry || (await handleGapApi(request, env, seed));
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(Buffer.from(await response.arrayBuffer()));
    });
  };
  return {
    name: "alreadybuild-gap-api",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

function shopJsonLdPlugin(): Plugin {
  return {
    name: "alreadybuild-shop-jsonld",
    closeBundle() {
      const dist = join(ROOT, "dist");
      const indexPath = join(dist, "index.html");
      let shell = "";
      try {
        shell = readFileSync(indexPath, "utf8");
      } catch {
        return;
      }
      const shopDir = join(dist, "shop");
      mkdirSync(shopDir, { recursive: true });
      writeFileSync(join(shopDir, "index.html"), shell);
      for (const offer of commerce.shop || []) {
        const project = (projectsFile.projects || []).find(
          (item) => item.id === offer.project_id || item.ab_shop_sku === offer.sku,
        );
        const price = Number(offer.price_delivered_usd?.US || 0).toFixed(2);
        const jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name: offer.title || project?.name,
          sku: offer.sku,
          description: offer.summary || project?.tagline,
          brand: { "@type": "Brand", name: "AlreadyBuild" },
          url: offer.order_url,
          offers: {
            "@type": "Offer",
            url: offer.order_url,
            priceCurrency: "USD",
            price,
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        };
        const html = shell.replace(
          /<script type="application\/ld\+json" id="ab-jsonld">[\s\S]*?<\/script>/,
          `<script type="application/ld+json" id="ab-jsonld">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
        );
        const skuDir = join(shopDir, offer.sku);
        mkdirSync(skuDir, { recursive: true });
        writeFileSync(join(skuDir, "index.html"), html);
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(), gapApiPlugin(), shopJsonLdPlugin(),
    {
      name: "alreadybuild-discovery",
      apply: "build",
      enforce: "post",
      writeBundle(output) {
        if (!output.dir) throw new Error("Expected a static build directory");
        protectDiscovery(output.dir);
      },
    },
  ],
  appType: "spa",
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
