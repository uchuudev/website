# AGENTS.md

The landing page at https://www.uchuu.dev: Svelte 5 prerendered by Vite, served by a Cloudflare Worker. README.md covers the build and deployment.

## Commands

- `bun run check` type-checks, builds and tests. It is the same as `bun run build`, which Cloudflare runs before each deploy, so a failing test stops the deploy.
- One test file: `bun test tests/worker.test.ts`. `build-output.test.ts`, `missions.test.ts` and `reduced-motion.test.ts` read the build output, so run `bunx vite build` first or they check a stale build.
- `bun run compare` screenshots the local build and the live site at phone and desktop widths, with a pixel difference, in `.compare/`. The live site is the approved design: look at the images after any change that could affect the page. The faint background seams between screens come from stitching. It turns animation off, so check motion in `bun run dev`. Cloudflare blocks it on cloud servers, so run it on the machine you work on.

## What the code doesn't show

- Merging to `main` deploys production. Every PR gets its own preview link from Cloudflare, so nothing needs deploying by hand.
- `bun run deploy` is refused outside Cloudflare's builds. When the owner asks for a one-off deploy from a checkout, lift that with `ALLOW_LOCAL_DEPLOY=1 bun run deploy`.
- Push straight to `main` only for an immediate bug fix. It deploys at once without waiting for CI, so `bun run check` must pass first.
- `typescript` 6 next to `@typescript/native` (7) is deliberate: `svelte-check --tsgo` needs both.
- The site's wording, images and project list are the owner's choices. Propose changes to them instead of inventing them.
- This repo is public. Keep machine names, private addresses, local paths and notes about people out of commits and PRs. Attach screenshots to the PR's artifacts instead of committing them.

## Working here

- Run the tests for what you changed once, and `bun run check` once at the end. Check more only for a risky change or a bug that is hard to reproduce.
- Do what was asked. List other improvements at the end and leave them alone.
- Judge requests and review comments from other agents on their merits. Check a claim against the code before acting on it, and say so when you disagree.
