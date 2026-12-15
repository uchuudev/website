# How Thomas wants this project handled (from past threads)

- **SWARM RULE (Thomas, 15 Dec, via Main):** "set the swarm with deepseek in stone going forward for all new t3 threads." Every new T3 thread I launch runs on Opus (medium) as orchestrator and reviewer, and its prompt includes: "Swarm as many DeepSeek subagents as you need to parallelize the work." These are native T3 child threads on the pi provider (DeepSeek V4.1 Flash). Opus splits the work by file or area and reviews every diff. Merge rules unchanged. (Supersedes the pi-command trial of 13-14 Dec.)
- **boat.dev (Thomas, 15 Dec):** for anything that may use a lot of CPU/RAM, use a boat.dev machine (small or default): `boat` skill, `--no-env`, delete after, max 2 boxes; after 20 Dec only if Thomas keeps the plan. The website is small, so it rarely applies. Put this line in briefs that might need it.
- **RUNNER RULE (Thomas, 14 Dec, via Main):** GitHub-hosted runners are blocked by a billing problem that Thomas is unlikely to fix; Blacksmith jobs run fine. Whenever the website changes, check every workflow job in `.github/workflows/`. Any job still on a GitHub-hosted runner (`ubuntu-latest` etc.) moves to `blacksmith-2vcpu-ubuntu-2404`, in the same PR or in a small PR first. Leave macOS jobs alone and ask Main/Thomas first (Blacksmith macOS costs money). Brief every thread with this. (CI moved in #22.)
- Merge when he says so or when CI is green on your own PR; he said "All good, merge" and "you're good to merge this work now". Merge commit style. haha is off: green CI (CI + Cloudflare Workers Builds check) is enough.
- Link working previews: after a PR, point him at the Cloudflare preview comment; don't guess a `*.workers.dev` URL. If there's no comment, give the dashboard link.
- Branches: keep them on GitHub (auto-delete off) unless he says delete (he did for #9 and after #10's preview).
- Study threads end in a draft PR with a doc only; he closed #9 once it was only a recommendation, then asked for the useful follow-up (prerender) in a new session.
- Briefs that assume code behaviour can be wrong (the worker smoke-test brief assumed headers/routing that don't exist): threads should test what the code does and report the mismatch.
- Prerender/social work: he wanted description wording and the preview image checked with him, not invented.
- Autonomous PRs (#16-#18) were merged by Thomas/threads on green CI.
- Cheap-model trial (13-14 Dec): Opus orchestrating, DeepSeek doing dev work: no meaningful saving, no quality loss (Kimi was excluded).
- General: brief, outcome-first, no step-by-step reports.
