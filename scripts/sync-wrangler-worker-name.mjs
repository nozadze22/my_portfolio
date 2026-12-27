/**
 * Workers Builds: wrangler `name` must match the Worker connected to this Git repo.
 * Cloudflare sets WRANGLER_CI_OVERRIDE_NAME — that wins over manual WRANGLER_WORKER_NAME.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { findRepoRoot } from "./find-repo-root.mjs";

const ciName = (process.env.WRANGLER_CI_OVERRIDE_NAME ?? "").trim();
const manualName = (
  process.env.WRANGLER_WORKER_NAME ||
  process.env.CLOUDFLARE_WORKER_NAME ||
  ""
).trim();

const name = ciName || manualName;

if (ciName) {
  console.log(
    `[sync-wrangler-worker-name] Using WRANGLER_CI_OVERRIDE_NAME="${ciName}"`,
  );
} else if (manualName) {
  console.log(
    `[sync-wrangler-worker-name] Using WRANGLER_WORKER_NAME="${manualName}"`,
  );
}

if (!name) {
  process.exit(0);
}

const root = findRepoRoot() ?? process.cwd();
for (const rel of ["wrangler.jsonc", "frontend/wrangler.jsonc"]) {
  const path = join(root, rel);
  let text = readFileSync(path, "utf8");
  text = text.replace(/"name"\s*:\s*"[^"]*"/, `"name": "${name}"`);
  text = text.replace(
    /"service"\s*:\s*"[^"]*"/g,
    `"service": "${name}"`,
  );
  writeFileSync(path, text);
  console.log(`[sync-wrangler-worker-name] Updated ${rel} → "${name}"`);
}