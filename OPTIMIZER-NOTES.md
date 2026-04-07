# Optimizer Notes — ToneGuard

## Code Cleanup (Pre-Optimization)
- Code simplifier: removed duplicate `PerspectiveScores` type from API route (uses shared `ToxicityScores`), eliminated unused `tier` variable in analyze page, reordered derived computations for clarity
- Bug fix: `HeatmapRow` referenced `isFlagged` (the function — always truthy) instead of the local `flagged` variable for the pulse animation class
- Security fix: open redirect vulnerability in `/auth/callback` — `next` query param now validated to prevent `//evil.com` redirect
- Crash fix: `HeatmapGrid` used non-null assertion (`!`) on `rows.find()` for expanded row — could crash if the row was filtered out; now guarded
- Code reviewer flagged additional items left as-is (mock data in dev mode — intentional per builder; abort cleanup on unmount — React 19 tolerant; sparse array fragility — latent, not active)

## Performance
- Images optimized: 0 (no raster images — all inline SVGs)
- Dynamic imports added: 1 (`jspdf` + `jspdf-autotable` now lazy-loaded in `exportPdf` — ~400KB deferred until user clicks Export)
- Server Components converted: 0 (pricing page already server component; client pages require interactivity)
- Font optimization: ✅ (`next/font/google` for Plus Jakarta Sans and Inter)

## SEO
- Root metadata: ✅ (title template, description, keywords, OG, Twitter card)
- Per-page titles: ✅ (route layouts for /analyze, /dashboard, /settings, /reports; direct export for /pricing)
- OG tags: ✅
- Sitemap: ✅ (`/sitemap.xml` — 3 public routes)
- Robots: ✅ (`/robots.txt` — blocks /api, /dashboard, /reports, /settings)

## Accessibility
- Semantic HTML: ✅ (`<main>` in layout, `<header>/<nav>`, `<footer>/<nav>`, `<section>` throughout)
- ARIA labels: ✅ (Modal: `role="dialog"`, `aria-modal="true"`, `aria-label`; close buttons labeled; hamburger menu labeled)
- Keyboard nav: ✅ (Escape closes modals, `focus-visible` rings on all interactive elements)
- Color contrast: ⚠️ (design colors from spec — primary #0D9488 on white is 4.56:1, passes AA; text-secondary #78716C on #FAFAF9 is 4.17:1, borderline — not changed per "don't change the design" rule)

## Error Handling
- Global error boundary: ✅ (`src/app/error.tsx` — friendly message + "Try again" button)
- 404 page: ✅ (`src/app/not-found.tsx` — branded page with navigation links)
- Loading UI: ✅ (`src/app/loading.tsx` — shimmer skeleton matching existing loading patterns)
- API fallbacks: ✅ (per-row errors + 3-strike fatal — pre-existing from builder/QA)

## Deployment Ready
- .env.example complete: ✅ (3 variables with descriptions)
- README exists: ✅ (setup instructions, env var guide, spec link)
- Build passes: ✅

## Build Output
- Total pages: 12 (9 static + 3 dynamic)
- Build time: ~22s (Turbopack)
- Any warnings: "middleware" file convention deprecated (pre-existing, functional — Next.js 16 proxy migration is a future task)
