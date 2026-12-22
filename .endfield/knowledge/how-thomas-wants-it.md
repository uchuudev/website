# How the owner wants this project handled

Merge rules are in the Bot's instructions. These are the rest.

- New threads run on Opus as orchestrator and reviewer, with this line in the brief: "Swarm as many DeepSeek subagents as you need to parallelize the work." (15 Dec)
- CPU or memory heavy work goes to a boat.dev machine (`boat` skill, `--no-env`, small or default, delete after, at most 2).
- Screenshots and visual evidence go in the pull request's artifacts, not in committed files, so the repo stays free of them. The PR description says "Screenshots: see the Artifacts tab".
- CI runners: the 14 Dec rule was Blacksmith (`blacksmith-2vcpu-ubuntu-2404`) because hosted runners were not starting; ask before adding a macOS job, which costs money. The model-audit request from Main says CI stays on GitHub-hosted runners. Unresolved: do not change runners until the owner confirms.
- For visible changes, point him at the Cloudflare preview comment on the PR; do not guess a preview URL.
- Description wording and images are checked with him, not invented.
- Project cards on the site carry no links unless an entry has an explicit public URL, because most projects are in private repos.
- Reports are brief and lead with the outcome.
