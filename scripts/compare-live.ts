import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { chromium, type Browser } from "playwright-core";

const ROOT = resolve(import.meta.dir, "..");
const ASSETS_DIR = join(ROOT, ".cloudflare", "output", "v1", "workers", "default", "assets");
const INDEX_HTML = join(ASSETS_DIR, "index.html");
const OUT_DIR = join(ROOT, ".compare");
const LIVE_URL = "https://www.uchuu.dev/";
// Per-channel difference (0-255) that still counts as equal, for antialiasing.
const TOLERANCE = 16;
const VIEWPORTS = [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

type Tile = { y: number; png: string };
type Capture = { width: number; height: number; tiles: Tile[] };

function serveAssets(request: Request): Response {
  const candidate = resolve(ASSETS_DIR, `.${decodeURIComponent(new URL(request.url).pathname)}`);
  const found = candidate.startsWith(ASSETS_DIR + sep) && existsSync(candidate) && statSync(candidate).isFile();
  return new Response(Bun.file(found ? candidate : INDEX_HTML));
}

async function launchBrowser(): Promise<Browser> {
  try {
    return await chromium.launch();
  } catch (chromiumError) {
    try {
      return await chromium.launch({ channel: "chrome" });
    } catch (chromeError) {
      const reason = (error: unknown) => (error instanceof Error ? error.message : String(error));
      throw new Error(
        `Could not start a browser.\n\nPlaywright's Chromium: ${reason(chromiumError)}\n\n` +
          `Installed Chrome: ${reason(chromeError)}\n\n` +
          "If neither is installed, run `bunx playwright-core install chromium`.",
      );
    }
  }
}

// Star positions are random, so both pages get the same sequence.
function seedRandom() {
  let state = 1;
  Math.random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

async function capture(browser: Browser, url: string, viewport: { width: number; height: number }): Promise<Capture> {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
  try {
    await context.addInitScript(seedRandom);
    const page = await context.newPage();
    const response = await page.goto(url);
    if (response?.headers()["cf-mitigated"] === "challenge") {
      throw new Error(`Cloudflare challenged this machine at ${url}, as it does for cloud servers. Run this elsewhere.`);
    }
    if (!response?.ok()) {
      throw new Error(`Failed to load ${url}: HTTP ${response?.status()}`);
    }

    await page.evaluate(async () => {
      for (const image of document.images) image.loading = "eager";
      await Promise.all([document.fonts.ready, ...[...document.images].map((image) => image.decode())]);
    });

    // The backdrop stays put while the page scrolls, so capture it screen by screen. Scroll
    // whatever overflows most: the document, or a container in versions that scroll inside one.
    const scroller = await page.evaluateHandle(() => {
      const overflow = (element: Element) => element.scrollHeight - element.clientHeight;
      const scrollable = [...document.querySelectorAll("body *")].filter((element) =>
        ["auto", "scroll"].includes(getComputedStyle(element).overflowY),
      );
      return scrollable.reduce((a, b) => (overflow(b) > overflow(a) ? b : a), document.documentElement as Element);
    });
    const height = await scroller.evaluate((element) => element.scrollHeight);
    const tiles: Tile[] = [];
    for (let top = 0; top < height; top += viewport.height) {
      const y = await scroller.evaluate(async (element, target) => {
        element.scrollTop = target;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return element.scrollTop;
      }, top);
      tiles.push({ y, png: (await page.screenshot()).toString("base64") });
    }
    return { width: viewport.width, height, tiles };
  } finally {
    await context.close();
  }
}

// Stitches and compares on a canvas in the browser, which avoids an image dependency.
async function compareCaptures(browser: Browser, local: Capture, live: Capture) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(
      async ({ local, live, tolerance }) => {
        const width = Math.max(local.width, live.width);
        const height = Math.max(local.height, live.height);
        const createContext = () => {
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          return canvas.getContext("2d")!;
        };
        // Areas only one page reaches stay transparent, so they count as different.
        const stitch = async (capture: Capture) => {
          const context = createContext();
          for (const tile of capture.tiles) {
            const image = new Image();
            image.src = `data:image/png;base64,${tile.png}`;
            await image.decode();
            context.drawImage(image, 0, tile.y);
          }
          return context;
        };

        const [localContext, liveContext] = await Promise.all([stitch(local), stitch(live)]);
        const a = localContext.getImageData(0, 0, width, height).data;
        const b = liveContext.getImageData(0, 0, width, height).data;
        const diffContext = createContext();
        const diff = diffContext.createImageData(width, height);
        let differing = 0;
        for (let i = 0; i < a.length; i += 4) {
          const differs = [0, 1, 2, 3].some((channel) => Math.abs(a[i + channel] - b[i + channel]) > tolerance);
          if (differs) differing++;
          diff.data.set(differs ? [255, 0, 80, 255] : [a[i] * 0.3, a[i + 1] * 0.3, a[i + 2] * 0.3, 255], i);
        }
        diffContext.putImageData(diff, 0, 0);

        return {
          percentage: (differing / (width * height)) * 100,
          images: {
            local: localContext.canvas.toDataURL(),
            live: liveContext.canvas.toDataURL(),
            diff: diffContext.canvas.toDataURL(),
          },
        };
      },
      { local, live, tolerance: TOLERANCE },
    );
  } finally {
    await page.close();
  }
}

async function main() {
  if (!existsSync(INDEX_HTML)) throw new Error("No production build found. Run `bun run build` first.");
  const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: serveAssets });
  let browser: Browser | undefined;
  try {
    browser = await launchBrowser();
    mkdirSync(OUT_DIR, { recursive: true });
    for (const viewport of VIEWPORTS) {
      const [local, live] = await Promise.all([
        capture(browser, server.url.href, viewport),
        capture(browser, LIVE_URL, viewport),
      ]);
      const { percentage, images } = await compareCaptures(browser, local, live);
      const files = Object.entries(images).map(([kind, dataUrl]) => {
        const file = join(OUT_DIR, `${viewport.name}-${kind}.png`);
        writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
        return relative(ROOT, file);
      });
      console.log(
        `${viewport.name}: ${percentage.toFixed(2)}% of pixels differ ` +
          `(local ${local.width}x${local.height}, live ${live.width}x${live.height}): ${files.join(" ")}`,
      );
    }
  } finally {
    await browser?.close();
    await server.stop(true);
  }
}

try {
  await main();
} catch (error) {
  // Differences are expected for intended design changes; only a failed comparison exits nonzero.
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
