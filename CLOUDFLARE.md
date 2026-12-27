# Cloudflare Workers (Next.js frontend)

The API stays on **Fly.io** (`giorgi-portfolio-api.fly.dev`). Only the **Next.js app** in `frontend/` deploys to Cloudflare via [OpenNext](https://opennext.js.org/cloudflare).

## Why `npx wrangler deploy` at the repo root failed

Wrangler was run from the monorepo root after `bun install` (root has no Next app). There is no static `index.html` at root — the site lives under `frontend/` and must be built with **OpenNext** first. Do **not** use bare `npx wrangler deploy` at the repository root.

## One-time setup (R2 cache for OpenNext)

```bash
cd frontend
npx wrangler r2 bucket create frontend-opennext-cache
```

(Or change `bucket_name` in `frontend/wrangler.jsonc` and create that bucket instead.)

## Cloudflare dashboard (Workers Builds)

Recommended settings:

| Setting | Value |
|--------|--------|
| **Root directory** | `frontend` |
| **Install command** | `pnpm install` (enable Corepack if needed) |
| **Deploy / build command** | `pnpm run deploy` |

Alternative if root directory must stay at repo root:

```bash
corepack enable && pnpm --dir frontend install && pnpm --dir frontend deploy
```

Or from root after `pnpm install` at root: `pnpm run deploy:cloudflare`.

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