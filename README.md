# Canon

Democratic, crowd-authored book platform MVP (Next.js App Router + Supabase).

## Setup

1. Create a Supabase project and run `supabase/migrations/20250509190000_canon_mvp.sql` in the SQL editor (or via Supabase CLI).
2. Copy `.env.example` to `.env.local` and fill in URL, anon key, and service role key.
3. `npm install` then `npm run dev`.

## Canonization

After a round reaches `voting_open` and voting should close, call `completeRound(roundId)` from server code (see `lib/complete-round.ts`) or POST `/api/complete-round` with header `Authorization: Bearer $CRON_SECRET` and JSON `{ "roundId": "<uuid>" }`.

## Stack

Next.js 16, TypeScript, Tailwind, Supabase Auth/RLS, Sonner toasts, Lucide.
