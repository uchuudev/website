import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Checks the output of `vite build`. `bun run build` builds first, then runs this.
const OUTPUT = join(import.meta.dir, "..", ".cloudflare", "output", "v1", "workers", "default");
const CLIENT = join(OUTPUT, "assets");
const INDEX_HTML = join(CLIENT, "index.html");
const WORKER_CONFIG = join(OUTPUT, "worker.config.json");

let html = "";

function metaContent(key: string): string | undefined {
  const pattern = new RegExp(`<meta\\s+(?:property|name)="${key.replace(/[.:]/g, "\\$&")}"\\s+content="([^"]*)"`);
  return html.match(pattern)?.[1];
}

beforeAll(() => {
  if (!existsSync(INDEX_HTML)) {
    throw new Error(`${INDEX_HTML} not found; run \`bun run build\` before \`bun run test\`.`);
  }
  html = readFileSync(INDEX_HTML, "utf8");
});

describe("prerendered landing page", () => {
  test("build outlets were replaced", () => {
    expect(html).not.toContain("<!--app-head-->");
    expect(html).not.toContain("<!--app-html-->");
  });

  test("#root contains the server-rendered landing markup", () => {
    const root = html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)?.[1] ?? "";

    expect(root).toContain('<h1 class="text-6xl tracking-wide whitespace-nowrap">- 宇宙 -</h1>');
    expect(root).toContain('<a href="https://tomo.uchuu.dev"');
    expect(root).toContain(">Missions</h2>");
    expect(root).not.toContain("Coming Soon");
  });

  test("the document scrolls, not a wrapper", () => {
    // Space, Page Down and End only work on load when nothing around <main> is a scroll container.
    const wrappers = html.slice(html.indexOf('<div id="root">'), html.indexOf("<main"));
    expect(wrappers).toContain("overflow-x-clip");
    expect(wrappers).not.toMatch(/overflow-(?:[xy]-)?(?:hidden|auto|scroll)/);
  });

  test("headings go down one level at a time", () => {
    // Prerendered page order: h1 hero, h2 Missions, h3 per mission. No level is skipped.
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map(match => Number(match[1]));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1);
    }
  });

  test("Github link points at the uchuudev organisation", () => {
    // github.com/uchuuio does not exist (404); the organisation is uchuudev.
    expect(html).toContain('<a href="https://github.com/uchuudev" class="hover:underline">Github</a>');
    expect(html).not.toContain("github.com/uchuuio");
  });

  test("client bundle is linked for hydration", () => {
    expect(html).toMatch(/<script type="module" crossorigin src="\/assets\/[^"]+\.js"><\/script>/);
  });
});

describe("stylesheet", () => {
  // During a deploy the page can come from one version while its hashed files are a 404 from the other.
  test("is inside the page, which links to no stylesheet file", () => {
    const head = html.slice(0, html.indexOf("</head>"));
    const inlined = [...head.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(match => match[1]).join("");
    const assets = join(CLIENT, "assets");
    const files = readdirSync(assets).filter(name => name.endsWith(".css"));

    expect(html).not.toMatch(/<link\b[^>]*\brel="?stylesheet/i);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(inlined).toContain(readFileSync(join(assets, file), "utf8").trim());
    }
    expect(inlined).toContain(".text-6xl{");
  });

  test("loads nothing else, such as a font or an image", () => {
    const inlined = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(match => match[1]).join("");
    expect(inlined).not.toMatch(/@import|url\(|@font-face/i);
  });
});

describe("reduced motion", () => {
  test("client bundle checks prefers-reduced-motion", () => {
    const assets = join(CLIENT, "assets");
    const bundles = readdirSync(assets).filter(name => name.endsWith(".js"));
    expect(bundles.length).toBeGreaterThan(0);

    const js = bundles.map(name => readFileSync(join(assets, name), "utf8")).join("\n");
    expect(js).toContain("(prefers-reduced-motion: reduce)");
  });
});

describe("social preview meta", () => {
  test("og:title is set", () => {
    expect(metaContent("og:title")).toBe("Uchuu (宇宙)");
  });

  test("description, og:description and twitter:description name the missions", () => {
    const expected = "Uchuu (宇宙): projects from thomas &amp; friends: Endfield, Finance, AI Dashboard, Darts, Timetree and Topic-Stream.";

    expect(metaContent("description")).toBe(expected);
    expect(metaContent("og:description")).toBe(expected);
    expect(metaContent("twitter:description")).toBe(expected);
    expect(html.toLowerCase()).not.toContain("coming soon");
  });

  test("twitter:card uses the large image card", () => {
    expect(metaContent("twitter:card")).toBe("summary_large_image");
  });

  test("og:image is an absolute URL to a PNG in the build output with the declared size", () => {
    const image = metaContent("og:image");
    expect(image).toBeDefined();

    const url = new URL(image!);
    expect(url.protocol).toBe("https:");
    expect(url.hostname).toBe("www.uchuu.dev");

    const file = join(CLIENT, decodeURIComponent(url.pathname));
    expect(existsSync(file)).toBe(true);

    // PNG signature, then the IHDR chunk's big-endian width and height.
    const png = readFileSync(file);
    expect(png.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(String(png.readUInt32BE(16))).toBe(metaContent("og:image:width")!);
    expect(String(png.readUInt32BE(20))).toBe(metaContent("og:image:height")!);
  });

  test("twitter:image matches og:image", () => {
    expect(metaContent("twitter:image")).toBe(metaContent("og:image")!);
  });
});

describe("generated Worker config", () => {
  test("worker runs first and missing files are a 404", () => {
    const config = JSON.parse(readFileSync(WORKER_CONFIG, "utf8"));

    expect(config.assets).toMatchObject({
      notFoundHandling: "none",
      runWorkerFirst: true,
    });
    expect(config.env.ASSETS).toEqual({ type: "assets" });
  });

  test("production config keeps the Worker name and routes", () => {
    const config = JSON.parse(readFileSync(WORKER_CONFIG, "utf8"));

    expect(config.name).toBe("uchuu-website");
    expect(config.workersDev).toBe(false);
    expect(config.previewUrls).toBe(true);
    expect(config.triggers).toEqual([
      { type: "fetch", pattern: "uchuu.dev/*", zone: "uchuu.dev" },
      { type: "fetch", pattern: "www.uchuu.dev/*", zone: "uchuu.dev" },
    ]);
  });
});
