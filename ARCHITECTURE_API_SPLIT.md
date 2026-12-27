# AccessGuard API Architecture & Future Split Roadmap

## Current Setup — Option 1: Unified Codebase + Dedicated `api.yourdomain.com` Subdomain

AccessGuard currently runs as a single Next.js project deployed on Vercel, with host-based middleware routing in `src/middleware.ts` so customers get a dedicated API host without maintaining two servers:

- **Main App**: `https://yourdomain.com` (Landing, Pricing, Docs, Auth, Dashboard, Admin Panel)
- **Public API Host**: `https://api.yourdomain.com`
  - `POST https://api.yourdomain.com/v1/ingest/login` → rewrites to `/api/ingest/login`
  - `GET https://api.yourdomain.com/v1/health` (or `/health`) → rewrites to `/api/health`
  - Non-API paths on `api.yourdomain.com` return JSON `404`

### Vercel Setup for Option 1
1. Add both `yourdomain.com` and `api.yourdomain.com` under **Vercel Project → Settings → Domains**.
2. Set `NEXT_PUBLIC_API_URL=https://api.yourdomain.com` in Vercel Environment Variables.
3. All Docs snippets and Dashboard API Key integration modals automatically display `https://api.yourdomain.com/v1/ingest/login`.

---

## Future Upgrade — Option 2: Separate Frontend & Backend Services

When ready to split into two independent deployments (without breaking existing `api.yourdomain.com` integrations):

1. Extract `src/app/api/*`, `src/models/*`, and `src/lib/*` (MongoDB, IP geolocation, PayPal billing, anomaly scoring, auth) into a standalone Node/Express/Fastify/Hono service (or a separate Vercel Service).
2. Point `api.yourdomain.com` DNS directly to the new backend service, preserving the exact routes:
   - `POST /v1/ingest/login` (`x-api-key: ag_live_...`)
   - `GET /v1/health`
3. Update the Next.js frontend to call `NEXT_PUBLIC_API_URL` for dashboard/auth requests with CORS + `credentials: "include"` and shared root-domain cookies (`Domain=.yourdomain.com; SameSite=None; Secure`) or Bearer JWTs.
4. Existing customer webhooks pointing at `https://api.yourdomain.com/v1/ingest/login` continue working with zero downtime or code changes.
