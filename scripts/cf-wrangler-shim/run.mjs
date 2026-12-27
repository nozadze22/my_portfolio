#!/usr/bin/env node
/**
 * Replaces root `wrangler` so Cloudflare's `npx wrangler deploy` (or preview on CI)
 * builds OpenNext in frontend/ then deploys via root wrangler.jsonc.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { findRepoRoot } from "./find-repo-root.mjs";

const shimDir = dirname(fileURLToPath(import.meta.url));
const root =
  findRepoRoot(shimDir, join(shimDir, "../..")) ??
  join(shimDir, "../..");

const predeploy = join(root, "scripts/cloudflare-ci-predeploy.mjs");
const rootConfig = join(root, "wrangler.jsonc");
const openNextWorker = join(root, "frontend/.open-next/worker.js");

function isCi() {
  const cwd = process.cwd();
  return (
    cwd.includes("buildhome") ||
    process.env.CF_BUILD_ID != null ||
    process.env.FORCE_CF_AUTOBUILD === "1"
  );
}

const rawArgs = process.argv.slice(2);
let wranglerArgs = rawArgs;
const startedAsPreview = rawArgs[0] === "preview";

if (startedAsPreview && isCi()) {
  console.log(
    "[wrangler-shim] Workers Builds should use production deploy — running `wrangler deploy` instead of `preview`.",
  );
  console.log(
    "[wrangler-shim] In the dashboard, set Deploy command to: npx wrangler deploy",
  );
  wranglerArgs = ["deploy", ...wranglerArgs.slice(1)];
}

const isDeploy =
  wranglerArgs[0] === "deploy" ||
  wranglerArgs[0] === "publish" ||
  wranglerArgs.includes("deploy") ||
  wranglerArgs.includes("publish");

function run(cmd, cmdArgs, opts = {}) {
  const result = spawnSync(cmd, cmdArgs, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
    ...opts,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (isDeploy) {
  if (!existsSync(rootConfig)) {
    console.error(
      `[wrangler-shim] Missing root wrangler.jsonc (looked from ${shimDir}, cwd=${process.cwd()}, root=${root}).`,
    );
    console.error(
      "[wrangler-shim] Push latest main or set Deploy command to: pnpm run deploy",
    );
    process.exit(1);
  }
  if (!existsSync(openNextWorker)) {
    run(process.execPath, [predeploy], {
      env: { ...process.env, FORCE_CF_AUTOBUILD: "1" },
    });
  }
}

const frontendWrangler = join(
  root,
  "frontend/node_modules/wrangler/bin/wrangler.js",
);

const configFlag = ["--config", rootConfig];
const syncName = join(root, "scripts/sync-wrangler-worker-name.mjs");

if (isDeploy && existsSync(syncName)) {
  run(process.execPath, [syncName], { cwd: root });
}

if (isDeploy && existsSync(frontendWrangler)) {
  run(process.execPath, [frontendWrangler, ...wranglerArgs, ...configFlag], {
    cwd: root,
  });
} else if (isDeploy) {
  run(
    "pnpm",
    ["--dir", "frontend", "exec", "wrangler", ...wranglerArgs, ...configFlag],
    { cwd: root },
  );
} else if (startedAsPreview) {
  run("npx", ["-y", "wrangler@4.177.0", ...wranglerArgs, ...configFlag], {
    cwd: root,
  });
} else {
  run("npx", ["-y", "wrangler@4.177.0", ...wranglerArgs], { cwd: root });
}