// Worker configuration for the `cf` CLI and @cloudflare/vite-plugin 2:
// `vite dev`, `vite build`, `vite preview`, `cf deploy` and `cf previews deploy` read it.
// Worker Previews use this same config (the old wrangler `previews` block was empty).
// Put any preview-only differences in `defineConfig((ctx) => ...)` behind `ctx.isPreview`.
import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "uchuu-website",
    compatibilityDate: "2026-08-07",
    entrypoint: "./src/worker.ts",
    // Production is served on the routes below only, with no *.workers.dev address.
    workersDev: false,
    // Per-version and Worker Preview URLs on workers.dev stay enabled.
    previewUrls: true,
    assets: {
      // Unknown paths are answered with index.html.
      notFoundHandling: "single-page-application",
      // src/worker.ts runs on every request so it can redirect uchuu.dev to www.uchuu.dev.
      runWorkerFirst: true,
    },
    triggers: [
      triggers.fetch({ pattern: "uchuu.dev/*", zone: "uchuu.dev" }),
      triggers.fetch({ pattern: "www.uchuu.dev/*", zone: "uchuu.dev" }),
    ],
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
