import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Monorepo root (contains wrangler.jsonc + frontend/package.json).
 * pnpm installs the wrangler shim under node_modules/, so ../.. from run.mjs is wrong.
 */
export function findRepoRoot(...startDirs) {
  const seen = new Set();
  const queue = [];

  for (const dir of startDirs) {
    if (dir && !seen.has(dir)) {
      seen.add(dir);
      queue.push(dir);
    }
  }
  if (!seen.has(process.cwd())) {
    queue.push(process.cwd());
  }

  for (const start of queue) {
    let dir = start;
    for (;;) {
      if (
        existsSync(join(dir, "wrangler.jsonc")) &&
        existsSync(join(dir, "frontend", "package.json"))
      ) {
        return dir;
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }

  return null;
}