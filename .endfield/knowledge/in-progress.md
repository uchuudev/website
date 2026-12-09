# In progress / known state (9 Dec 2026, confirmed by survey)

- No open PRs. main = 8e6bec6 (merge of #18), main checkout clean and in sync, only worktree is the main checkout (no leftover worktrees). CI green (last 5 runs).
- PR history: #4 closed (old "React + V2"), #8 deps (Vite 8, TS 7) merged, #9 Effect study closed, #10 prerender + social meta merged, #11 worker smoke tests merged, #16 CI, #17 svelte-check, #18 bun@1.4.5 all merged (autonomous, 5 Dec).
- Issues: only #12 open (size:large, planning): showcase projects on the site, no private-repo or tailnet links. Needs Thomas's planning, probably after the aminyan.dev -> uchuu.dev move (uchuudev/issues#1). Do not start it. #13/#14/#15 closed.
- The landing page still says "Missions: Coming Soon".
- Housekeeping, low priority (all merged into main):
  - Local branches: t3code/update-packages, tm/add-ci-build-test-workflow, tm/add-svelte-check-script, tm/bump-bun-packagemanager-version, tm/prerender-landing-social-meta, tm/placeholder, tm/placeholder-1.
  - Remote branches: autonomous/worker-smoke-test, tm/add-ci-build-test-workflow, tm/add-svelte-check-script, tm/bump-bun-packagemanager-version (kept on purpose, auto-delete off).
  - Local `dist/` in the main checkout is from 7 Aug (stale): rebuild before running `bun run test` there. `.wrangler/` is in the checkout (gitignored).
- Unknown, needs Thomas or the Cloudflare dashboard: whether Workers Builds is connected with the README settings, Worker Previews switched on (a preview comment appeared on PR #10, so probably), leftover preview deployments (e.g. for deleted branch tm/prerender-landing-social-meta), whether the legacy Vercel DNS records were removed. Dashboard/DNS is Perlica's/Thomas's.
- Autonomous work is paused: start nothing new unless Thomas/Main ask.
- Survey thread mcp:9abd4a2f-... finished; no live threads on this project.
