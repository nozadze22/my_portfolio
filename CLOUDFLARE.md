# Cloudflare Workers (Next.js frontend)

The API stays on **Fly.io** (`giorgi-portfolio-api.fly.dev`). Only the **Next.js app** in `frontend/` deploys to Cloudflare via [OpenNext](https://opennext.js.org/cloudflare).

## Why your build log still shows the static-files error

Typical causes (often **both**):

1. **Deploy command** is still `npx wrangler deploy` at the **repo root** — that skips `frontend/` and OpenNext entirely.
2. **Production branch** on Cloudflare is **`main`**, but OpenNext + `frontend/wrangler.jsonc` may only exist on **`development`** until you merge/push.

Your log (`bun install` → 21 packages → `npx wrangler deploy`) matches (1). Fix the command below, then confirm the branch Cloudflare clones includes `frontend/wrangler.jsonc`.

## Why `npx wrangler deploy` at the repo root failed

Wrangler was run from the monorepo root after `bun install` (root has no Next app). There is no static `index.html` at root — the site lives under `frontend/` and must be built with **OpenNext** first. Do **not** use bare `npx wrangler deploy` at the repository root.

## One-time setup (R2 cache for OpenNext)

```bash
cd frontend
npx wrangler r2 bucket create frontend-opennext-cache
```

(Or change `bucket_name` in `frontend/wrangler.jsonc` and create that bucket instead.)

## Cloudflare dashboard (Workers Builds)

### Option A — root directory `frontend` (simplest)

| Setting | Value |
|--------|--------|
| **Production branch** | `development` **or** `main` after merge (must contain `frontend/wrangler.jsonc`) |
| **Root directory** | `frontend` |
| **Install command** | `pnpm install` |
| **Deploy command** | `pnpm run deploy` |

### Option B — root directory = repository root (your current setup)

| Setting | Value |
|--------|--------|
| **Production branch** | same as above |
| **Root directory** | `/` (repo root) |
| **Install command** | optional; root `bun install` alone is not enough for Next |
| **Deploy command** | **`node scripts/cloudflare-deploy.mjs`** |

Or: **`pnpm run deploy`** (same script).

**Remove** `npx wrangler deploy` from the dashboard — or keep it **only after** this repo’s workaround is on the branch Cloudflare builds (see below).

### Workaround if you cannot change the deploy command

The repo includes:

- **`wrangler.jsonc`** at the **repository root** (points at `frontend/.open-next/…`)
- **`postinstall`** → `scripts/cloudflare-ci-predeploy.mjs` (runs on Cloudflare’s builder only, builds OpenNext after root `bun install`)

So the default pipeline `bun install` → `npx wrangler deploy` can work **after you push** and Cloudflare clones a branch that contains `frontend/wrangler.jsonc` + OpenNext deps (e.g. **`development`**, or **`main`** after merge).

Set **Production branch** in Cloudflare to that branch. Optional build variable: `NEXT_PUBLIC_API_URL`.

## Environment variables (Cloudflare → Build variables)

Set at least:

- `NEXT_PUBLIC_API_URL` = `https://giorgi-portfolio-api.fly.dev`

Use the same values you use on Vercel for any other `NEXT_PUBLIC_*` vars.

After the frontend URL is known, update **Fly** secrets:

- `CORS_ORIGIN` = your Cloudflare Workers URL (e.g. `https://my-portfolio.<subdomain>.workers.dev`)
- `FRONTEND_URL` = same URL

## Local preview (optional)

```bash
cd frontend
pnpm install
pnpm run preview
```

OpenNext is best tested on Linux/WSL; production builds run on Cloudflare’s Linux builders.

## Deploy from your machine

```bash
cd frontend
pnpm install
pnpm run deploy
```

Requires `wrangler login` or `CLOUDFLARE_API_TOKEN` with Workers deploy permission.