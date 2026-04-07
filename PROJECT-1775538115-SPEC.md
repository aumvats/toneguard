# ToneGuard — Product Specification

> Instant toxicity heatmaps for community managers. Paste messages, get an actionable moderation report in 10 seconds.

---

## Section 1 — Product Overview

ToneGuard turns a wall of community messages into an instant, visual toxicity report. Community managers, HR teams, and content moderators paste a batch of text — forum comments, Discord messages, email threads, support tickets — and in under 10 seconds see a color-coded heatmap showing which messages are toxic, insulting, or threatening, with sentiment analysis and language detection layered in. The alternative is either reading every message manually (impossible at scale), running basic keyword filters (miss context — "that play was killer" gets flagged as violent), or paying $10,000+/month for enterprise moderation platforms (ActiveFence, Hive Moderation) built for Fortune 500 companies. ToneGuard serves the long tail: Discord server admins with 5K members, indie SaaS founders moderating their community forum, and HR managers who need to document a reported Slack thread for an investigation.

---

## Section 2 — Target Personas

### Persona 1: Community Manager at a Mid-Size Discord Server

- **Role:** Volunteer or part-time moderator for a 2K–20K member Discord server (gaming, tech, or creator community)
- **Core pain:** "I wake up to 500 messages I missed overnight. I need to know in 30 seconds if anything blew up — not read every single one."
- **Price sensitivity:** $0–$19/mo personal budget. Will pay if it saves 30+ minutes of daily message scanning. Currently uses free keyword-filter bots (MEE6, Dyno) that miss contextual toxicity.
- **First "aha" moment:** Pastes 40 messages from last night's busy channel → heatmap populates row-by-row in real time → 3 red-flagged messages appear in a sea of green. Clicks the first red flag and sees: "SEVERE TOXICITY: 0.92, THREAT: 0.78" with the exact quote highlighted.

### Persona 2: HR Investigation Analyst

- **Role:** HR generalist or people ops at a 50–500 person company handling workplace conduct investigations
- **Core pain:** "An employee reported a hostile Slack channel. I need to document exactly which messages are problematic and produce a report for legal. I'm not spending 4 hours reading a month of messages."
- **Price sensitivity:** $49–$99/mo, expensed to the HR department. Cheaper than external workplace investigators ($300/hr). Currently copies messages into a Word doc and manually highlights — no scoring, no consistency.
- **First "aha" moment:** Uploads a CSV export of 400 Slack messages → ToneGuard produces a PDF report with 12 flagged messages, each scored across 6 toxicity dimensions, with severity rankings. Ready to attach to the investigation file in under 10 minutes.

### Persona 3: Indie SaaS Founder Moderating Their Community

- **Role:** Solo founder running a Discourse, Circle, or custom community forum alongside their product
- **Core pain:** "I can't spend an hour a day reading every forum post. I need an early warning system for toxicity before it drives away my best users."
- **Price sensitivity:** $19/mo, needs clear ROI. Currently spends 30 min/day manually scanning threads. Would pay immediately if it cuts that to 5 minutes.
- **First "aha" moment:** Pastes a week of forum posts → sees that one thread is flagged with 4 toxic comments and 85% negative sentiment, while the rest of the forum is healthy. Addresses the one bad thread in 2 minutes instead of scanning everything for 30.

---

## Section 3 — API Integrations

### Perspective API (Google Jigsaw) — v1 Core

- **Base URL:** `https://commentanalyzer.googleapis.com/v1alpha1`
- **Auth:** API Key (obtained via Google Cloud Console, email signup, no credit card required)
- **Rate Limits:** Free tier, 1 query per second (QPS) default. No monthly cap. Increase available on request at no cost.
- **Data Provided:** Toxicity probability scores (0.0–1.0) across 6 attributes: TOXICITY, SEVERE_TOXICITY, INSULT, PROFANITY, THREAT, IDENTITY_ATTACK.
- **Product Usage:** Core analysis engine. Each message in the user's batch is sent individually to Perspective API and scored across all 6 attributes. Scores drive the heatmap coloring: green (< 0.3), amber (0.3–0.7), red (> 0.7). Results stream to the UI progressively as each response arrives — the heatmap builds row-by-row in real time, turning the 1 QPS constraint into a satisfying "watching results come in" experience. For a 50-message free-tier batch, full analysis completes in ~50 seconds with live feedback from second 1.
- **Failure mode:** If Perspective API returns an error for a specific message, that row shows a grey "Could not analyze" badge with a retry button. If the API is fully down (3+ consecutive failures), halt analysis, show "Toxicity analysis is temporarily unavailable. This usually resolves within minutes — try again shortly." No silent fallback — toxicity scoring is the core value and must never return fake data.

### MeaningCloud Sentiment Analysis — v2

- **Base URL:** `https://api.meaningcloud.com/sentiment-2.1`
- **Auth:** API Key (email signup, no credit card required)
- **Rate Limits:** 40,000 units/month free (1 unit = 1 text analysis)
- **Data Provided:** Overall sentiment polarity (positive/negative/neutral), confidence score, subjectivity level (objective/subjective), irony detection.
- **Product Usage:** Adds a sentiment layer alongside toxicity. A message can be non-toxic but deeply negative ("This community has completely lost its way. I'm done.") — MeaningCloud catches sentiment that Perspective misses. Results appear as a sentiment column in the analysis table and drive the "Thread Health" summary metric. Allocation per tier: Free = 500 units/month, Pro = 5,000 units/month, Team = 15,000 units/month.
- **Failure mode:** If MeaningCloud is down or the user's monthly allocation is exhausted, toxicity analysis proceeds normally. The sentiment column shows "—" with tooltip "Sentiment analysis unavailable." The core heatmap remains fully functional.

### Detect Language API — v2

- **Base URL:** `https://ws.detectlanguage.com/0.2/detect`
- **Auth:** API Key (email signup, no credit card required)
- **Rate Limits:** 10,000 requests/month free
- **Data Provided:** ISO language code, confidence score, isReliable boolean.
- **Product Usage:** Identifies the language of each batch so Perspective API receives the correct language parameter for better accuracy. Enables filtering by language in multilingual communities. To conserve quota: detect language of only the first message per batch (not every message), then assume the rest match. User can override manually. At 1 request per batch, even 500 analyses/month = 500 requests — well within 10,000 limit.
- **Failure mode:** If Detect Language is down or quota exhausted, default to English for Perspective API calls. Show notice: "Language detection unavailable — defaulting to English." User can manually select language from a dropdown.

### API Cost Per User Calculation

| Tier | Perspective API | MeaningCloud (v2) | Detect Language (v2) | Fits Free Tier? |
|------|----------------|-------------------|---------------------|-----------------|
| Free (50 msg × 3/day × 30 days) | 4,500 req/mo | 500 units/mo | 90 req/mo | Yes |
| Pro (500 msg × 10/day × 30 days) | 150,000 req/mo | 5,000 units/mo | 300 req/mo | Yes (Perspective unlimited) |
| Team (2,000 msg × 5/day × 30 days) | 300,000 req/mo | 15,000 units/mo | 150 req/mo | Yes |

At ~8 paying users, MeaningCloud approaches its 40,000/month free tier. By that point ($150–$400/month revenue), the $99/month MeaningCloud paid tier (200K units) is easily covered.

---

## Section 4 — Core User Flows

### Onboarding Flow (3 steps to value)

1. **User lands on `/`** → sees headline "See your community's toxicity in 10 seconds" with a large text area pre-filled with placeholder prompt text ("Paste up to 50 messages, one per line...") and a teal "Analyze Free" button. No signup required.
2. **User pastes messages and clicks Analyze** → system begins sending messages to Perspective API. The heatmap grid appears immediately and populates row-by-row (~1 row/second). Each row slides in with a subtle fade.
3. **First red-flagged message appears** (~5–15 seconds in) → the row pulses once to draw attention. User sees the color-coded severity instantly. At this point: "holy shit, it found that." Summary bar updates live: "X messages analyzed, Y flagged."

Signup prompt appears only when the user tries to: export the report, save the analysis, or analyze more than 50 messages.

### Flow 1: Quick Paste Analysis

1. User navigates to `/analyze`
2. Pastes text into input area (one message per line) — system auto-counts: "38 messages detected"
3. Clicks "Analyze"
4. System validates: message count within tier limit, no empty input
5. Server-side: messages sent to Perspective API sequentially (1/sec), results streamed back via server-sent events
6. UI: heatmap rows appear progressively. Each row shows: message preview (truncated), 6 colored cells (one per toxicity attribute), overall severity badge
7. Summary bar updates in real time: messages analyzed, flagged count, health score
8. Analysis completes → summary bar finalizes. User can sort by any column, filter to "flagged only"
9. Click any row → expand panel shows full message text, exact scores per attribute, severity classification

### Flow 2: CSV Upload Analysis

1. User clicks "Upload CSV" tab on `/analyze`
2. Selects a CSV file (exported from Slack, Discord, or any platform)
3. System parses CSV client-side, auto-detects the message column (longest average text length), shows preview: "Found 412 messages in column 'message'. Columns detected: timestamp, username, message"
4. User confirms or adjusts column mapping via dropdown
5. Clicks "Analyze" → same progressive heatmap flow as paste analysis
6. For batches > 50 messages: progress bar shows "Analyzing... 47/412 (11%) — ~6 min remaining"
7. User can navigate away — analysis continues server-side, results saved when complete

---

## Section 5 — Design System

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

**Design rationale:** Light mode is the default because the primary users — HR teams, professional moderators — work in corporate environments where dark-mode tools feel out of place. Teal primary (#0D9488) communicates trust and calm professionalism without coldness — appropriate for a tool that handles sensitive content. Warm stone tones (#FAFAF9 background, #E7E5E4 borders) create an institutional feel suitable for investigation documentation. Red (#EF4444) and amber (#F59E0B) for toxicity severity leverage universal danger/caution intuition. Plus Jakarta Sans headings add geometric warmth; Inter body text ensures readability in data-dense views.

---

## Section 6 — Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing Page | No | Product hero, live anonymous demo (50-message limit), feature highlights, social proof, pricing link |
| `/analyze` | Analysis Tool | No (50 msg) / Yes (full) | Text paste or CSV upload, real-time heatmap, message detail panels, export buttons |
| `/dashboard` | My Reports | Yes | List of saved analyses: date, message count, health score, flagged count. Click to re-open. |
| `/reports/:id` | Report Detail | Yes | Full analysis view for a saved report with re-export and sharing options |
| `/pricing` | Pricing | No | Tier comparison table, FAQ, upgrade CTA |
| `/settings` | Account Settings | Yes | Profile, API usage meter (messages analyzed this month vs. limit), plan management |

---

## Section 7 — Pricing

### Free Tier — $0/month
- 50 messages per analysis
- 3 analyses per day
- Basic toxicity heatmap (all 6 Perspective attributes)
- No export
- No saved history (results in browser memory only)
- **Who it's for:** Casual moderators checking a specific thread once a day
- **Upgrade trigger:** User pastes 200+ messages and hits the 50-message cap, or clicks "Export PDF" and sees the upgrade prompt

### Pro Tier — $19/month
- 500 messages per analysis
- Unlimited analyses per day
- PDF and CSV export
- Saved report history (90 days)
- Sentiment analysis layer (v2)
- Language detection (v2)
- Custom toxicity thresholds (adjust what counts as "red" vs "amber")
- **Who it's for:** Active community managers, indie founders, regular moderators

### Team Tier — $49/month
- 2,000 messages per analysis
- Everything in Pro
- Up to 5 team member seats
- Shared report library across the team
- Compliance-ready PDF reports (timestamped, methodology section, investigation reference field)
- Priority analysis queue
- **Who it's for:** HR teams, larger moderation teams, organizations with documentation/compliance requirements

---

## Section 8 — Key User Flows (Detailed)

### Flow 1: First-Time Anonymous Analysis

1. User arrives at `/` from a search for "check messages for toxicity"
2. Sees hero headline, scrolls to the text area
3. Pastes 35 Discord messages (one per line)
4. Clicks "Analyze Free"
5. **System:** Validates — 35 messages, under 50-limit. Sends to `/api/analyze` endpoint.
6. **System:** Server begins sending messages to Perspective API (1/second). Results stream back to client via server-sent events.
7. **UI:** Heatmap grid appears with 35 empty rows. First row fills in — green (toxicity 0.05). Row fades in smoothly (200ms ease-out).
8. **UI:** Rows continue filling. At row 11: red (toxicity 0.91, insult 0.87). Row gets a single pulse animation.
9. **User:** Clicks the red row → expand panel slides down showing full message text, bar chart of all 6 scores, severity label "HIGH — Action recommended."
10. **UI:** At ~35 seconds, all rows filled. Summary bar: "35 messages • 2 flagged • Health Score: 91/100"
11. **User:** Clicks "Export Report" → modal: "Create a free account to export reports." Email + password signup form.
12. **Error state — empty input:** User clicks Analyze with no text → input border turns red, inline message: "Paste at least one message to analyze."
13. **Error state — API failure:** If Perspective returns error on a message, row shows grey "⚠ Could not analyze" with retry icon. Other rows continue processing normally.
14. **Error state — API fully down:** After 3 consecutive failures, analysis pauses. Banner: "Analysis temporarily unavailable. Please try again in a few minutes."

### Flow 2: CSV Upload with Column Mapping

1. Logged-in Pro user goes to `/analyze`, clicks "Upload CSV" tab
2. Drags a .csv file onto the upload zone (or clicks to browse)
3. **System:** Parses CSV client-side using Papa Parse. Detects columns: `timestamp`, `user`, `message`.
4. **UI:** Preview shows first 5 rows in a table. Dropdown above each column: "Which column contains the messages?" Auto-selects `message` (longest text).
5. User confirms mapping, clicks "Analyze"
6. **System:** Extracts 380 messages from the `message` column. Sends to `/api/analyze`.
7. **UI:** Progress bar: "Analyzing... 0/380". Heatmap populates progressively. ETA shown: "~6 min remaining."
8. At ~3 minutes: user sees enough data to spot patterns. 14 messages flagged so far.
9. At ~6 minutes: complete. Summary: "380 messages • 22 flagged • Health Score: 68/100"
10. User sorts by "Toxicity" column (descending) to see worst messages first.
11. **Error state — unsupported format:** User uploads a .xlsx → "Unsupported file format. Please upload a CSV or TSV file."
12. **Error state — too many messages:** CSV has 800 messages, Pro limit is 500 → "This file contains 800 messages. Your Pro plan supports 500 per analysis. Analyze the first 500, or upgrade to Team (2,000)?" with two buttons.
13. **Error state — no text column detected:** CSV has only numeric columns → "Could not detect a text column. Please select which column contains messages."

### Flow 3: HR Investigation Report Generation

1. HR analyst logs in, navigates to `/analyze`
2. Pastes 150 Slack messages from a reported channel
3. Clicks "Analyze" → progressive heatmap builds over ~2.5 minutes
4. 8 messages flagged red, 5 flagged amber. Health Score: 74/100.
5. User clicks "Generate Report" button (appears after analysis completes)
6. Report preview panel opens: executive summary auto-generated ("150 messages analyzed. 8 messages flagged as high-toxicity, including 2 threats and 3 insults. Dominant pattern: escalating hostility between messages 42–67.")
7. User toggles "Compliance mode" → adds methodology section explaining scoring approach, timestamp of analysis, data source description field
8. User types in "Investigation ref: HR-2026-0421" in the reference field
9. Clicks "Export PDF"
10. **System:** Generates PDF client-side: cover page (ToneGuard logo, investigation ref, date, analyst name), methodology page, full heatmap table with flagged rows highlighted in red, appendix with all raw scores
11. PDF downloads in < 3 seconds
12. **Error state — analysis incomplete:** "Generate Report" button is disabled with tooltip "Complete the analysis first" while processing is underway. Partial export not offered to prevent incomplete investigation documents.

---

## Section 9 — Technical Constraints

### Performance Targets
- Landing page load (LCP): < 1.5 seconds
- Time to first analyzed row: < 2 seconds after clicking "Analyze" (1s API call + render)
- Per-row render after API response: < 100ms
- Heatmap interactive (sort, filter) with 2,000 rows: < 200ms response
- PDF generation for 500-message report: < 3 seconds
- CSV export: < 1 second (client-side generation)

### Data Handling
- **Client-side:** Text input parsing, CSV parsing (Papa Parse in-browser), heatmap rendering (virtualized list for large batches), PDF generation (jsPDF or html-to-pdf), all UI state management.
- **Server-side (Next.js API routes):** All external API calls routed through `/api/analyze`. API keys stored as environment variables, never exposed to the client. Server acts as a stateless proxy — receives messages, calls Perspective API sequentially, streams results back via server-sent events (SSE).
- **No user message content stored server-side for anonymous or Free users.** Messages are processed and discarded. For Pro/Team: report metadata and analysis results (scores only, not original message text) stored in Supabase. Original text is stored only if the user explicitly saves the report.

### Rate Limit Strategy
- **Perspective API (1 QPS):** Sequential processing with 1-second interval enforced server-side. Progressive rendering turns this into a feature — users watch results arrive in real time. For large batches, show progress bar with ETA. If user closes the tab, analysis terminates (no background processing in v1).
- **MeaningCloud (40,000 units/month — v2):** Track usage per user in Supabase `usage` table. Warn at 80% allocation ("You've used 4,000 of your 5,000 sentiment analysis credits this month"). At 100%, disable sentiment column with notice. Re-enable on the 1st of each month.
- **Detect Language (10,000 req/month — v2):** 1 request per batch (first message only). Even heavy users (500 batches/month) use only 500 requests. No risk of exhaustion.

### Persistence
- **Anonymous users:** All data in component state (React). Lost on page close.
- **Free authenticated users:** Analysis results cached in localStorage (last 3 analyses). Cleared on logout.
- **Pro/Team:** Report metadata + analysis JSON stored in Supabase `reports` table. Pro: 90-day retention. Team: unlimited retention.

---

## Section 10 — v1 vs v2 Scope

### v1 Features (Ship Now)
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

### v2 Features (After First Users Validate Core)
- MeaningCloud sentiment analysis layer (positive/negative/neutral per message)
- Detect Language integration (auto-detect language per batch)
- Saved report history with search and filtering in `/dashboard`
- Team accounts with shared report library
- Compliance-mode PDF (methodology section, investigation reference field, timestamps)
- Custom toxicity thresholds (user-configurable: "flag as red above 0.6 instead of 0.7")
- Trend analysis: upload multiple batches over time, chart toxicity trends
- Report sharing: shareable read-only link for a report
- Multilingual mode: per-message language detection for mixed-language communities

### Scope Boundary
**v1 ships when:** A user can paste text or upload a CSV, see a progressive toxicity heatmap powered by Perspective API, click to inspect flagged messages, and export a PDF — all working end-to-end with real API data, authentication, and tier limits enforced.

**v2 begins when:** At least 20 users have completed 3+ analyses each, confirming the core paste-analyze-act loop delivers real value.
