import { cloudflare } from "@cloudflare/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { createServer, defineConfig, type Plugin } from "vite";

const HEAD_OUTLET = "<!--app-head-->";
const BODY_OUTLET = "<!--app-html-->";

// Renders App.svelte with svelte/server at build time and injects the markup into index.html,
// so the page works without JavaScript and the client can hydrate it.
function prerender(): Plugin {
  let root = process.cwd();

  return {
    name: "uchuu:prerender",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml: {
      order: "post",
      async handler(html) {
        if (!html.includes(HEAD_OUTLET) || !html.includes(BODY_OUTLET)) {
          throw new Error(`index.html must contain ${HEAD_OUTLET} and ${BODY_OUTLET}`);
        }

        const server = await createServer({
          configFile: false,
          root,
          cacheDir: "node_modules/.vite-prerender",
          logLevel: "error",
          appType: "custom",
          server: { middlewareMode: true, hmr: false, ws: false },
          plugins: [svelte({ compilerOptions: { dev: false } })],
        });

        try {
          const { renderApp } = await server.ssrLoadModule("/src/entry-server.ts");
          const { head, body } = renderApp() as { head: string; body: string };
          return html.replace(HEAD_OUTLET, () => head).replace(BODY_OUTLET, () => body);
        } finally {
          await server.close();
        }
      },
    },
  };
}

// Puts the stylesheet into index.html. While a deploy rolls out, Cloudflare can serve the page from one
// version and answer its hashed files from the other with a 404, so the page can't depend on them to look right.
// The .css file is still written, for pages from before this change that link to it.
function inlineStylesheet(): Plugin {
  return {
    name: "uchuu:inline-stylesheet",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle }) {
        return html.replace(/<link rel="stylesheet"[^>]* href="\/([^"]+)"[^>]*>/g, (_link, file: string) => {
          const asset = bundle?.[file];
          if (asset?.type !== "asset" || typeof asset.source !== "string") {
            throw new Error(`${file} is not a stylesheet in this build`);
          }
          return `<style>${asset.source.replaceAll("</style", "<\\/style")}</style>`;
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [svelte(), tailwindcss(), prerender(), inlineStylesheet(), cloudflare()],
  server: {
    port: process.env.PORT as unknown as number,
  },
});
