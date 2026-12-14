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
`ASSETS` binding. `tests/build-output.test.ts` checks the build output in
`.cloudflare/output/v1/workers/default/`: the prerendered landing markup, the
social preview tags, the `og:image` file, and the SPA fallback in the generated
Worker config. Run `bun run build` first, or that file fails (or checks a stale
build).

## Cloudflare deployment

The Worker is configured in `cloudflare.config.ts` and deployed with the
[`cf` CLI](https://developers.cloudflare.com/cf/). `bun run deploy` runs
`cf deploy`, which builds and deploys:

```sh
bun run deploy
```

Branch previews use [Worker Previews](https://developers.cloudflare.com/workers/previews/).
Previews use the same config; preview-only settings go in a `ctx.isPreview`
branch of `defineConfig`. `bun run deploy:preview` runs `cf previews deploy`,
which builds and uploads a Worker Preview for the current git branch:

```sh
bun run deploy:preview
```

For automatic deployments, import `uchuudev/website` from **Workers & Pages**
in the Cloudflare dashboard and use these settings:

- Production branch: `main`
- Build command: `bun run build`
- Deploy command: `bun run deploy`
- Preview builds: enabled, with Preview command `bun run deploy:preview`
- Root directory: `/`

The Cloudflare Worker name must be `uchuu-website` to match `cloudflare.config.ts`.
The same file routes both production hostnames to the Worker; requests to
`uchuu.dev` are permanently redirected to `www.uchuu.dev` by `src/worker.ts`.
