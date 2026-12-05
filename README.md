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

Social preview tags live in `index.html`; the preview image and favicon are in
`public/`.

Create a production build and preview it locally with:

```sh
bun run build
bun run preview
```

Type-check the Svelte components and TypeScript in `src` with:

```sh
bun run check
```

Run the tests with:

```sh
bun run build
bun run test
```

`tests/worker.test.ts` calls the fetch handler in `src/worker.ts` with a fake
`ASSETS` binding. `tests/build-output.test.ts` checks `dist/`: the prerendered
landing markup, the social preview tags, the `og:image` file, and the SPA
fallback in the generated Worker config. Run `bun run build` first, or that
file fails (or checks a stale build).

## Cloudflare deployment

The Worker is configured in `wrangler.jsonc`. To deploy from an authenticated
local environment, run:

```sh
bun run deploy
```

Branch previews use [Worker Previews](https://developers.cloudflare.com/workers/previews/).
Preview settings live in the `previews` block of `wrangler.jsonc`; previews do
not inherit top-level vars or bindings, so redefine any you add there. To create
or update the Preview for the current git branch, run:

```sh
bun run deploy:preview # vite build && npx wrangler preview
```

For automatic deployments, import `uchuudev/website` from **Workers & Pages**
in the Cloudflare dashboard and use these settings:

- Production branch: `main`
- Build command: `bun run build`
- Deploy command: `bunx wrangler deploy`
- Preview builds: enabled, with Preview command `npx wrangler preview`
- Root directory: `/`

The Cloudflare Worker name must be `uchuu-website` to match `wrangler.jsonc`.
The same file routes both production hostnames to the Worker; requests to
`uchuu.dev` are permanently redirected to `www.uchuu.dev` by `src/worker.ts`.
