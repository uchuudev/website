import { expect, test } from "bun:test";
import { join } from "node:path";

import packageJson from "../package.json";

const ROOT = join(import.meta.dir, "..");

// Runs the guard on its own, never `bun run deploy`, so a broken guard can't deploy from a test.
function runGuard(variables: Record<string, string>) {
  const { WORKERS_CI: _ci, ALLOW_LOCAL_DEPLOY: _allow, ...env } = process.env;
  return Bun.spawnSync(["bun", "scripts/require-workers-builds.ts"], { cwd: ROOT, env: { ...env, ...variables } });
}

test("bun run deploy goes through the guard, then the checks", () => {
  expect(packageJson.scripts.deploy).toBe("bun scripts/require-workers-builds.ts && bun run build && cf deploy");
});

test("the guard refuses an accidental local deploy", () => {
  const result = runGuard({});
  expect(result.exitCode).toBe(1);
  expect(result.stderr.toString()).toContain("Blocked");
});

test("the guard allows Workers Builds and a deliberate one-off", () => {
  expect(runGuard({ WORKERS_CI: "1" }).exitCode).toBe(0);
  expect(runGuard({ ALLOW_LOCAL_DEPLOY: "1" }).exitCode).toBe(0);
});
