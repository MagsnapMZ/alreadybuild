import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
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

export default defineConfig({
  plugins: [react(), gapApiPlugin()],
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
