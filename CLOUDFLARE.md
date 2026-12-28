# Cloudflare Workers (frontend)

The frontend is a static build served from `frontend/out` by Cloudflare Workers.
The API stays on **Fly.io** (`https://giorgi-portfolio-api.fly.dev`).

## Cloudflare dashboard

| Setting | Value |
|--------|--------|
| **Production branch** | `main` |
| **Root directory** | `/` |
| **Build command** | `pnpm run build:cloudflare` |
| **Deploy command** | `npx wrangler deploy` |
| **Preview command** | `npx wrangler preview` |

- `main` deploys to production: `https://my-portfolio.giorgin432.workers.dev`
- Other branches create a preview.

## Environment

Build variable `NEXT_PUBLIC_API_URL` = `https://giorgi-portfolio-api.fly.dev`
(this is also the default in `scripts/cloudflare-build.mjs`).

On Fly, `CORS_ORIGIN` must be `https://my-portfolio.giorgin432.workers.dev`.

## Local preview

```bash
pnpm install
pnpm run build:cloudflare
pnpm exec wrangler dev
```
