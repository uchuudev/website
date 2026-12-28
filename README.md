# Uchuu website

The Uchuu landing page is a Svelte 5 and Vite application deployed as static
assets on Cloudflare Workers.

## Development

This repository uses Bun 1.4.5.

```sh
bun install
bun run dev
```

Production builds prerender `src/App.svelte` with `svelte/server` (see the
`prerender` plugin in `vite.config.ts`) and inject the markup into
`index.html`, so the page renders without JavaScript and the client hydrates
it. Code that touches `window` or the DOM must run in `onMount`, not at the top
level of a component or in `onDestroy`, because both also run during
prerendering. The dev server skips prerendering and mounts client-side.

The build also puts the stylesheet into `index.html` (the `inlineStylesheet`
plugin). For up to about 30 seconds during a deploy, Cloudflare can serve the
page from one version and look for its hashed files in the other, where they are
missing. The page keeps its layout and styles then. Without its script it has no
stars or planets, and the first screen keeps the plainer page background.

Social preview tags live in `index.html`; the preview image and favicon are in
`public/`.

Create a production build and preview it locally with:

```sh
bun run preview
```

Type-check, build and test in one go:

```sh
bun run build
```

Type-checking (site, tests, scripts and config) and the Vite build run side by side,
then the tests. It fails if any step fails. Cloudflare runs it before deploying, so a failing
check stops the deploy. `bun run deploy` runs it again, because `cf deploy` only
calls `vite build`. `bun run check`, which CI runs, is the same command. The
parts also run on their own as `bun run typecheck`, `bunx vite build` and
`bun run test`.

Compare a local production build with the live site at phone and desktop widths:

```sh
bun run compare
```

It writes local, live and difference screenshots to `.compare/` (gitignored) and
prints how many pixels differ. It needs a browser: if none is installed, run
`bunx playwright-core install chromium`.

`tests/worker.test.ts` calls the fetch handler in `src/worker.ts` with a fake
`ASSETS` binding. `tests/build-output.test.ts` checks `.cloudflare/output/`: the prerendered
landing markup, the inlined stylesheet, the social preview tags, the `og:image` file, and the 404 for
missing files in the generated Worker config. `tests/missions.test.ts` checks the
prerendered Missions section against `src/data/missions.ts`: names and images in
order, 1600x900 WebP files, and no links to private repos, tailnet hosts or
`*.vercel.app`. `tests/reduced-motion.test.ts` runs the built page in a simulated
browser and checks that the stars and planets stay still when the visitor asks for
reduced motion, and that the orbits follow the heading when its size changes. These
three read the last build, so run `bunx vite build` before running them on their own.

## Cloudflare deployment

The Worker is configured in `cloudflare.config.ts` and deployed with the
[`cf` CLI](https://developers.cloudflare.com/cf/) (installed as a
devDependency). `bun run build` writes Cloudflare Build Output to
`.cloudflare/output/`. A path with no matching file returns a 404. Merging to
`main` deploys production through Workers Builds (settings below).

`bun run deploy` refuses to run anywhere else, and `.claude/settings.json` stops
Claude Code from calling `cf deploy` directly or force pushing. For a deliberate
one-off, such as when Workers Builds is down, deploy the current checkout with:

```sh
ALLOW_LOCAL_DEPLOY=1 bun run deploy
```

Branch previews use [Worker Previews](https://developers.cloudflare.com/workers/previews/).
Preview settings are the `ctx.isPreview` branch of `cloudflare.config.ts`;
Previews get no production routes, and any vars or bindings Previews need must
be added there. To create or update the Preview for the current git branch, run:

```sh
bun run deploy:preview # cf previews deploy
```

For automatic deployments, import `uchuudev/website` from **Workers & Pages**
in the Cloudflare dashboard and use these settings:

- Production branch: `main`
- Build command: `bun run build`
- Deploy command: `bun run deploy`
- Preview builds: enabled, with Preview command `bun run deploy:preview`
- Root directory: `/`

Note: `cf` needs Node.js 22.23+, 24.22+ or 26.12+.

The Cloudflare Worker name must be `uchuu-website` to match
`cloudflare.config.ts`. The same file routes both production hostnames to the
Worker; requests to `uchuu.dev` are permanently redirected to `www.uchuu.dev`
by `src/worker.ts`.
