# Tradingship — Gold CFD Trading Dashboard Design Spec

**Date:** 2026-04-26  
**Stack:** Next.js 16 (App Router) + Tailwind CSS + shadcn + TanStack Query + Supabase + Twelvedata + Gemini API

---

## 1. What We're Building

A personal XAUUSD CFD day trading dashboard with six sections: Overview, Live Chart, Trade Journal, Risk Calculator, AI Analyzer, Statistics. Dark mode only. Design system defined in CLAUDE.md.

---

## 2. Architecture

### Routing — Next.js App Router

```
app/
├── layout.tsx                  ← root: QueryProvider + Supabase + Inter/JetBrains Mono fonts
├── page.tsx                    ← redirects to /overview
├── (dashboard)/
│   ├── layout.tsx              ← shared shell: sidebar (220px) + topbar (48px) + main slot
│   ├── overview/page.tsx
│   ├── chart/page.tsx
│   ├── journal/page.tsx
│   ├── calculator/page.tsx
│   ├── analyzer/page.tsx
│   └── statistics/page.tsx
└── api/
    ├── chart/route.ts          ← GET: proxies Twelvedata (API key server-side only)
    └── analyze/route.ts        ← POST: proxies Gemini API (streams response)
```

### Shell

- **Sidebar** — 220px fixed, 6 nav items. Active item: `color #F0F0F0`, `border-right: 2px solid #D4A843`, `background: #1A1500`. Inactive: `color #888`.
- **Topbar** — 48px. Shows current section name (left) + live XAUUSD spot price polled every 30s (right).
- **Main** — `flex-1`, `padding: 20px`, internal scroll per section.

---

## 3. Data Layer

### Supabase — `trades` table

| Column      | Type             | Notes                        |
|-------------|------------------|------------------------------|
| id          | uuid PK          | auto-generated               |
| created_at  | timestamptz      | auto                         |
| date        | date             | trade date                   |
| direction   | text             | `'LONG'` or `'SHORT'`        |
| entry       | numeric(10,2)    | entry price                  |
| sl          | numeric(10,2)    | stop loss price              |
| tp          | numeric(10,2)    | take profit price            |
| lot_size    | numeric(6,2)     | to 2 decimal places          |
| pnl         | numeric(10,2)    | realized P&L in USD          |
| rr          | numeric(4,2)     | risk/reward ratio            |
| notes       | text             | optional trade notes         |

### TanStack Query hooks

- `useTrades()` — fetches all trades from Supabase, shared across Overview, Journal, Statistics
- `useChart(symbol, interval)` — fetches OHLCV from `/api/chart`, cached per `[symbol, interval]` key
- `useSpotPrice()` — fetches latest XAUUSD price, `refetchInterval: 30_000`, shown in topbar

### API Routes

- `GET /api/chart?symbol=XAUUSD&interval=1min&outputsize=200` — forwards to Twelvedata, reads `TWELVEDATA_API_KEY` from env
- `POST /api/analyze` with body `{ context: string }` — forwards to Gemini, reads `GEMINI_API_KEY` from env, streams text response

### Environment variables required

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
TWELVEDATA_API_KEY=
GEMINI_API_KEY=
```

---

## 4. Sections

### 4.1 Overview

4 metric cards in a 4-col grid, computed from `useTrades()`:

| Card         | Computation                                              |
|--------------|----------------------------------------------------------|
| Win Rate     | `(winning trades / total trades) × 100`, formatted `XX.X%` |
| Avg RR       | mean of all `rr` values, formatted `X.XX`               |
| Total Trades | count of all trades                                      |
| Best Trade   | max `pnl` value, formatted `+$XXXX.XX`, green           |

No additional API calls. All derived from the shared `useTrades()` result.

### 4.2 Live Chart

- Library: `lightweight-charts` (TradingView open-source)
- Toggle: Candlestick / Line (controlled state, switches series type)
- Timeframe selector: `1min | 5min | 15min | 1h | 4h | 1day` — changing timeframe triggers `useChart()` refetch
- Candle colors: green `#22C55E` / red `#EF4444`
- Chart background: transparent (sits on card `#161616`)
- Grid lines: `#1E1E1E`, dashed

### 4.3 Trade Journal

- Table sorted newest first, columns: Date, Direction, Entry, SL, TP, Lot Size, P&L, RR, Notes, Actions
- Direction badge: LONG green `#22C55E / #0F2A1A`, SHORT red `#EF4444 / #2A0F0F`
- P&L: green if positive, red if negative
- **Add Trade** — opens shadcn `Sheet` (slide-over) with a form: date, direction, entry, SL, TP, lot size, P&L, RR, notes
- **Delete** — inline row action, optimistic update via TanStack Query mutation
- Form submission: insert into Supabase, invalidate `useTrades()` cache

### 4.4 Risk Calculator

Pure client-side, no API or DB.

**Inputs:**
- Account Balance (USD)
- Risk % (e.g. 1.0)
- Entry Price (XAUUSD)
- Stop Loss Price (XAUUSD)

**Formula:**
```
pip_distance = |entry - sl|
dollar_risk  = balance × (risk / 100)
lot_size     = dollar_risk / (pip_distance × 100)
```

**Outputs** (result highlight card, gold bg `#1A1500`):
- Lot Size (2dp)
- Dollar Risk (2dp, USD)

### 4.5 AI Analyzer

- Textarea: user pastes market context (price, bias, S/R levels, setup description)
- **Analyze** button → POST to `/api/analyze`
- Response streams into the gold-border bubble defined in CLAUDE.md
- Tags auto-rendered for keywords: Entry, SL, TP, Bias — displayed below the bubble using gold pill style
- Loading state: skeleton pulse on the bubble area

### 4.6 Statistics

Three charts, all powered by `useTrades()` (no extra API calls):

| Chart                  | Type        | Library   |
|------------------------|-------------|-----------|
| Cumulative P&L         | Line        | Recharts  |
| Win/Loss by Day        | Bar         | Recharts  |
| Long vs Short split    | Pie/Donut   | Recharts  |

Chart style: transparent bg, `#1E1E1E` dashed grid, `#555` axis labels, gold area fill at 8% opacity for line chart.

---

## 5. Component Structure

```
components/
├── layout/
│   ├── Sidebar.tsx
│   ├── Topbar.tsx
│   └── Shell.tsx
├── overview/
│   └── MetricCard.tsx
├── chart/
│   ├── ChartContainer.tsx
│   ├── ChartToggle.tsx
│   └── TimeframeSelector.tsx
├── journal/
│   ├── TradeTable.tsx
│   ├── TradeRow.tsx
│   ├── AddTradeSheet.tsx
│   └── DirectionBadge.tsx
├── calculator/
│   └── RiskCalculator.tsx
├── analyzer/
│   ├── AnalyzerInput.tsx
│   └── AnalyzerBubble.tsx
├── statistics/
│   ├── PnlChart.tsx
│   ├── WinLossChart.tsx
│   └── DirectionChart.tsx
└── ui/
    └── (shadcn components)
```

---

## 6. Packages to Install

```
shadcn (init)
@tanstack/react-query
@supabase/supabase-js
lightweight-charts
recharts
@google/generative-ai
```

---

## 7. Key Rules (from CLAUDE.md)

- All monetary values in USD
- Gold prices in XAUUSD format (e.g. 2341.50)
- Lot sizes to 2 decimal places
- Never hardcode API keys — env variables only
- No gradients, no box-shadows, flat design
- JetBrains Mono for all numeric/price data
- Dark mode only
