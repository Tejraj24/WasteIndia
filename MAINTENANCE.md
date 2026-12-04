# Maintenance Mode

Puts the entire site behind a branded **503 Service Unavailable** page, controlled by a single environment variable.

## How it works

- [proxy.ts](proxy.ts) (Next.js 16 proxy convention, replaces `middleware.ts`) intercepts every request.
- When `MAINTENANCE_MODE=true`, all routes return **HTTP 503** with:
  - `Retry-After: 3600`
  - `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate`
  - `X-Robots-Tag: noindex, nofollow` (SEO protection)
- HTML routes get the branded maintenance page (self-contained inline CSS — no build assets needed).
- `/api/*` routes get a JSON error body with the same headers.

**Still reachable during maintenance:**

| Paths | Why |
|---|---|
| `/_next/static/*`, `/_next/image/*`, `/public/*` | Static assets so the page itself can render |
| `/favicon.ico`, `/robots.txt`, `/sitemap.xml` | Metadata files |
| `/health`, `/api/health` | Monitoring / load-balancer checks |
| `?maintenance_bypass=true` (query param), `x-maintenance-bypass: true` (header), `maintenance_bypass=true` (cookie) | Dev-team bypass |

## Files

- `proxy.ts` — the proxy + inline maintenance page HTML
- `components/MaintenancePage.tsx` — React version of the page (unused by the proxy; kept as a drop-in for a future app-level `/maintenance` route)

## Turn maintenance mode ON

1. Set the environment variable on Netlify:
   ```
   netlify env:set MAINTENANCE_MODE true
   ```
   (or in the Netlify dashboard: Site configuration → Environment variables)
2. Redeploy so the running functions pick it up:
   ```
   netlify deploy --build --prod
   ```
   or trigger a deploy from the dashboard / push a commit.

> The value is read at request time inside the proxy, but the deployed function bundle only sees env vars injected at build/runtime start — a redeploy (or env-var-triggered rebuild) is required for the change to take effect.

## Turn maintenance mode OFF

```
netlify env:set MAINTENANCE_MODE false
netlify deploy --build --prod
```

## Local testing

```bash
# ON (shell env var overrides the .env value)
MAINTENANCE_MODE=true npm run dev

# Verify
curl -I http://localhost:3000/               # expect 503 + Retry-After + X-Robots-Tag
curl -I http://localhost:3000/api/products   # expect 503 + application/json
curl -I "http://localhost:3000/?maintenance_bypass=true"   # expect 200
curl -I http://localhost:3000/robots.txt     # expect 200 (excluded from maintenance)

# OFF
npm run dev   # .env has MAINTENANCE_MODE=false
```

## Verified locally (2026-12-04)

- ✅ Homepage & `/products` → 503 HTML, correct headers, branded page renders
- ✅ `/api/products` → 503 JSON body, correct headers
- ✅ Bypass via query param and via header → 200
- ✅ `/robots.txt` → 200 during maintenance
- ✅ Mode off → normal 200 responses

## Rollback

Maintenance mode is additive — nothing else changed. To fully remove it, delete `proxy.ts` (and optionally `components/MaintenancePage.tsx` + this file) and redeploy.
