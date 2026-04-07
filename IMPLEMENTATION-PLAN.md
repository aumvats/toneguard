# ToneGuard — Implementation Plan

## Tech Stack
- **Framework:** Next.js 14, App Router, TypeScript
- **Styling:** Tailwind CSS v3 with custom theme tokens
- **Database/Auth:** Supabase (auth + reports table for Pro/Team)
- **APIs:** Perspective API (v1 core); MeaningCloud + DetectLanguage deferred to v2
- **PDF:** jsPDF + jsPDF-autotable (client-side generation)
- **CSV parsing:** PapaParse (client-side)
- **Virtualized list:** @tanstack/react-virtual (heatmap rows ≥ 200)
- **Deployment:** Vercel

---

## Project Setup
- **Package manager:** npm
- **Key dependencies:**
  - `@supabase/supabase-js` `@supabase/ssr`
  - `papaparse` `@types/papaparse`
  - `jspdf` `jspdf-autotable`
  - `@tanstack/react-virtual`
  - `next@14` `typescript` `tailwindcss` `postcss` `autoprefixer`
  - `@next/font` (Plus Jakarta Sans, Inter via Google Fonts)
- **`.env.local` variables:**
  ```
  NEXT_PUBLIC_SUPABASE_URL=
  NEXT_PUBLIC_SUPABASE_ANON_KEY=
  PERSPECTIVE_API_KEY=
  ```
  *(MeaningCloud and DetectLanguage keys added in v2)*

---

## Tailwind Theme Config (`tailwind.config.ts`)

```ts
extend: {
  colors: {
    primary: '#0D9488',
    bg: '#FAFAF9',
    surface: '#FFFFFF',
    border: '#E7E5E4',
    'text-primary': '#1C1917',
    'text-secondary': '#78716C',
    accent: '#0F766E',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  fontFamily: {
    heading: ['Plus Jakarta Sans', 'sans-serif'],
    body: ['Inter', 'sans-serif'],
  },
  borderRadius: { sm: '4px', md: '8px', lg: '12px', full: '9999px' },
  transitionDuration: { fast: '120ms', normal: '200ms', slow: '350ms' },
  transitionTimingFunction: { out: 'ease-out' },
}
```

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx                  # Root layout, fonts, Supabase provider
│   ├── page.tsx                    # Landing page (/)
│   ├── analyze/
│   │   └── page.tsx                # Analysis tool (/analyze)
│   ├── dashboard/
│   │   └── page.tsx                # My Reports (/dashboard) — auth required
│   ├── reports/
│   │   └── [id]/
│   │       └── page.tsx            # Report detail (/reports/:id) — auth required
│   ├── pricing/
│   │   └── page.tsx                # Pricing (/pricing)
│   ├── settings/
│   │   └── page.tsx                # Account settings (/settings) — auth required
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts            # Supabase OAuth callback
│   └── api/
│       └── analyze/
│           └── route.ts            # SSE endpoint — Perspective API proxy
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   └── Modal.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   └── features/
│       ├── InputPanel.tsx          # Textarea + CSV upload tabs
│       ├── CsvUpload.tsx           # Drag-drop zone + column mapping
│       ├── HeatmapGrid.tsx         # Virtualized table of scored rows
│       ├── HeatmapRow.tsx          # Single message row with 6 colored cells
│       ├── MessageDetail.tsx       # Expand panel: full text + bar chart
│       ├── SummaryBar.tsx          # Live stats: analyzed / flagged / health
│       ├── ProgressBar.tsx         # ETA progress for large batches
│       └── AuthModal.tsx           # Email+password signup/login modal
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   ├── server.ts               # Server Supabase client (cookies)
│   │   └── middleware.ts           # Session refresh middleware
│   ├── api/
│   │   └── perspective.ts          # Calls /api/analyze, returns typed results
│   ├── export/
│   │   ├── exportPdf.ts            # jsPDF report generation
│   │   └── exportCsv.ts            # Client-side CSV assembly
│   ├── tier.ts                     # Tier limits, enforcement helpers
│   └── utils.ts                    # Health score calc, color mapping, date helpers
├── types/
│   └── analysis.ts                 # AnalysisRow, ToxicityScores, AnalysisSession
└── middleware.ts                   # Auth guard for /dashboard, /reports, /settings
```

---

## Pages & Routes (build priority order)

1. **`/` — Landing Page**
   - Hero: H1 "See your community's toxicity in 10 seconds", subhead, inline live demo (same `InputPanel` + `HeatmapGrid`, 50-message anon limit)
   - Feature highlights section (3 cards: heatmap, CSV upload, PDF export)
   - Social proof placeholder (3 quotes, no fake names — use role labels: "Discord server admin")
   - Pricing teaser → link to `/pricing`
   - CTA: "Analyze Free — No signup required"

2. **`/analyze` — Analysis Tool**
   - `InputPanel`: tab bar (Paste / CSV Upload), textarea with auto line-count ("38 messages detected"), Analyze button
   - `HeatmapGrid`: renders progressively as SSE events arrive
   - `SummaryBar`: live-updating stats
   - `ProgressBar`: shown for batches > 50 messages
   - Toolbar: Sort dropdown, "Show flagged only" toggle, Export PDF button, Export CSV button
   - `MessageDetail`: slide-down panel on row click
   - `AuthModal`: triggered on export or limit exceeded

3. **`/pricing` — Pricing**
   - 3-column tier table (Free / Pro $19 / Team $49)
   - Feature checklist per tier
   - FAQ accordion (5–6 questions)
   - Upgrade CTA buttons

4. **`/dashboard` — My Reports** *(auth required)*
   - List of saved analyses: date, message count, health score badge, flagged count
   - Click → navigate to `/reports/:id`
   - Empty state: "No saved reports yet — run an analysis to get started"

5. **`/reports/[id]` — Report Detail** *(auth required)*
   - Full `HeatmapGrid` with saved data, re-export buttons, analysis metadata

6. **`/settings` — Account Settings** *(auth required)*
   - Profile section (email, display name)
   - Usage meter: "X of Y analyses used today", "X messages analyzed this month"
   - Plan badge + upgrade link

---

## Components Inventory

### `InputPanel.tsx`
- **Props:** `onAnalyze(messages: string[], source: 'paste'|'csv'): void`, `tierLimit: number`, `isAnalyzing: boolean`
- **State:** `activeTab: 'paste'|'csv'`, `rawText: string`, `messageCount: number`
- **Logic:** Splits `rawText` by newline, filters empty lines, counts messages, shows "X messages detected". Validates on submit: empty → red border + inline error. Exceeds tier limit → shows upgrade modal.

### `CsvUpload.tsx`
- **Props:** `onMessages(messages: string[], filename: string): void`, `tierLimit: number`
- **Logic:** Drag-drop or click-to-browse. PapaParse client-side. Auto-detects message column (max avg text length). Shows first 5 rows preview + column mapping dropdown. Validates: non-CSV → error. Row count > tierLimit → confirm/truncate modal. No text column detected → prompt manual selection.

### `HeatmapGrid.tsx`
- **Props:** `rows: AnalysisRow[]`, `totalExpected: number`, `isStreaming: boolean`
- **Logic:** `@tanstack/react-virtual` for rows. Columns: #, Message preview (40 chars), TOXICITY, SEVERE_TOXICITY, INSULT, PROFANITY, THREAT, IDENTITY_ATTACK, Severity badge. Each score cell colored by value (green/amber/red). Sortable columns (click header). "Flagged only" filter (rows with any score > 0.7). Click row → toggle `MessageDetail`.

### `HeatmapRow.tsx`
- **Props:** `row: AnalysisRow`, `isExpanded: boolean`, `onClick: () => void`
- **Logic:** Fade-in animation (200ms ease-out) on mount. If any score ≥ 0.7: single pulse CSS animation on arrival. Error state: grey "⚠ Could not analyze" + retry button.

### `MessageDetail.tsx`
- **Props:** `row: AnalysisRow`, `onClose: () => void`
- **Logic:** Slide-down panel. Full message text. Horizontal bar chart for all 6 scores (inline CSS width %, colored by value). Severity label ("LOW / MEDIUM / HIGH / SEVERE" based on max score).

### `SummaryBar.tsx`
- **Props:** `analyzed: number`, `total: number`, `flagged: number`, `healthScore: number | null`
- **Logic:** Health score = `Math.round((1 - flagged/analyzed) * 100)`. Shows "—" until first row complete. Live update as rows arrive.

### `ProgressBar.tsx`
- **Props:** `current: number`, `total: number`, `startedAt: Date`
- **Logic:** ETA = `((total - current) / 1) seconds`. Shows "Analyzing... 47/412 (11%) — ~6 min remaining."

### `AuthModal.tsx`
- **Props:** `isOpen: boolean`, `onClose: () => void`, `trigger: 'export'|'limit'`
- **Logic:** Email+password form. Calls Supabase `signUp` or `signInWithPassword`. Different heading copy per trigger.

### `Header.tsx`
- Logo + nav links (Analyze, Pricing, Dashboard if authed). Auth button: "Sign In" or user email + Sign Out.

---

## API Integration Plan

### `POST /api/analyze` (SSE endpoint)
- **Request body:** `{ messages: string[], language?: string }`
- **Auth check:** Read Supabase session server-side → determine tier → enforce `maxMessages` limit
- **Processing loop:**
  ```
  For each message (index i):
    1. POST to Perspective API (see below)
    2. On success: send SSE event: { index: i, scores: {...}, error: null }
    3. On error: send SSE event: { index: i, scores: null, error: "Could not analyze" }
    4. Track consecutive errors; after 3: send SSE event type "fatal", close stream
    5. await delay(1000)  // enforce 1 QPS
  Send SSE event type "complete" with summary
  Close stream
  ```
- **SSE format:**
  ```
  event: row
  data: {"index":0,"scores":{"TOXICITY":0.05,...},"error":null}
  
  event: complete
  data: {"analyzed":35,"flagged":2}
  
  event: fatal
  data: {"message":"Analysis temporarily unavailable. Please try again."}
  ```
- **Perspective API call:**
  - `POST https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${PERSPECTIVE_API_KEY}`
  - Body: `{ comment: { text: message }, requestedAttributes: { TOXICITY: {}, SEVERE_TOXICITY: {}, INSULT: {}, PROFANITY: {}, THREAT: {}, IDENTITY_ATTACK: {} }, languages: [language ?? "en"] }`
  - Extract: `attributeScores[attr].summaryScore.value` for each attribute
  - On HTTP error: check `res.ok`, log status+statusText, return error event (don't throw)

### Client-side SSE consumer (`lib/api/perspective.ts`)
- `analyzeMessages(messages, onRow, onFatal, onComplete)`
- Opens `EventSource` via `fetch` with `ReadableStream` (SSE via fetch API since EventSource doesn't support POST)
- Parse `data:` lines, dispatch to callbacks
- Expose `abort()` to cancel mid-stream

---

## Data Flow

```
User input (paste/CSV)
  → InputPanel validates + calls onAnalyze
  → POST /api/analyze (messages array)
  → Server streams SSE events row-by-row
  → HeatmapGrid receives rows via onRow callback
  → rows[] state grows, SummaryBar recalculates health score
  → MessageDetail reads from rows[] by index on click
  → Export: exportPdf/exportCsv reads rows[] directly from component state
  → Save (Pro/Team): POST /api/reports with { scores[], metadata } → Supabase reports table
```

**State management:** All in `analyze/page.tsx` via `useState`. No global state store needed.

**Persistence:**
- Anonymous: all in React state (lost on close)
- Free auth: last 3 analyses in localStorage (scores only, no message text) — wrapped in inner try/catch
- Pro/Team: `reports` table in Supabase (metadata + scores JSON; raw text only if user explicitly saves)

---

## Supabase Schema

```sql
-- Supabase auth.users handles authentication

CREATE TABLE usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  analyses_count int NOT NULL DEFAULT 0,
  messages_count int NOT NULL DEFAULT 0,
  UNIQUE(user_id, date)
);

CREATE TABLE reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  message_count int NOT NULL,
  flagged_count int NOT NULL,
  health_score int NOT NULL,
  scores_json jsonb NOT NULL,      -- array of AnalysisRow (scores only)
  raw_text_json jsonb,             -- null unless user explicitly saves messages
  source text NOT NULL DEFAULT 'paste'  -- 'paste' | 'csv'
);

-- RLS: users can only read/write their own rows
ALTER TABLE usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own usage" ON usage USING (auth.uid() = user_id);
CREATE POLICY "own reports" ON reports USING (auth.uid() = user_id);
```

---

## Types (`types/analysis.ts`)

```ts
export type ToxicityScores = {
  TOXICITY: number;
  SEVERE_TOXICITY: number;
  INSULT: number;
  PROFANITY: number;
  THREAT: number;
  IDENTITY_ATTACK: number;
};

export type AnalysisRow = {
  index: number;
  message: string;          // original text
  scores: ToxicityScores | null;
  error: string | null;
  severity: 'low' | 'medium' | 'high' | 'severe' | 'error';
};

export type AnalysisSession = {
  rows: AnalysisRow[];
  totalExpected: number;
  isStreaming: boolean;
  fatalError: string | null;
};

export type UserTier = 'free' | 'pro' | 'team';

export const TIER_LIMITS: Record<UserTier, { messagesPerAnalysis: number; analysesPerDay: number }> = {
  free:  { messagesPerAnalysis: 50,   analysesPerDay: 3 },
  pro:   { messagesPerAnalysis: 500,  analysesPerDay: Infinity },
  team:  { messagesPerAnalysis: 2000, analysesPerDay: Infinity },
};
```

**Severity mapping:** max score across all 6 attributes → `< 0.3` = low, `0.3–0.7` = medium, `0.7–0.9` = high, `> 0.9` = severe.

**Color mapping:** score < 0.3 → `bg-success/20 text-success`, 0.3–0.7 → `bg-warning/20 text-warning`, > 0.7 → `bg-error/20 text-error`.

---

## Export

### `exportPdf.ts`
- Uses `jsPDF` + `jspdf-autotable`
- Page 1: Cover — ToneGuard logo (SVG inline), date (UTC display), analysis metadata
- Page 2+: Table of flagged messages (message text truncated to 120 chars, 6 score columns, severity badge)
- Footer: "Generated by ToneGuard — toneguard.com"
- Target: < 3s for 500-message report

### `exportCsv.ts`
- Client-side string assembly: header row + one row per `AnalysisRow`
- Columns: `#,Message,TOXICITY,SEVERE_TOXICITY,INSULT,PROFANITY,THREAT,IDENTITY_ATTACK,Severity`
- `Blob` + `URL.createObjectURL` download trigger
- Target: < 1s

---

## Build Order (step-by-step)

1. **Init project:** `npx create-next-app@latest toneguard --typescript --tailwind --app --src-dir --no-eslint`
2. **Install deps:** `npm install @supabase/supabase-js @supabase/ssr papaparse @types/papaparse jspdf jspdf-autotable @tanstack/react-virtual`
3. **Configure Tailwind** — extend theme with all tokens from Section 5. Add `Plus Jakarta Sans` + `Inter` via `next/font/google` in `layout.tsx`.
4. **Create `.env.local`** with all 3 env vars (placeholders).
5. **Supabase setup** — create project, run schema SQL, enable email auth, configure RLS.
6. **`src/lib/supabase/`** — client.ts, server.ts, middleware.ts. Wire up `middleware.ts` at root.
7. **Types** — `src/types/analysis.ts` with all types + tier limits + color/severity helpers.
8. **`src/lib/utils.ts`** — `calcHealthScore`, `scoreToSeverity`, `scoreToColor`, `formatDateUTC`.
9. **`src/lib/tier.ts`** — `getTierLimits`, `checkUsage`, `incrementUsage` (Supabase calls).
10. **Layout shell** — `Header.tsx` (logo + nav + auth state), `Footer.tsx`. Wire into `layout.tsx`.
11. **`/api/analyze/route.ts`** — SSE streaming endpoint. Perspective API proxy. Sequential 1 QPS. SSE events: `row`, `complete`, `fatal`.
12. **`src/lib/api/perspective.ts`** — client-side SSE consumer using fetch + ReadableStream.
13. **`HeatmapRow.tsx`** — single row with 6 score cells, fade-in, pulse on red, error state.
14. **`HeatmapGrid.tsx`** — virtualized table, sort, flagged-only filter. Wraps `HeatmapRow`.
15. **`MessageDetail.tsx`** — expand panel, bar chart, severity label.
16. **`SummaryBar.tsx`** — live stats display.
17. **`ProgressBar.tsx`** — ETA calculation and display.
18. **`InputPanel.tsx`** — paste tab with textarea and line counter.
19. **`CsvUpload.tsx`** — drag-drop, PapaParse, column mapping, validations.
20. **`AuthModal.tsx`** — Supabase signup/login form.
21. **`/analyze/page.tsx`** — assembles all feature components. Manages `AnalysisSession` state. Calls API. Handles SSE events. Triggers auth modal on export/limit.
22. **`/` (landing page)** — hero with embedded InputPanel + HeatmapGrid (50-msg anon limit). Feature cards. Pricing teaser. CTA.
23. **`/pricing/page.tsx`** — tier comparison table, FAQ.
24. **`src/lib/export/exportCsv.ts`** and **`exportPdf.ts`**.
25. **Wire exports** into analyze page toolbar buttons.
26. **`/dashboard/page.tsx`** — saved reports list from Supabase.
27. **`/reports/[id]/page.tsx`** — report detail with saved HeatmapGrid.
28. **`/settings/page.tsx`** — usage meter from Supabase `usage` table, plan display.
29. **localStorage caching** for Free tier (last 3 analyses, scores only, inner try/catch).
30. **Mobile responsiveness pass** — stack columns on small screens, ensure heatmap scrolls horizontally.
31. **`npm run build`** — fix any TypeScript errors. Verify no API keys leak to client bundle.

---

## Known Risks

- **Perspective API key approval:** Free access requires email signup + project creation in Google Cloud Console. The key is not instant — may require 1–2 days for API enablement. Plan: builder should use a stub/mock SSE endpoint during development so UI is testable without the key.
- **SSE via fetch (not EventSource):** `EventSource` only supports GET. Since `/api/analyze` is POST, use `fetch` + `ReadableStream` to parse SSE. This is supported in all modern browsers but requires careful stream chunking logic.
- **Vercel function timeout:** Default 10s. Analyzing 50 messages = 50s. Use `export const maxDuration = 300` (Vercel Pro/Hobby allows up to 300s). **Risk:** Free Vercel plan limits to 10s. Use `export const maxDuration = 60` as safe default, document the limitation.
- **PDF generation with jsPDF:** Large reports (2,000 rows) may be slow client-side. Mitigate: only include flagged rows in PDF (not all rows), add a "Flagged only" option.
- **PapaParse column auto-detection:** Heuristic (longest avg text length) may fail on some CSVs. The manual override dropdown is the fallback — always show it.

---

## Plugin Usage Notes

- **Builder:** Use `/feature-dev` for `/api/analyze` (SSE streaming endpoint) and `HeatmapGrid.tsx` (virtualization + real-time updates) — these are the two most complex pieces.
- **Builder:** Use `/frontend-design` skill with **light-first, institutional, data-dense** aesthetic direction for `HeatmapGrid`, `MessageDetail`, and `/pricing` page.
- **QA:** Run `silent-failure-hunter` on `src/app/api/analyze/route.ts`, `src/lib/api/perspective.ts`, `src/lib/export/exportPdf.ts`.
- **QA:** Run `code-reviewer` on `src/app/analyze/page.tsx`, `src/lib/tier.ts`, `src/lib/supabase/`.
- **Designer:** Aesthetic direction is **light-first, warm-stone, institutional**. Primary teal `#0D9488`, warm stone backgrounds, no dark panels. Data tables should feel like professional SaaS tools (Notion, Linear), not developer tools.
