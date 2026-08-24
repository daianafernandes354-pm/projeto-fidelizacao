# Fidelização POS

Ultra-fast digital loyalty stamp card for the counter. Next.js 14 (App
Router) + Tailwind + Supabase.

## Flow

1. **`/login`** — staff enters the store's 4-digit PIN on a numeric keypad.
   A signed, httpOnly cookie holds the merchant session for 12h.
2. **`/pos`** — the whole flow lives on one screen: type the customer's
   phone on the numpad, the app looks the customer up automatically, tap
   **Adicionar Selo** to add a stamp (creates the customer on first visit).
   Once the required stamp count is reached the button switches to
   **Resgatar** to redeem the reward. The screen auto-resets ~1.5s after a
   stamp so the next customer can start typing immediately.
3. **`/admin`** — quick stats (customers, stamps issued, rewards claimed)
   and a settings form to edit the store name, reward text, stamps
   required, and PIN.

## Data model

See `supabase/schema.sql` — `merchants`, `customers`, `stamp_logs`, exactly
as specified, with RLS enabled on every table (all access goes through the
server-side service role key; nothing is exposed to the browser).

## Setup

1. Create a Supabase project and run `supabase/schema.sql` in the SQL
   editor. This seeds one default merchant (PIN `1234`).
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API — keep this secret,
     it's only read on the server)
   - `SESSION_SECRET` — any random string, used to sign the session cookie
3. `npm install`
4. `npm run dev`

## Notes

- Stays on Next.js 14.2.x (latest patch) per the spec's "Next.js 14+"
  baseline. `npm audit` still flags a handful of Next.js advisories that
  only apply to configs this app doesn't use (image optimizer
  `remotePatterns`, custom servers, WebSocket upgrades, edge Server
  Actions) — a major-version jump to 15/16 wasn't done as part of this
  build to avoid unreviewed breaking changes, but it's worth doing before
  a public production deploy.
- The counter is single-terminal by design: stamp/redeem updates are a
  read-then-write rather than an atomic SQL function. Fine for one POS
  device per store; if a store ever runs multiple simultaneous terminals,
  move `addStamp`/`redeemReward` into a Postgres RPC to avoid a race.
