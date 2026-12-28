/**
 * Cloudflare Workers Builds — run from the repository root.
 * Installs frontend dependencies and writes the static site to frontend/out.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const frontend = join(root, "frontend");

const env = {
  ...process.env,
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL || "https://giorgi-portfolio-api.fly.dev",
};

function pnpm(...args) {
  const result = spawnSync("pnpm", args, {
    cwd: frontend,
    stdio: "inherit",
    shell: process.platform === "win32",
    env,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

pnpm("install", "--frozen-lockfile");
pnpm("run", "build");
