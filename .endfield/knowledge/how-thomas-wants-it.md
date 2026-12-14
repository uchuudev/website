# How Thomas wants this project handled (from past threads)

- **RUNNER RULE (Thomas, 14 Dec, via Main):** GitHub-hosted runners are blocked by a billing problem that Thomas is unlikely to fix; Blacksmith jobs run fine. Whenever the website changes, check every workflow job in `.github/workflows/`. Any job still on a GitHub-hosted runner (`ubuntu-latest` etc.) moves to `blacksmith-2vcpu-ubuntu-2404`, in the same PR or in a small PR first. Leave macOS jobs alone and ask Main/Thomas first (Blacksmith macOS costs money). Brief every thread with this.
- Merge when he says so or when CI is green on your own PR; he said "All good, merge" and "you're good to merge this work now". Merge commit style. haha is off: green CI (CI + Cloudflare Workers Builds check) is enough.
- Link working previews: after a PR, point him at the Cloudflare preview comment; don't guess a `*.workers.dev` URL. If there's no comment, give the dashboard link.
- Branches: keep them on GitHub (auto-delete off) unless he says delete (he did for #9 and after #10's preview).
- Study threads end in a draft PR with a doc only; he closed #9 once it was only a recommendation, then asked for the useful follow-up (prerender) in a new session.
- Briefs that assume code behaviour can be wrong (the worker smoke-test brief assumed headers/routing that don't exist): threads should test what the code does and report the mismatch.
- Prerender/social work: he wanted description wording and the preview image checked with him, not invented.
- Autonomous PRs (#16-#18) were merged by Thomas/threads on green CI.
- Cheap-model trial (13-14 Dec): "Opus orchestrates, a cheap model (pi) does the dev work". Result: no meaningful saving, no quality loss. DeepSeek only: Kimi is out.
- General: brief, outcome-first, no step-by-step reports.
