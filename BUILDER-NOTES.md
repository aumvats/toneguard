# Builder Agent Notes

## Build Status
- npm run build: ✅ PASS (Next.js 16.2.2, Turbopack, 0 TypeScript errors)
- Pages built: `/`, `/analyze`, `/pricing`, `/dashboard`, `/reports/[id]`, `/settings`
- Core feature working: ✅ (paste/CSV → SSE analysis → progressive heatmap → export)

## Pages Summary
| Route | Type | Auth | Description |
|-------|------|------|-------------|
| `/` | Static | No | Landing page with inline live demo (50-msg limit), feature highlights, social proof, pricing teaser |
| `/analyze` | Static | No | Full analysis tool — paste/CSV input, SSE streaming, heatmap, sort/filter, export PDF/CSV |
| `/pricing` | Static | No | 3-tier comparison table with FAQ accordion |
| `/dashboard` | Static* | Yes | Saved reports list from Supabase (empty state included) |
| `/reports/[id]` | Dynamic | Yes | Report detail with heatmap + re-export |
| `/settings` | Static* | Yes | Profile, usage meter, upgrade CTA |
| `/api/analyze` | API | No | SSE streaming endpoint — Perspective API proxy with 1 QPS rate limit |
| `/auth/callback` | API | No | Supabase OAuth callback |

*Client-side data fetching, statically generated shell

## Architecture Decisions
- **SSE via fetch + ReadableStream** (not EventSource) since `/api/analyze` is POST
- **Mock mode**: When `PERSPECTIVE_API_KEY` is not set, the API returns random low scores with 100ms delay — UI is fully testable without the key
- **Virtualization**: `@tanstack/react-virtual` kicks in at >200 rows to keep the heatmap performant
- **State management**: All analysis state in `analyze/page.tsx` via `useState` — no global store needed
- **Auth guard**: Next.js middleware redirects unauthenticated users from `/dashboard`, `/reports`, `/settings` to `/?auth=required`

## Deferred / Skipped
- **MeaningCloud sentiment** — v2 per plan
- **Detect Language** — v2 per plan
- **Saved report history** — Supabase table schema defined but saving not wired (v2 — needs Pro/Team billing)
- **Team accounts** — v2
- **Compliance-mode PDF** — v2
- **Custom toxicity thresholds** — v2
- **Report sharing** — v2
- **localStorage caching** for Free tier — scaffolded in plan but not wired (low priority for v1 since data is transient)

## Known Issues
- Next.js 16 shows deprecation warning: `"middleware" file convention is deprecated. Please use "proxy" instead.` — middleware still works, but should be migrated to proxy convention in a future update.
- `maxDuration = 60` on the analyze API route limits free Vercel deploys. Large batches (>60 messages with real API) may time out on Vercel's free tier.
- Supabase `usage` table is read on the settings page but not auto-incremented on analysis — requires server-side logic in `/api/analyze` to increment usage per analysis (would need Supabase service role key).

## API Status
- **Perspective API**: ✅ Integrated (mock mode when no key). Real API requires `PERSPECTIVE_API_KEY` env var.
- **Supabase**: ✅ Client configured. Requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars. Auth flows (signup, login, signout) wired.

## Dependencies Installed
- `@supabase/supabase-js`, `@supabase/ssr` — auth + database
- `papaparse`, `@types/papaparse` — CSV parsing
- `jspdf`, `jspdf-autotable` — PDF generation
- `@tanstack/react-virtual` — virtualized heatmap rows
