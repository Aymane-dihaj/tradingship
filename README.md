# tradingship

A personal trading dashboard for XAUUSD (gold) CFD day trading. Tracks live
price, charts, trades, risk, statistics, and AI-assisted setup analysis.

## Features

- **Demo** — `/demo` opens the app without an account. Sample trades are stored in the visitor's browser only.
- **Overview** — delayed gold futures price, key metrics, and market session times (London / NY).
- **Live Chart** — candlestick charts with timeframes (1m, 5m, 15m, 1h, 4h, 1d), EMA 21, RSI and volume toggles.
- **Trade Journal** — add, edit and delete trades, filter them, export to CSV, per-user via Supabase auth + RLS.
- **Risk Calculator** — position sizing and risk based on entry, stop, and account balance. Rounds lots down so risk is never exceeded.
- **AI Analyzer** — streams setup analysis (bias, entry, SL, TP, risks) from Google Gemini. 5 analyses per user per day, 40 for all users together.
- **Statistics** — profit factor, expectancy, drawdown, streak, P&L calendar and charts.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, React 19)
- [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- [TanStack React Query](https://tanstack.com/query) for data fetching
- [Supabase](https://supabase.com) for auth and trade storage (Postgres + RLS)
- [yahoo-finance2](https://github.com/gadicc/node-yahoo-finance2) for gold price and chart data (`GC=F`)
- [Google Generative AI](https://ai.google.dev) (Gemini) for the analyzer
- [klinecharts](https://klinecharts.com) and [Recharts](https://recharts.org) for charts
- [Vitest](https://vitest.dev) for tests

## Getting Started

### Prerequisites

- Node.js 22.12+
- A Supabase project
- A Google Gemini API key

### Setup

Install dependencies:

```bash
npm install
```

Create a `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
# Optional. Defaults to gemini-3.8-flash. Falls back to gemini-3.5-flash-lite when busy.
# GEMINI_MODEL=gemini-3.8-flash
# Optional. Shows the Google button. Enable the provider in Supabase first.
# NEXT_PUBLIC_GOOGLE_LOGIN=true
```

Apply the database migrations. They create the `trades` table, link each trade to a
user, and enable row-level security so each user only sees their own trades.

**If the `trades` table already exists**, first run `0002_drop_anon_policy.sql` in the
Supabase SQL editor. It closes public access before anything else can fail, and it is
safe to rerun. Skip this on a new project, where the table does not exist yet.

Run every file in `supabase/migrations/` in order in the Supabase SQL editor, or push
them to your hosted project with the Supabase CLI:

```bash
supabase link
supabase db push --remote
```

- `--remote` matters. CLI v3 pushes to a local database without it. On CLI v2 use `--linked`.
- Add `--include-all` if the CLI already recorded `0001`. Without it, the push refuses
  `0000` because it is older than the last applied migration.

If `0001` stops because `user_id` contains null values, your table has trades without an
owner. Do this in the SQL editor:

1. Run `0002_drop_anon_policy.sql` if you have not yet. The trades are then hidden from everyone.
2. Run step 1 of `0001_auth_rls.sql`.
3. Find out whose trades they are. Whoever you assign a trade to can read and edit it.
   - All yours, and you are sure: run the claim in step 2 with your user UUID from the Auth dashboard.
   - Several people's: assign each trade by its `id`, only where you know the owner.
   - Unknown: stop here. The trades stay hidden until you find the owner. The delete in step 2
     removes them for good.
4. When no trade is left without an owner, run the remaining migrations again.

`0003_analyzer_quota.sql` adds the daily analyzer limits. Run it before you deploy: without it
the analyzer refuses every request. To change the limits, edit `user_limit` and `total_limit`
in that file and run it again. One analysis can call Gemini twice, because a slow first call
falls back to a second model. Failed analyses count too.

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # run eslint
npm run test    # run vitest
```

## Project Structure

```
app/
  (dashboard)/        overview, chart, journal, calculator, analyzer, statistics, profile
  api/                price, chart, analyze API routes
  login/ signup/      auth pages
  auth/callback/      Supabase auth callback
components/           feature components (overview, chart, journal, etc.) + shadcn ui
lib/                  calculator, indicators, metrics, queries, supabase clients, utils
providers/            React Query provider
supabase/migrations/  SQL migrations
docs/                 plans and design specs
```

## API Routes

- `GET /demo` — starts the demo and opens the overview.
- `GET /api/price` — latest gold futures price (`GC=F`).
- `GET /api/chart` — OHLCV bars for a given interval (4h is aggregated from 1h).
- `GET /api/analyze` — analyses left today. Signed-in users only.
- `POST /api/analyze` — streams AI trade analysis from Gemini. Signed-in users only.

## Notes

- All monetary values are in USD. Prices shown in XAUUSD format (2 decimals), lot sizes to 2 decimals.
- Dark mode only, gold-accented design. See `CLAUDE.md` for the full design system.
- Prices come from COMEX gold futures, not XAUUSD spot. They differ from broker prices by several dollars. Do not copy entries or stops from the chart.
- Never commit API keys. Use `.env.local`.
