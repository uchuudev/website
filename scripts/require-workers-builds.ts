// Runs before `cf deploy` in `bun run deploy`. Production deploys come only from
// Cloudflare Workers Builds, which sets WORKERS_CI=1, so an unmerged checkout can't go live.
if (process.env.WORKERS_CI !== "1") {
  console.error("Blocked: production deploys run only in Cloudflare Workers Builds, when a PR merges to main.");
  console.error("To see a branch live, open a PR and use its preview link. Emergency steps are in README.md.");
  process.exit(1);
}
