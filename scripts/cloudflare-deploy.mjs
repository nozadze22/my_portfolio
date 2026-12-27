/**
 * Cloudflare Workers Builds — run from repository root.
 * Installs frontend deps, builds with OpenNext, deploys via wrangler (see frontend/wrangler.jsonc).
 *
 * Dashboard: set **Deploy command** to `node scripts/cloudflare-deploy.mjs`
 * (not `npx wrangler deploy`).
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { findRepoRoot } from "./find-repo-root.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = findRepoRoot(scriptDir) ?? join(scriptDir, "..");
const frontend = join(root, "frontend");

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("corepack", ["enable"], root);
const install = spawnSync("pnpm", ["install", "--frozen-lockfile"], {
  cwd: frontend,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: process.env,
});
if (install.status !== 0) {
  run("pnpm", ["install"], frontend);
}
run("pnpm", ["run", "deploy"], frontend);