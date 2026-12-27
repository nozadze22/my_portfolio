#!/usr/bin/env node
/**
 * Replaces root `wrangler` so Cloudflare's default `npx wrangler deploy`
 * builds OpenNext in frontend/ then deploys via root wrangler.jsonc.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const shimDir = dirname(fileURLToPath(import.meta.url));
const root = join(shimDir, "../..");
const predeploy = join(root, "scripts/cloudflare-ci-predeploy.mjs");
const rootConfig = join(root, "wrangler.jsonc");

const args = process.argv.slice(2);
const isDeploy =
  args[0] === "deploy" ||
  args[0] === "publish" ||
  args.includes("deploy") ||
  args.includes("publish");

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
  if (!existsSync(join(root, "wrangler.jsonc"))) {
    console.error(
      "[wrangler-shim] Missing root wrangler.jsonc — push latest code or set deploy to: node scripts/cloudflare-deploy.mjs",
    );
    process.exit(1);
  }
  run(process.execPath, [predeploy], {
    env: { ...process.env, FORCE_CF_AUTOBUILD: "1" },
  });
}

const frontendWrangler = join(
  root,
  "frontend/node_modules/wrangler/bin/wrangler.js",
);

if (isDeploy && existsSync(frontendWrangler)) {
  run(process.execPath, [frontendWrangler, ...args, "--config", rootConfig], {
    cwd: root,
  });
} else if (isDeploy) {
  run(
    "pnpm",
    [
      "--dir",
      "frontend",
      "exec",
      "wrangler",
      ...args,
      "--config",
      rootConfig,
    ],
    { cwd: root },
  );
} else {
  run("npx", ["-y", "wrangler@4.177.0", ...args], { cwd: root });
}