import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { isIP } from "node:net";
import { join } from "node:path";

import { missions } from "../src/data/missions";

// Checks the output of `vite build`. `bun run build` builds first, then runs this.
const OUTPUT = join(import.meta.dir, "..", ".cloudflare", "output", "v1", "workers", "default");
const CLIENT = join(OUTPUT, "assets");
const INDEX_HTML = join(CLIENT, "index.html");

const EXPECTED_NAMES = ["Endfield", "Finance", "AI Dashboard", "Darts", "Timetree", "Topic-Stream"];
const EXPECTED_IMAGES = [
  "/missions/endfield.webp",
  "/missions/finance.webp",
  "/missions/ai-dashboard.webp",
  "/missions/darts.webp",
  "/missions/timetree.webp",
  "/missions/topic-stream.webp",
];

let html = "";
let section = "";

function extractSection(markup: string): string {
  const idIndex = markup.indexOf('id="missions"');
  if (idIndex === -1) return "";

  const start = markup.lastIndexOf("<section", idIndex);
  if (start === -1) return "";

  const tags = /<\/?section\b[^>]*>/g;
  tags.lastIndex = start;
  let depth = 0;
  let match: RegExpExecArray | null;
  while ((match = tags.exec(markup)) !== null) {
    if (match[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return markup.slice(start, match.index + match[0].length);
    } else {
      depth += 1;
    }
  }
  return "";
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(tag)) !== null) {
    attrs[match[1].toLowerCase()] = match[2];
  }
  return attrs;
}

function textContent(markup: string): string {
  return markup
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function webpDimensions(buffer: Buffer): { width: number; height: number } {
  expect(buffer.length).toBeGreaterThanOrEqual(16);
  expect(buffer.toString("ascii", 0, 4)).toBe("RIFF");
  expect(buffer.toString("ascii", 8, 12)).toBe("WEBP");

  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    expect(buffer.length).toBeGreaterThanOrEqual(30);
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    expect(buffer.length).toBeGreaterThanOrEqual(25);
    expect(buffer[20]).toBe(0x2f);
    const bits = buffer.readUInt32LE(21);
    return {
      width: 1 + (bits & 0x3fff),
      height: 1 + ((bits >> 14) & 0x3fff),
    };
  }
  if (chunk === "VP8X") {
    expect(buffer.length).toBeGreaterThanOrEqual(30);
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }
  throw new Error(`Unsupported WebP chunk ${JSON.stringify(chunk)}`);
}

function isTailnetIpv4(hostname: string): boolean {
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some(part => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }
  return parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

function assertSafePublicUrl(href: string): void {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    throw new Error(`Invalid href: ${href}`);
  }

  expect(url.protocol).toBe("https:");
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");

  expect(hostname.length).toBeGreaterThan(0);
  expect(hostname).not.toBe("github.com");
  expect(hostname.endsWith(".github.com")).toBe(false);
  expect(hostname).not.toBe("localhost");
  expect(hostname.endsWith(".localhost")).toBe(false);
  expect(hostname.endsWith(".vercel.app")).toBe(false);
  expect(hostname.endsWith(".ts.net")).toBe(false);
  expect(isTailnetIpv4(hostname)).toBe(false);
  expect(isIP(hostname)).toBe(0);
}

beforeAll(() => {
  if (!existsSync(INDEX_HTML)) {
    throw new Error(`${INDEX_HTML} not found; run \`bun run build\` before \`bun run test\`.`);
  }
  html = readFileSync(INDEX_HTML, "utf8");
  section = extractSection(html);
});

describe("missions section", () => {
  test("exists with the Missions heading", () => {
    expect(section.length).toBeGreaterThan(0);
    expect(section).toContain(">Missions</h2>");
  });

  test("renders the mission names in order", () => {
    expect(EXPECTED_NAMES).toEqual(missions.map(mission => mission.name));

    const headings = [...section.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map(match =>
      textContent(match[1]),
    );
    expect(headings).toEqual(EXPECTED_NAMES);
  });

  test("renders the mission images in order with required attributes", () => {
    expect(EXPECTED_IMAGES).toEqual(missions.map(mission => mission.image.src));

    const tags = section.match(/<img\b[^>]*>/g) ?? [];
    const images = tags.map(parseAttributes);
    expect(images.map(attrs => attrs.src)).toEqual(EXPECTED_IMAGES);

    for (const attrs of images) {
      expect((attrs.alt ?? "").trim().length).toBeGreaterThan(0);
      expect(attrs.width).toBe("1600");
      expect(attrs.height).toBe("900");
      expect(attrs.loading).toBe("lazy");
      expect(attrs.decoding).toBe("async");
    }
  });

  test("ships each mission image as a 1600x900 WebP in the build output", () => {
    for (const src of EXPECTED_IMAGES) {
      const file = join(CLIENT, src.replace(/^\//, ""));
      expect(existsSync(file)).toBe(true);
      expect(webpDimensions(readFileSync(file))).toEqual({ width: 1600, height: 900 });
    }
  });

  test("links are safe public https URLs and match missions with href", () => {
    const sectionHrefs = [...section.matchAll(/\shref="([^"]*)"/g)].map(match =>
      match[1].replace(/&amp;/g, "&"),
    );
    const dataHrefs = missions.flatMap(mission => (mission.href ? [mission.href] : []));
    const linkedMissions = missions.filter(mission => mission.href).length;
    const anchorCount = (section.match(/<a(?=[\s>])/g) ?? []).length;

    expect(anchorCount).toBe(linkedMissions);
    for (const href of [...sectionHrefs, ...dataHrefs]) {
      assertSafePublicUrl(href);
    }
  });

  test("cards do not animate", () => {
    expect(section).not.toContain("animate-");
    expect(section).not.toContain("transition");
    expect(section).not.toContain("<animate");
  });
});
