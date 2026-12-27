/**
 * Workers Builds: deployed Worker name must match wrangler.jsonc `name`.
 * Set build variable WRANGLER_WORKER_NAME to the exact name in Cloudflare Dashboard.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { findRepoRoot } from "./find-repo-root.mjs";

const name = (
  process.env.WRANGLER_WORKER_NAME ||
  process.env.CLOUDFLARE_WORKER_NAME ||
  ""
).trim();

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
  console.log(`[sync-wrangler-worker-name] ${rel} → name/service "${name}"`);
}