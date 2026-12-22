// Runs before `cf deploy` in `bun run deploy`. Production deploys come from Cloudflare Workers
// Builds, which sets WORKERS_CI=1, so an unmerged checkout can't go live by accident.
// ALLOW_LOCAL_DEPLOY=1 lifts this for one deliberate deploy.
if (process.env.WORKERS_CI !== "1" && process.env.ALLOW_LOCAL_DEPLOY !== "1") {
  console.error("Blocked: production deploys run in Cloudflare Workers Builds, when a PR merges to main.");
  console.error("To see a branch live, open a PR and use its preview link.");
  console.error("If the owner asked for a one-off deploy from this checkout: ALLOW_LOCAL_DEPLOY=1 bun run deploy");
  process.exit(1);
}
