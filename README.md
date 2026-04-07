# ToneGuard

Instant toxicity heatmaps for community managers. Paste messages, get an actionable moderation report in 10 seconds.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file with the required environment variables (see `.env.example`):
   ```
   NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   PERSPECTIVE_API_KEY=<your-google-perspective-api-key>
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Spec

See [PROJECT-1775538115-SPEC.md](./PROJECT-1775538115-SPEC.md) for the full product specification.
