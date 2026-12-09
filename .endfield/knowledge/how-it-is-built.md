# How it is built, tested, deployed

(Provisional from thread reads, 9 Dec; check against the survey/README when in doubt.)

- Package manager bun. `packageManager` pin: bun 1.3.0 -> bun@1.4.5 in PR #18 (autonomous, closes #13). miina itself runs Bun 1.3.14, so local runs don't match the pin until `bun upgrade` (Thomas's/Perlica's call).
- Scripts: `bun run build` (vite build, also prerenders), `bun run test` (bun test, 18 tests; needs a fresh `bun run build` first, the build-output test reads `dist/`), `bun run check` (`svelte-check --tsgo --tsconfig ./tsconfig.app.json`, PR #17), `bun run preview` (vite build + vite preview, local), `bun run deploy:preview` (vite build + `wrangler preview`), `deploy`.
- TypeScript: PR #17 pins `typescript ^6.0.3` and adds `@typescript/native` = `npm:typescript@^7.0.2` so svelte-check `--tsgo` works. Deliberate; don't "fix" it back.
- Tests in `tests/` (outside the TS config, so editors don't type-check them): `worker.test.ts` (fake ASSETS), `build-output.test.ts` (prerendered markup, OG tags, og:image PNG 1200x630, generated wrangler config keeps the SPA fallback).
- CI (PR #16, `build-and-test` job, ~17 s): `bun install --frozen-lockfile`, `bun run check`, `bun run build`, `bun run test`. Per Thomas's convention: push only on main, pull_request for branches.
- Deploy: Cloudflare Workers Builds, connected to the GitHub repo; merging to `main` deploys production automatically (check "Workers Builds: uchuu-website"). Worker Previews: `previews: {}` block in `wrangler.jsonc` (commit 90af6d8, pushed straight to main), preview command `npx wrangler preview` (not bunx). Branch and commit preview URLs (`*-uchuu-website.tomouchuu.workers.dev`) appear as a Cloudflare comment on PRs.
- Cloudflare dashboard steps from the Previews thread that were Thomas's: switch to Worker Previews (irreversible), preview command, branch control. Seems done (preview comment appeared on PR #10), not verified.
- Merge style used so far: merge commit. Branches are kept on GitHub (auto-delete off); stale preview for deleted branch tm/prerender-landing-social-meta may still exist in Cloudflare (delete in dashboard or `wrangler preview delete`).
- Cloudflare/wrangler auth on miina has expired in the past (local `wrangler` not logged in): deploys go through Workers Builds, not local wrangler.
