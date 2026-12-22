# How the owner wants this project handled

Merge rules are in the Bot's instructions. These are the rest.

- New threads run on Opus as orchestrator and reviewer, with this line in the brief: "Swarm as many DeepSeek subagents as you need to parallelize the work."
- CPU or memory heavy work goes to a boat.dev machine (`boat` skill, `--no-env`, small or default, delete after, at most 2).
- Screenshots and visual evidence go in the pull request's artifacts, not in committed files. The PR description says "Screenshots: see the Artifacts tab".
- CI runs on `blacksmith-2vcpu-ubuntu-2404`; change runners only if the owner says so. Ask before adding a macOS job.
- For visible changes, point him at the preview comment on the PR; do not guess a preview URL.
- Description wording and images are checked with him, not invented.
- Project cards on the site carry no links unless an entry has an explicit public URL.
- Reports are brief and lead with the outcome.
