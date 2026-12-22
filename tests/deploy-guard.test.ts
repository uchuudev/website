import { expect, test } from "bun:test";
import { join } from "node:path";

import packageJson from "../package.json";

const ROOT = join(import.meta.dir, "..");

// Runs the guard on its own, never `bun run deploy`, so a broken guard can't deploy from a test.
function runGuard(workersCi: string | undefined) {
  const { WORKERS_CI: _, ...env } = process.env;
  return Bun.spawnSync(["bun", "scripts/require-workers-builds.ts"], {
    cwd: ROOT,
    env: workersCi === undefined ? env : { ...env, WORKERS_CI: workersCi },
  });
}

test("bun run deploy goes through the guard first", () => {
  expect(packageJson.scripts.deploy).toBe("bun scripts/require-workers-builds.ts && cf deploy");
});

test("the guard blocks outside Workers Builds and passes inside it", () => {
  const local = runGuard(undefined);
  expect(local.exitCode).toBe(1);
  expect(local.stderr.toString()).toContain("Blocked");
  expect(runGuard("1").exitCode).toBe(0);
});
