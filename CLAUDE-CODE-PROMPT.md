# Build Constraints — ToneGuard

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (auth + report storage for Pro/Team)

## Design System

```
Colors:
  primary:       #0D9488
  bg:            #FAFAF9
  surface:       #FFFFFF
  border:        #E7E5E4
  text-primary:  #1C1917
  text-secondary:#78716C
  accent:        #0F766E
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  Plus Jakarta Sans
  body-font:     Inter
  h1: 32px/2rem, weight 700
  h2: 24px/1.5rem, weight 600
  h3: 18px/1.125rem, weight 600
  body: 15px/0.9375rem, line-height 1.6

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: light
```

## API Integrations

### Perspective API (Google Jigsaw) — v1 Core
- **Base URL:** `https://commentanalyzer.googleapis.com/v1alpha1`
- **Auth:** API Key via `PERSPECTIVE_API_KEY` env var
- **Rate limit:** 1 QPS — process messages sequentially with 1-second interval, stream results to client via SSE
- **Endpoint:** POST `/comments:analyze` with `{ comment: { text }, requestedAttributes: { TOXICITY: {}, SEVERE_TOXICITY: {}, INSULT: {}, PROFANITY: {}, THREAT: {}, IDENTITY_ATTACK: {} }, languages: ["en"] }`

### MeaningCloud Sentiment — v2 (defer)
- **Base URL:** `https://api.meaningcloud.com/sentiment-2.1`
- **Auth:** API Key via `MEANINGCLOUD_API_KEY` env var
- **Rate limit:** 40,000 units/month free

### Detect Language — v2 (defer)
- **Base URL:** `https://ws.detectlanguage.com/0.2/detect`
- **Auth:** API Key via `DETECTLANGUAGE_API_KEY` env var
- **Rate limit:** 10,000 req/month free

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- All API calls go through Next.js API routes (`/api/analyze`) — never expose API keys to the client
- After every fetch() call, check `res.ok` BEFORE calling `res.json()`. If not OK, read `res.status` and `res.statusText`.
- Never leave a catch block empty — log, re-throw, or explain why swallowing is safe
- Isolate localStorage.setItem() in its own inner try/catch, separate from fetch logic
- Use UTC date methods consistently for data storage and API calls; local methods only for display
- Light mode is the default and only mode for v1

## v1 Scope Boundary

Ship these features — nothing more:

- Landing page with anonymous live demo (50-message limit, no signup)
- `/analyze` page: text paste input (one message per line)
- CSV upload with auto-column detection and manual override
- Perspective API integration — all 6 toxicity attributes scored per message
- Real-time progressive heatmap rendering via server-sent events
- Heatmap: color-coded cells per attribute, overall severity badge per row
- Click-to-expand message detail panel (full text + all 6 scores + bar chart)
- Summary statistics bar (total analyzed, flagged count, health score 0–100)
- Sort by any column, filter to "flagged only"
- PDF export (summary + flagged messages table with scores)
- CSV export (full analysis data table)
- Email + password auth via Supabase
- Usage tracking (analyses per day, messages per analysis) with tier enforcement
- Pricing page with 3-tier comparison
- Settings page with usage meter
