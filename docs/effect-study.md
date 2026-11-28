# Effect and Effect UI study: Uchuu website

Status: study only, no code changes. Written 2026-11-28 against `main` @ `a0f02ab`.

**Short answer:** adopting Effect or Effect UI here isn't worth it today. The site
is a static landing page. It has no data fetching, no forms, no API, no
persistence and no tests, so none of the problems Effect solves exist yet. Adding
Effect would roughly double the client bundle or make the Worker about 140× larger,
and it would buy nothing. Revisit when the Worker first gets real logic (see
[When this changes](#when-this-changes)).

## 1. What the repo is

| Area | What exists | Files |
| --- | --- | --- |
| Stack | Svelte 5, Vite 8, Tailwind 4, D3 7, TypeScript 7, Bun 1.3 | `package.json`, `vite.config.ts` |
| Hosting | Cloudflare Workers with static assets (`ASSETS` binding, SPA fallback, `run_worker_first`) | `wrangler.jsonc` |
| Server code | 19-line Worker: redirects `uchuu.dev` to `www.uchuu.dev` (308), otherwise `env.ASSETS.fetch(request)` | `src/worker.ts` |
| Client entry | `mount(App, …)` into an empty `#root` (client-side rendering only) | `src/main.ts`, `index.html` |
| UI | One page: hero, "Missions: Coming Soon" placeholder, GitHub link | `src/App.svelte` |
| Dynamic parts | Decorative D3 animations only: twinkling stars with shooting stars on `setTimeout`, and orbiting planets on `requestAnimationFrame`. Both clean up in `onDestroy` | `src/components/NightSky.svelte`, `src/components/OrbitalPlanets.svelte` |
| Forms / data | None. No `fetch`, no env vars or secrets, no KV/D1/R2 bindings | none |
| Error handling | Effectively none needed. The only failure point is the `getElementById("root")!` non-null assertion | `src/main.ts:5` |
| Testing / CI | No tests, no lint, no workflows in the repo. Deploys run through Cloudflare Workers Builds (see `README.md`) | none |

Current production build (`bun run build`):

- Client JS: 82.6 kB minified, **29.7 kB gzip** (Svelte runtime and D3)
- CSS: 9.4 kB, 2.6 kB gzip
- Worker: 0.35 kB, **0.24 kB gzip**

## 2. Effect (the library): where it could help

I went through every place Effect might plausibly fit:

### `src/worker.ts`: no

The Worker does one hostname check and one passthrough. It has no failure modes
to type, nothing to retry, no dependencies to inject and no concurrency.
Wrapping it in `Effect.gen` and `Effect.runPromise` adds code without adding
behaviour.

Measured cost (Effect **4.1.7**, `bun build --minify`, gzip -9):

| Variant | Minified | Gzip |
| --- | --- | --- |
| Current Worker | 0.35 kB | 0.24 kB |
| Same Worker using `Effect.gen` and `Effect.runPromise` | 97.8 kB | **33.8 kB** |
| Hypothetical JSON endpoint using `Schema.Struct` and `Schema.decodeUnknownEffect` | 369 kB | **119.6 kB** |

Every variant fits comfortably under the Workers script limits (3 MB compressed
on Free, 10 MB on Paid). But this Worker runs first on every request
(`run_worker_first: true`), including every asset request. A roughly 140× bigger
script means more parse time on cold starts and returns nothing in exchange.

### `src/components/NightSky.svelte` and `OrbitalPlanets.svelte`: no

Effect's `Scope`, `Fiber`, `Schedule` and `Stream` could in principle model the
shooting-star timer loop, the rAF loop and the resize listener as scoped
resources with guaranteed cleanup. But Svelte already gives that guarantee with
`onMount`/`onDestroy` and `$effect` teardown, and both components use it
correctly. Moving to Effect would put a second lifecycle system next to Svelte's
and add about 34 kB gzip to a 29.7 kB client bundle. That more than doubles the
JS the page ships, all for decoration.

### Errors, validation, config and testing: nothing to apply it to yet

- **Typed errors:** nothing can fail in any interesting way.
- **`Schema`:** there's no external input to decode. No forms, no API responses
  and no env config.
- **`Layer`/services:** the only dependency is the `ASSETS` binding.
- **Testing (`@effect/vitest`, `TestClock`):** the repo has no tests, and
  `AGENTS.md` asks to coordinate before adding tooling.

**Verdict:** Effect is overkill for this repo in its current form.

## 3. Effect UI: fit

Effect UI is a full UI framework (Elm-style Components, its own renderer host,
router and query cache), not something you add on top of Svelte. Each of its
features against this site:

| Feature | Fit here | Why |
| --- | --- | --- |
| Elm architecture: Model/Message/`update`/Commands | None | The page has no state transitions besides measuring the hero box once (`App.svelte` `onMount`). There is nothing to model. |
| SSR / prerender via `HtmlServerVite.plugin` | **Real need, wrong tool** | This is the one real gap Effect UI touches. `index.html` ships an empty `#root`, so the page shows no content or `<h1>` without JS, and there are no meta or Open Graph tags. Prerendering would fix that. But Svelte already does it: `svelte/server`'s `render()` at build time, or SvelteKit with prerendering. Neither needs a framework rewrite. Effect UI's docs also don't yet cover hydration or what runtime the emitted "production web handler" targets (e.g. Workers). |
| Headless UI kit (46 components and 5 primitives) | None | The site has no dialogs, menus, tabs, comboboxes, date pickers or forms, so it has nothing for the kit to make accessible. |
| Custom-element publishing (`BrowserHost.defineElement`) | None | This could embed an Effect UI widget inside the Svelte page. No widget here needs it. |
| D3 interop | Unknown | Both components drive SVG imperatively via `d3.select(svgRef)`. The Effect UI article doesn't document a ref or escape-hatch pattern for imperative DOM libraries. |

Adopting Effect UI would mean rewriting `App.svelte` and both components (about
200 lines) in a framework that is in public preview, not on npm and changing its
APIs. **Verdict: no fit today.**

One honest counterpoint: because the site is so small, it would make a cheap,
low-stakes **sandbox** if Thomas wants hands-on time with Effect UI's
prerendering. A full port is an afternoon, and nothing important would break.
That is a learning exercise, though, not an improvement to the site. It makes
the most sense once Effect UI is published to npm and its Workers deployment
story is documented.

## 4. Cost and risk

| | Effect in the Worker | Effect in the client | Effect UI rewrite |
| --- | --- | --- | --- |
| Bundle impact | 0.24 kB to about 34 kB gzip (about 120 kB with `Schema`) | 29.7 kB to about 64 kB+ gzip | Unknown; no published numbers. It replaces Svelte but still needs the Effect runtime. |
| Workers limits | Fine (3 MB / 10 MB) | n/a | Unknown whether the emitted handler runs on Workers |
| Maturity | Stable (4.1.7 on npm) | Stable | **Public preview**, pkg.pr.new snapshots only, experimental APIs, migrating into the Effect monorepo |
| Learning / maintenance | New paradigm for a 19-line file | Two lifecycle systems in one component | New framework; D3 interop undocumented |
| Benefit today | None | None | Prerendering, which Svelte already provides |

## 5. Recommendation

**Don't adopt Effect or Effect UI in this repo now.** Nothing here needs it yet.

**Best first step:** no Effect work. If someone wants to improve the site, the
one real gap is first paint without JS: prerender the hero with Svelte's own
server renderer and add meta and Open Graph tags. That needs no new
dependencies. It is outside the scope of this study.

### When this changes

Revisit Effect when the **Worker first gets real logic**. Likely triggers: the
"Missions" section starts loading data (e.g. GitHub repos via the API), or a
contact or newsletter form posts to the Worker, or KV, D1 or a queue appears.
Then:

1. Write that new route in `src/worker.ts` with Effect. Use `Schema` for the
   request body and upstream response, typed errors mapped to HTTP status,
   `Effect.timeout` and `Effect.retry` on the upstream `fetch`, and a `Layer` for
   the bindings.
2. Keep the Svelte UI as is. Effect stays server-side, so the client bundle
   doesn't change.
3. Measure the Worker size against a lighter option such as Valibot. Expect
   about 100 to 120 kB gzip once `Schema` is involved. Consider skipping Effect
   for the redirect and asset passthrough so static requests stay cheap.
4. Agree on test tooling first (per `AGENTS.md`), then use `@effect/vitest` for
   the route.

Revisit Effect UI only once it is on npm and documents hydration and Workers
deployment, and only if the site grows interactive UI that the kit would cover.

---

*Measurement method:* sizes come from `bun run build` in this repo and from
`bun build --minify --target=browser` of small standalone entry files against
`effect@4.1.7` in a scratch directory, gzipped with `gzip -9`. Effect UI details
come from https://ui.effect.website/article.md as of 2026-11-28.
