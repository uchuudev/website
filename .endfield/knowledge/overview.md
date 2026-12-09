# uchuu.dev website: overview

- Repo `uchuudev/website`, checkout `/home/thomas/Projects/uchuu-website` on miina, T3 project "uchuu-website" (id 3f966c99-5315-4517-ba4b-bfff37e2215e). Worktrees: `/home/thomas/.t3/worktrees/uchuu-website/`.
- A small landing page for Thomas's Uchuu brand: Svelte 5 single-page app (3 components: hero, stars + orbiting-planets D3 animations; a "Missions" section is mentioned as future), built with Vite + bun. About 200 lines of source; 29.7 kB gzip client JS (Nov 28).
- Served by a Cloudflare Worker (`src/worker.ts`, 19 lines): `uchuu.dev` -> 308 redirect to `www.uchuu.dev` (path + query kept); everything else goes to the `ASSETS` binding unchanged. The SPA fallback to `index.html` comes from `not_found_handling: "single-page-application"` in `wrangler.jsonc`, not from the Worker.
- Routes: `uchuu.dev/*` and `www.uchuu.dev/*` (Worker routes). Moved from Vercel to Cloudflare on 7 Aug 2026 (commit 1c96af0). Legacy Vercel DNS records may still exist, unused (cleanup needed DNS authorisation; unknown if done).
- Landing page is prerendered at build time with Svelte's own renderer (no SvelteKit), with Open Graph/Twitter/description/canonical/theme-color tags and a 1200x630 og:image (PR #10, merged 30 Nov, merge commit 0f5cb7e).
- Effect / Effect UI study (PR #9, closed, branch deleted): not worth it for a static landing page. Revisit only if the Worker gets real logic (contact form, data for Missions). Effect would grow the Worker ~140x.
- Planned (waits on Thomas's planning and the aminyan.dev -> uchuu.dev move): issue #12, showcase his projects without linking private repos.
- Domains: aminyan.dev -> uchuu.dev move is planned (large idea).
