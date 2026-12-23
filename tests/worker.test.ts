import { describe, expect, test } from "bun:test";

import worker from "../src/worker.ts";

// Stands in for the Workers static assets binding: records every request and
// answers with a marker response so tests can tell it apart from the worker's own.
function fakeAssets() {
  const requests: Request[] = [];
  const responses: Response[] = [];

  return {
    requests,
    responses,
    async fetch(input: RequestInfo | URL): Promise<Response> {
      const request = input instanceof Request ? input : new Request(input);
      requests.push(request);
      const response = new Response("from assets", {
        status: 200,
        headers: { "content-type": "text/plain", "x-from-assets": "1" },
      });
      responses.push(response);
      return response;
    },
  };
}

describe("apex redirect", () => {
  test.each([
    ["https://uchuu.dev/", "https://www.uchuu.dev/"],
    ["https://uchuu.dev/missions?ref=card#top", "https://www.uchuu.dev/missions?ref=card#top"],
    ["https://uchuu.dev/og-image.png", "https://www.uchuu.dev/og-image.png"],
  ])("%s redirects permanently to %s", async (from, to) => {
    const assets = fakeAssets();
    const response = await worker.fetch(new Request(from), { ASSETS: assets });

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(to);
    expect(assets.requests).toHaveLength(0);
  });
});

test("a 404 from ASSETS stays a 404", async () => {
  const notFound = new Response(null, { status: 404 });
  const response = await worker.fetch(new Request("https://www.uchuu.dev/assets/index-stale.css"), {
    ASSETS: { fetch: async () => notFound },
  });

  expect(response).toBe(notFound);
});

describe("pass-through to static assets", () => {
  test.each([
    ["landing page", "https://www.uchuu.dev/"],
    ["index.html", "https://www.uchuu.dev/index.html"],
    ["social preview image", "https://www.uchuu.dev/og-image.png"],
    ["hashed bundle", "https://www.uchuu.dev/assets/index-abc123.js"],
    // Missing files go to ASSETS too, and `notFoundHandling: "none"` (checked in
    // build-output.test.ts) makes ASSETS answer them with a 404.
    ["missing file", "https://www.uchuu.dev/assets/index-stale.css"],
    ["Worker Preview hostname", "https://feature-branch-uchuu-website.example.workers.dev/"],
  ])("%s is handed to ASSETS unchanged", async (_label, url) => {
    const assets = fakeAssets();
    const request = new Request(url, { headers: { accept: "text/html" } });
    const response = await worker.fetch(request, { ASSETS: assets });

    expect(assets.requests).toHaveLength(1);
    expect(assets.requests[0]).toBe(request);
    // The worker adds no headers or status of its own; it returns the ASSETS response as is.
    expect(response).toBe(assets.responses[0]);
    expect(response.status).toBe(200);
    expect([...response.headers]).toEqual([
      ["content-type", "text/plain"],
      ["x-from-assets", "1"],
    ]);
  });

  test("non-GET requests are passed through as well", async () => {
    const assets = fakeAssets();
    const request = new Request("https://www.uchuu.dev/", { method: "HEAD" });
    await worker.fetch(request, { ASSETS: assets });

    expect(assets.requests).toEqual([request]);
  });
});
