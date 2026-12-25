// The `cf` CLI and `@cloudflare/vite-plugin` 2 read this file (`vite dev`,
// `vite build`, `vite preview`, `cf deploy`, `cf previews deploy`). Requests to
// `uchuu.dev` are redirected to `www.uchuu.dev` by `src/worker.ts`.
import { bindings, defineConfig, triggers } from "cf/config";

const worker = {
  name: "uchuu-website",
  compatibilityDate: "2026-08-07",
  entrypoint: "./src/worker.ts",
  workersDev: false,
  previewUrls: true,
  assets: {
    // The site is one page, so any other path is missing. The SPA fallback would answer a
    // stale hashed stylesheet or script with the HTML page and a 200.
    notFoundHandling: "none" as const,
    runWorkerFirst: true,
  },
  env: {
    ASSETS: bindings.assets(),
  },
};

export default defineConfig((ctx) => {
  if (ctx.isPreview) {
    // Production routes are never attached to a Preview. Add any vars or
    // bindings Previews need to this branch.
    return { worker };
  }

  return {
    worker: {
      ...worker,
      triggers: [
        triggers.fetch({ pattern: "uchuu.dev/*", zone: "uchuu.dev" }),
        triggers.fetch({ pattern: "www.uchuu.dev/*", zone: "uchuu.dev" }),
      ],
    },
  };
});
