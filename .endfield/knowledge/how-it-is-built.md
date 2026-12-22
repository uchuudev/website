# What the code does not show

The README and code cover layout, scripts and tests. This is the rest.

- **Deploy settings live in Cloudflare, not the repo** (Workers Builds): branch `main`, build `bun run build`, deploy `bun run deploy`, preview `bun run deploy:preview`. Merging to `main` deploys production.
- Each branch preview keeps its own copy of those settings, so changing the defaults does not update existing previews, and a build already started uses the old ones.
- Ops (Perlica) can read and change these settings and read build logs through Cloudflare's API, with the owner's approval per call. Branch build logs sit under the preview, not the Worker's build list.
- A push with an empty commit re-runs a Cloudflare build.
- To verify a deploy, compare the hashed asset names on https://www.uchuu.dev/ with a local build of `main`.
- `cf migrate` copied the production routes onto Previews; check for that if it is ever run again.
- The split TypeScript setup (`typescript` 6 plus `@typescript/native`) is deliberate, so `svelte-check --tsgo` works.
- A local build needs `bun install --frozen-lockfile` first after a pull that adds dependencies.
- Card images are text-free 1600x900 webp made by the media Bot (Dusk). The AI Dashboard one has a lighter bottom, hence its stronger edge fade.
- An Effect / Effect UI study (PR #9) concluded it is not worth adding to a static landing page.
- The coordinating Bot has no shell: repo and command-line checks need a T3 thread.
