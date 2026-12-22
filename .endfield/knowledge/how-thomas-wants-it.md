# Working rules for this project

- New threads run on Opus as orchestrator and reviewer, with DeepSeek subagents for parallel work.
- CPU or memory heavy work goes to a boat.dev machine (`boat` skill, `--no-env`, small or default, delete after, at most 2).
- Screenshots and visual evidence go in the pull request's artifacts, not in committed files. The PR description says "Screenshots: see the Artifacts tab".
- CI runs on `blacksmith-2vcpu-ubuntu-2404`. Ask before adding a macOS job.
- For visible changes, the owner reviews the preview linked in the PR comment before merge; do not guess a preview URL.
- Description wording and images are confirmed with the owner, not invented.
- Project cards on the site carry no links unless an entry has an explicit public URL.
