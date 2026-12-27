/**
 * Cloudflare Workers Builds often runs `bun install` then `npx wrangler deploy` at
 * repo root. This hook builds OpenNext output under frontend/.open-next so root
 * wrangler.jsonc can deploy (see wrangler.jsonc at repository root).
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { findRepoRoot } from "./find-repo-root.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = findRepoRoot(scriptDir) ?? join(scriptDir, "..");
const frontend = join(root, "frontend");

function isCloudflareWorkersBuild() {
  if (process.env.SKIP_CF_AUTOBUILD === "1") return false;
  if (process.argv.includes("--force")) return true;
  if (process.env.FORCE_CF_AUTOBUILD === "1") return true;
  const cwd = process.cwd();
  if (cwd.includes("buildhome")) return true;
  if (process.env.CF_BUILD_ID) return true;
  return false;
}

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

if (!isCloudflareWorkersBuild()) {
  process.exit(0);
}

if (!existsSync(join(frontend, "package.json"))) {
  console.error("[cloudflare-ci-predeploy] frontend/package.json not found");
  process.exit(1);
}

console.log("[cloudflare-ci-predeploy] Building OpenNext for root wrangler deploy…");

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

const syncName = join(root, "scripts/sync-wrangler-worker-name.mjs");
if (existsSync(syncName)) {
  run(process.execPath, [syncName], root);
}

run("pnpm", ["routes:generate"], frontend);
run("pnpm", ["exec", "opennextjs-cloudflare", "build"], frontend);

console.log("[cloudflare-ci-predeploy] Done — frontend/.open-next is ready");