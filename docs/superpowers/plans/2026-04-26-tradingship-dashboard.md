# Tradingship Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete XAUUSD CFD trading dashboard with 6 sections: Overview, Live Chart, Trade Journal, Risk Calculator, AI Analyzer, and Statistics.

**Architecture:** Next.js 16 App Router with a `(dashboard)` route group providing the shared sidebar + topbar shell. TanStack Query v5 handles all data fetching and caching. Supabase stores trades. Twelvedata OHLCV data and Gemini AI calls are proxied through Next.js API routes so API keys never reach the client.

**Tech Stack:** Next.js 16, Tailwind CSS v4, shadcn/ui, TanStack Query v5, @supabase/supabase-js v2, lightweight-charts v5, Recharts, @google/generative-ai, vitest (pure-function tests only)

---

## File Map

```
app/
├── layout.tsx                        MODIFY — add QueryProvider, Inter font, dark class
├── page.tsx                          MODIFY — redirect to /overview
├── (dashboard)/
│   ├── layout.tsx                    CREATE — sidebar + topbar shell
│   ├── overview/page.tsx             CREATE
│   ├── chart/page.tsx                CREATE
│   ├── journal/page.tsx              CREATE
│   ├── calculator/page.tsx           CREATE
│   ├── analyzer/page.tsx             CREATE
│   └── statistics/page.tsx          CREATE
└── api/
    ├── chart/route.ts                CREATE — Twelvedata proxy
    ├── price/route.ts                CREATE — Twelvedata spot price proxy
    └── analyze/route.ts             CREATE — Gemini streaming proxy

components/
├── layout/
│   ├── Sidebar.tsx                   CREATE
│   └── Topbar.tsx                    CREATE
├── overview/
│   └── MetricCard.tsx                CREATE
├── chart/
│   ├── ChartContainer.tsx            CREATE (dynamic, ssr:false)
│   ├── ChartToggle.tsx               CREATE
│   └── TimeframeSelector.tsx         CREATE
├── journal/
│   ├── TradeTable.tsx                CREATE
│   ├── TradeRow.tsx                  CREATE
│   ├── AddTradeSheet.tsx             CREATE
│   └── DirectionBadge.tsx            CREATE
├── calculator/
│   └── RiskCalculator.tsx            CREATE
├── analyzer/
│   ├── AnalyzerInput.tsx             CREATE
│   └── AnalyzerBubble.tsx            CREATE
└── statistics/
    ├── PnlChart.tsx                  CREATE
    ├── WinLossChart.tsx              CREATE
    └── DirectionChart.tsx            CREATE

lib/
├── supabase.ts                       CREATE — Supabase singleton client
├── queries.ts                        CREATE — TanStack Query hooks
├── calculator.ts                     CREATE — pure risk formula
└── metrics.ts                        CREATE — pure overview computations

types/
└── index.ts                          CREATE — Trade, ChartCandle, TimeframeOption

providers/
└── QueryProvider.tsx                 CREATE — "use client" wrapper for QueryClientProvider

app/globals.css                       MODIFY — design tokens, fonts, shadcn theme override
.env.local                            MODIFY — populate Supabase keys
```

---

## Task 1: Install dependencies + shadcn init

**Files:**
- Modify: `package.json` (via npm install)
- Modify: `app/globals.css` (shadcn init adds CSS vars)
- Create: `components.json` (shadcn config)

- [ ] **Step 1: Install npm packages**

```bash
npm install @tanstack/react-query @supabase/supabase-js lightweight-charts recharts @google/generative-ai
npm install -D vitest @vitejs/plugin-react
```

Expected: packages install without errors.

- [ ] **Step 2: Initialize shadcn**

```bash
npx shadcn@latest init
```

When prompted:
- Style: **Default**
- Base color: **Neutral**
- CSS variables: **Yes**

- [ ] **Step 3: Add required shadcn components**

```bash
npx shadcn@latest add button input label select textarea sheet skeleton separator badge
```

- [ ] **Step 4: Add vitest config**

Create `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
  },
})
```

Add to `package.json` scripts:
```json
"test": "vitest run"
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: install dependencies, init shadcn, add vitest"
```

---

## Task 2: Global CSS — design tokens + shadcn theme override

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Replace globals.css**

```css
@import "tailwindcss";
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap');

@theme inline {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* Base */
  --color-bg-primary:    #0F0F0F;
  --color-bg-secondary:  #161616;
  --color-bg-tertiary:   #1E1E1E;
  --color-border:        #2A2A2A;
  --color-border-subtle: #222222;

  /* Text */
  --color-text-primary:   #F0F0F0;
  --color-text-secondary: #888888;
  --color-text-muted:     #555555;

  /* Gold */
  --color-gold:           #D4A843;
  --color-gold-light:     #F5C842;
  --color-gold-bg:        #1A1500;
  --color-gold-border:    #3A2E00;

  /* Semantic */
  --color-green:          #22C55E;
  --color-green-bg:       #0F2A1A;
  --color-red:            #EF4444;
  --color-red-bg:         #2A0F0F;
  --color-blue:           #3B82F6;
  --color-blue-bg:        #0F1A2A;
  --color-amber:          #F59E0B;
  --color-amber-bg:       #2A1A00;
}

/* shadcn CSS variable overrides to match design system */
:root {
  --background: #0F0F0F;
  --foreground: #F0F0F0;
  --card: #161616;
  --card-foreground: #F0F0F0;
  --popover: #161616;
  --popover-foreground: #F0F0F0;
  --primary: #D4A843;
  --primary-foreground: #0A0800;
  --secondary: #1E1E1E;
  --secondary-foreground: #888888;
  --muted: #1E1E1E;
  --muted-foreground: #555555;
  --accent: #1A1500;
  --accent-foreground: #D4A843;
  --border: #2A2A2A;
  --input: #1E1E1E;
  --ring: #D4A843;
  --radius: 0.375rem;
}

* {
  border-color: var(--border);
}

html {
  color-scheme: dark;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans);
  font-size: 13px;
}
```

- [ ] **Step 2: Verify dev server starts without CSS errors**

```bash
npm run dev
```

Expected: No errors in terminal. Page loads (still default Next.js content for now).

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "style: configure design system tokens and shadcn theme"
```

---

## Task 3: Types

**Files:**
- Create: `types/index.ts`

- [ ] **Step 1: Create types file**

```ts
export interface Trade {
  id: string
  created_at: string
  date: string
  direction: 'LONG' | 'SHORT'
  entry: number
  sl: number
  tp: number
  lot_size: number
  pnl: number
  rr: number
  notes: string | null
}

export interface ChartCandle {
  time: number   // unix timestamp (seconds)
  open: number
  high: number
  low: number
  close: number
}

export type Timeframe = '1min' | '5min' | '15min' | '1h' | '4h' | '1day'

export type ChartType = 'candlestick' | 'line'
```

- [ ] **Step 2: Commit**

```bash
git add types/index.ts
git commit -m "feat: add core types"
```

---

## Task 4: Pure utility functions + tests

**Files:**
- Create: `lib/calculator.ts`
- Create: `lib/metrics.ts`
- Create: `lib/calculator.test.ts`
- Create: `lib/metrics.test.ts`

- [ ] **Step 1: Write failing tests for calculator**

Create `lib/calculator.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { calcRisk } from './calculator'

describe('calcRisk', () => {
  it('computes lot size and dollar risk correctly', () => {
    // balance=10000, risk=1%, entry=2350, sl=2340 → pip_distance=10, dollar_risk=100, lot=0.10
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2350, sl: 2340 })
    expect(result.dollarRisk).toBeCloseTo(100, 2)
    expect(result.lotSize).toBeCloseTo(0.10, 2)
  })

  it('returns null when entry equals sl', () => {
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2350, sl: 2350 })
    expect(result).toBeNull()
  })

  it('works for SHORT direction (sl above entry)', () => {
    // entry=2340, sl=2350 → pip_distance=10
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2340, sl: 2350 })
    expect(result!.dollarRisk).toBeCloseTo(100, 2)
    expect(result!.lotSize).toBeCloseTo(0.10, 2)
  })
})
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npm test
```

Expected: FAIL — `calcRisk` not found.

- [ ] **Step 3: Implement calculator**

Create `lib/calculator.ts`:
```ts
interface CalcInput {
  balance: number
  riskPct: number
  entry: number
  sl: number
}

interface CalcResult {
  lotSize: number
  dollarRisk: number
}

export function calcRisk(input: CalcInput): CalcResult | null {
  const { balance, riskPct, entry, sl } = input
  const pipDistance = Math.abs(entry - sl)
  if (pipDistance === 0) return null
  const dollarRisk = balance * (riskPct / 100)
  const lotSize = dollarRisk / (pipDistance * 100)
  return { dollarRisk, lotSize }
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npm test
```

Expected: 3 tests pass.

- [ ] **Step 5: Write failing tests for metrics**

Create `lib/metrics.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { computeMetrics } from './metrics'
import type { Trade } from '../types'

const trades: Trade[] = [
  { id: '1', created_at: '', date: '2024-01-01', direction: 'LONG', entry: 2300, sl: 2290, tp: 2320, lot_size: 0.10, pnl: 200, rr: 2, notes: null },
  { id: '2', created_at: '', date: '2024-01-02', direction: 'SHORT', entry: 2320, sl: 2330, tp: 2300, lot_size: 0.10, pnl: -100, rr: 2, notes: null },
  { id: '3', created_at: '', date: '2024-01-03', direction: 'LONG', entry: 2310, sl: 2300, tp: 2330, lot_size: 0.10, pnl: 150, rr: 2, notes: null },
]

describe('computeMetrics', () => {
  it('computes win rate correctly', () => {
    const m = computeMetrics(trades)
    expect(m.winRate).toBeCloseTo(66.7, 1)
  })

  it('computes average RR correctly', () => {
    const m = computeMetrics(trades)
    expect(m.avgRR).toBeCloseTo(2.0, 2)
  })

  it('computes total trades', () => {
    const m = computeMetrics(trades)
    expect(m.totalTrades).toBe(3)
  })

  it('finds best trade by pnl', () => {
    const m = computeMetrics(trades)
    expect(m.bestTrade).toBe(200)
  })

  it('returns zeros for empty trades array', () => {
    const m = computeMetrics([])
    expect(m.winRate).toBe(0)
    expect(m.avgRR).toBe(0)
    expect(m.totalTrades).toBe(0)
    expect(m.bestTrade).toBe(0)
  })
})
```

- [ ] **Step 6: Run tests — expect FAIL**

```bash
npm test
```

Expected: FAIL — `computeMetrics` not found.

- [ ] **Step 7: Implement metrics**

Create `lib/metrics.ts`:
```ts
import type { Trade } from '../types'

export interface Metrics {
  winRate: number
  avgRR: number
  totalTrades: number
  bestTrade: number
}

export function computeMetrics(trades: Trade[]): Metrics {
  if (trades.length === 0) return { winRate: 0, avgRR: 0, totalTrades: 0, bestTrade: 0 }
  const winners = trades.filter(t => t.pnl > 0)
  const winRate = (winners.length / trades.length) * 100
  const avgRR = trades.reduce((sum, t) => sum + t.rr, 0) / trades.length
  const bestTrade = Math.max(...trades.map(t => t.pnl))
  return { winRate, avgRR, totalTrades: trades.length, bestTrade }
}
```

- [ ] **Step 8: Run tests — expect PASS**

```bash
npm test
```

Expected: 8 tests pass.

- [ ] **Step 9: Commit**

```bash
git add lib/calculator.ts lib/calculator.test.ts lib/metrics.ts lib/metrics.test.ts
git commit -m "feat: add calculator and metrics utilities with tests"
```

---

## Task 5: Supabase migration — trades table

**Files:**
- No local files — migration applied directly via Supabase MCP

- [ ] **Step 1: Apply migration via Supabase MCP**

Use the `mcp__plugin_supabase_supabase__apply_migration` tool with:
- project_id: `edagxzdcbdbafuskaytt`
- name: `create_trades_table`
- query:
```sql
create table if not exists public.trades (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  date        date not null,
  direction   text not null check (direction in ('LONG', 'SHORT')),
  entry       numeric(10,2) not null,
  sl          numeric(10,2) not null,
  tp          numeric(10,2) not null,
  lot_size    numeric(6,2) not null,
  pnl         numeric(10,2) not null,
  rr          numeric(4,2) not null,
  notes       text
);

alter table public.trades enable row level security;

create policy "Allow all for anon" on public.trades
  for all using (true) with check (true);
```

- [ ] **Step 2: Verify table exists via MCP**

Use `mcp__plugin_supabase_supabase__list_tables` with project_id `edagxzdcbdbafuskaytt` and schemas `["public"]`. Confirm `trades` appears in the result.

- [ ] **Step 3: Commit note**

```bash
git commit --allow-empty -m "chore: trades table migration applied to Supabase"
```

---

## Task 6: Supabase client + .env

**Files:**
- Create: `lib/supabase.ts`
- Modify: `.env.local`

- [ ] **Step 1: Populate .env.local**

```
NEXT_PUBLIC_SUPABASE_URL=https://edagxzdcbdbafuskaytt.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkYWd4emRjYmRiYWZ1c2theXR0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyMjI5ODgsImV4cCI6MjA5Mjc5ODk4OH0.vKAJroCGJ0U-ZBEVxu7VnLCS6V1JICt36i6RWzfloHo
TWELVEDATA_API_KEY=<your_twelvedata_key>
GEMINI_API_KEY=<your_gemini_key>
```

- [ ] **Step 2: Create Supabase singleton**

Create `lib/supabase.ts`:
```ts
import { createClient } from '@supabase/supabase-js'
import type { Trade } from '../types'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<{ public: { Tables: { trades: { Row: Trade; Insert: Omit<Trade, 'id' | 'created_at'>; Update: Partial<Omit<Trade, 'id' | 'created_at'>> } } } }>(url, key)
```

- [ ] **Step 3: Commit**

```bash
git add lib/supabase.ts
git commit -m "feat: add Supabase client singleton"
```

---

## Task 7: TanStack Query hooks

**Files:**
- Create: `lib/queries.ts`

- [ ] **Step 1: Create hooks file**

Create `lib/queries.ts`:
```ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'
import type { Trade, Timeframe } from '../types'

export function useTrades() {
  return useQuery({
    queryKey: ['trades'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .order('date', { ascending: false })
      if (error) throw error
      return data as Trade[]
    },
  })
}

export function useAddTrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (trade: Omit<Trade, 'id' | 'created_at'>) => {
      const { error } = await supabase.from('trades').insert(trade)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['trades'] }),
  })
}

export function useDeleteTrade() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('trades').delete().eq('id', id)
      if (error) throw error
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['trades'] })
      const previous = qc.getQueryData<Trade[]>(['trades'])
      qc.setQueryData<Trade[]>(['trades'], old => old?.filter(t => t.id !== id) ?? [])
      return { previous }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(['trades'], ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['trades'] }),
  })
}

export function useChart(interval: Timeframe) {
  return useQuery({
    queryKey: ['chart', interval],
    queryFn: async () => {
      const res = await fetch(`/api/chart?interval=${interval}`)
      if (!res.ok) throw new Error('Chart fetch failed')
      return res.json() as Promise<import('../types').ChartCandle[]>
    },
    staleTime: 60_000,
  })
}

export function useSpotPrice() {
  return useQuery({
    queryKey: ['spotPrice'],
    queryFn: async () => {
      const res = await fetch('/api/price')
      if (!res.ok) throw new Error('Price fetch failed')
      const data = await res.json()
      return data.price as string
    },
    refetchInterval: 30_000,
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add lib/queries.ts
git commit -m "feat: add TanStack Query hooks"
```

---

## Task 8: QueryProvider + root layout

**Files:**
- Create: `providers/QueryProvider.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create QueryProvider**

Create `providers/QueryProvider.tsx`:
```tsx
'use client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient())
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
```

- [ ] **Step 2: Update root layout**

Replace `app/layout.tsx`:
```tsx
import type { Metadata } from 'next'
import './globals.css'
import { QueryProvider } from '../providers/QueryProvider'

export const metadata: Metadata = {
  title: 'Tradingship',
  description: 'XAUUSD CFD Trading Dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full dark">
      <body className="h-full bg-[#0F0F0F] text-[#F0F0F0] antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Redirect root to /overview**

Replace `app/page.tsx`:
```tsx
import { redirect } from 'next/navigation'

export default function Root() {
  redirect('/overview')
}
```

- [ ] **Step 4: Commit**

```bash
git add providers/QueryProvider.tsx app/layout.tsx app/page.tsx
git commit -m "feat: add QueryProvider and root layout"
```

---

## Task 9: App shell — Sidebar + Topbar + dashboard layout

**Files:**
- Create: `components/layout/Sidebar.tsx`
- Create: `components/layout/Topbar.tsx`
- Create: `app/(dashboard)/layout.tsx`

- [ ] **Step 1: Create Sidebar**

Create `components/layout/Sidebar.tsx`:
```tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, BookOpen, Brain, Calculator, Home, TrendingUp } from 'lucide-react'

const NAV = [
  { href: '/overview',    label: 'Overview',    Icon: Home },
  { href: '/chart',       label: 'Live Chart',  Icon: TrendingUp },
  { href: '/journal',     label: 'Trade Journal', Icon: BookOpen },
  { href: '/calculator',  label: 'Risk Calculator', Icon: Calculator },
  { href: '/analyzer',    label: 'AI Analyzer', Icon: Brain },
  { href: '/statistics',  label: 'Statistics',  Icon: BarChart2 },
]

export function Sidebar() {
  const path = usePathname()
  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col bg-[#161616] border-r border-[#2A2A2A] h-full">
      <div className="px-[18px] py-4 border-b border-[#222]">
        <span className="text-[16px] font-medium text-[#D4A843]">Tradingship</span>
      </div>
      <nav className="flex flex-col pt-2">
        <p className="px-[18px] py-2 text-[11px] font-medium text-[#555] uppercase tracking-widest">Navigation</p>
        {NAV.map(({ href, label, Icon }) => {
          const active = path === href
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-[10px] px-[18px] py-2 text-[13px] cursor-pointer border-r-2 transition-colors"
              style={{
                color: active ? '#F0F0F0' : '#888',
                borderRightColor: active ? '#D4A843' : 'transparent',
                background: active ? '#1A1500' : 'transparent',
              }}
            >
              <Icon size={14} />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

- [ ] **Step 2: Install lucide-react**

```bash
npm install lucide-react
```

- [ ] **Step 3: Create Topbar**

Create `components/layout/Topbar.tsx`:
```tsx
'use client'
import { useSpotPrice } from '../../lib/queries'

interface TopbarProps {
  title: string
}

export function Topbar({ title }: TopbarProps) {
  const { data: price } = useSpotPrice()
  return (
    <header className="h-12 flex items-center justify-between px-5 border-b border-[#2A2A2A] bg-[#161616] flex-shrink-0">
      <span className="text-[16px] font-medium text-[#F0F0F0]">{title}</span>
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-[#555] uppercase tracking-widest">XAUUSD</span>
        <span className="font-mono text-[15px] font-medium text-[#F0F0F0]">
          {price ? parseFloat(price).toFixed(2) : '—'}
        </span>
      </div>
    </header>
  )
}
```

- [ ] **Step 4: Create dashboard layout**

Create `app/(dashboard)/layout.tsx`:
```tsx
import { Sidebar } from '../../components/layout/Sidebar'

const TITLES: Record<string, string> = {
  '/overview':   'Overview',
  '/chart':      'Live Chart',
  '/journal':    'Trade Journal',
  '/calculator': 'Risk Calculator',
  '/analyzer':   'AI Analyzer',
  '/statistics': 'Statistics',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-1 overflow-auto p-5">
          {children}
        </div>
      </div>
    </div>
  )
}
```

Note: The Topbar's title will be rendered per-page since we need the pathname. Each page will render `<Topbar title="..." />` at the top of its content instead, or we can use a client layout wrapper. Let's keep it simple: each page renders `<Topbar title="Section Name" />` as the first element.

Update `app/(dashboard)/layout.tsx` to NOT include Topbar (each page includes it):
```tsx
import { Sidebar } from '../../components/layout/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add components/layout/ app/\(dashboard\)/layout.tsx
git commit -m "feat: add sidebar, topbar, and dashboard shell layout"
```

---

## Task 10: API routes — chart + spot price

**Files:**
- Create: `app/api/chart/route.ts`
- Create: `app/api/price/route.ts`

- [ ] **Step 1: Create chart proxy route**

Create `app/api/chart/route.ts`:
```ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const interval = searchParams.get('interval') ?? '1min'
  const outputsize = searchParams.get('outputsize') ?? '200'
  const apiKey = process.env.TWELVEDATA_API_KEY

  if (!apiKey) return NextResponse.json({ error: 'Missing API key' }, { status: 500 })

  const url = `https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=${interval}&outputsize=${outputsize}&apikey=${apiKey}`
  const res = await fetch(url, { next: { revalidate: 0 } })
  const json = await res.json()

  if (json.status === 'error') {
    return NextResponse.json({ error: json.message }, { status: 400 })
  }

  // Twelvedata returns newest-first; reverse to chronological order for lightweight-charts
  const candles = (json.values as Array<{ datetime: string; open: string; high: string; low: string; close: string }>)
    .reverse()
    .map(v => ({
      time: Math.floor(new Date(v.datetime).getTime() / 1000),
      open: parseFloat(v.open),
      high: parseFloat(v.high),
      low: parseFloat(v.low),
      close: parseFloat(v.close),
    }))

  return NextResponse.json(candles)
}
```

- [ ] **Step 2: Create spot price route**

Create `app/api/price/route.ts`:
```ts
import { NextResponse } from 'next/server'

export async function GET() {
  const apiKey = process.env.TWELVEDATA_API_KEY
  if (!apiKey) return NextResponse.json({ error: 'Missing API key' }, { status: 500 })

  const res = await fetch(
    `https://api.twelvedata.com/price?symbol=XAU/USD&apikey=${apiKey}`,
    { next: { revalidate: 0 } }
  )
  const json = await res.json()
  return NextResponse.json({ price: json.price ?? '0' })
}
```

- [ ] **Step 3: Commit**

```bash
git add app/api/chart/route.ts app/api/price/route.ts
git commit -m "feat: add Twelvedata proxy API routes for chart and spot price"
```

---

## Task 11: Overview page

**Files:**
- Create: `components/overview/MetricCard.tsx`
- Create: `app/(dashboard)/overview/page.tsx`

- [ ] **Step 1: Create MetricCard component**

Create `components/overview/MetricCard.tsx`:
```tsx
interface MetricCardProps {
  label: string
  value: string
  sub?: string
  valueColor?: string
}

export function MetricCard({ label, value, sub, valueColor = '#F0F0F0' }: MetricCardProps) {
  return (
    <div className="bg-[#1E1E1E] rounded-lg p-[12px_14px]">
      <p className="text-[11px] text-[#555] uppercase tracking-widest mb-2">{label}</p>
      <p className="text-[22px] font-medium font-mono" style={{ color: valueColor }}>{value}</p>
      {sub && <p className="text-[11px] text-[#555] mt-1">{sub}</p>}
    </div>
  )
}
```

- [ ] **Step 2: Create overview page**

Create `app/(dashboard)/overview/page.tsx`:
```tsx
'use client'
import { Topbar } from '../../../components/layout/Topbar'
import { MetricCard } from '../../../components/overview/MetricCard'
import { useTrades } from '../../../lib/queries'
import { computeMetrics } from '../../../lib/metrics'

export default function OverviewPage() {
  const { data: trades = [], isLoading } = useTrades()
  const m = computeMetrics(trades)

  return (
    <div>
      <Topbar title="Overview" />
      <div className="p-5">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-3">Performance Summary</p>
        {isLoading ? (
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-[#1E1E1E] rounded-lg p-[12px_14px] h-[90px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            <MetricCard label="Win Rate" value={`${m.winRate.toFixed(1)}%`} sub={`${trades.filter(t => t.pnl > 0).length} of ${m.totalTrades} trades`} />
            <MetricCard label="Avg RR" value={m.avgRR.toFixed(2)} sub="risk/reward ratio" />
            <MetricCard label="Total Trades" value={String(m.totalTrades)} sub="all time" />
            <MetricCard
              label="Best Trade"
              value={m.bestTrade >= 0 ? `+$${m.bestTrade.toFixed(2)}` : `-$${Math.abs(m.bestTrade).toFixed(2)}`}
              sub="highest P&L"
              valueColor={m.bestTrade >= 0 ? '#22C55E' : '#EF4444'}
            />
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verify in browser**

```bash
npm run dev
```

Navigate to `http://localhost:3000/overview`. Expect: 4 metric cards with `—` or zeros (no trades yet). Sidebar shows Overview as active.

- [ ] **Step 4: Commit**

```bash
git add components/overview/MetricCard.tsx app/\(dashboard\)/overview/page.tsx
git commit -m "feat: add overview page with performance metric cards"
```

---

## Task 12: Live Chart page

**Files:**
- Create: `components/chart/ChartToggle.tsx`
- Create: `components/chart/TimeframeSelector.tsx`
- Create: `components/chart/ChartContainer.tsx`
- Create: `app/(dashboard)/chart/page.tsx`

- [ ] **Step 1: Create ChartToggle**

Create `components/chart/ChartToggle.tsx`:
```tsx
'use client'
import type { ChartType } from '../../types'

interface ChartToggleProps {
  value: ChartType
  onChange: (v: ChartType) => void
}

export function ChartToggle({ value, onChange }: ChartToggleProps) {
  return (
    <div className="flex rounded-md overflow-hidden border border-[#2A2A2A]">
      {(['candlestick', 'line'] as ChartType[]).map(type => (
        <button
          key={type}
          onClick={() => onChange(type)}
          className="px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer"
          style={{
            background: value === type ? '#D4A843' : 'transparent',
            color: value === type ? '#0A0800' : '#888',
          }}
        >
          {type === 'candlestick' ? 'Candles' : 'Line'}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create TimeframeSelector**

Create `components/chart/TimeframeSelector.tsx`:
```tsx
'use client'
import type { Timeframe } from '../../types'

const TIMEFRAMES: { value: Timeframe; label: string }[] = [
  { value: '1min',  label: '1m' },
  { value: '5min',  label: '5m' },
  { value: '15min', label: '15m' },
  { value: '1h',    label: '1h' },
  { value: '4h',    label: '4h' },
  { value: '1day',  label: '1D' },
]

interface TimeframeSelectorProps {
  value: Timeframe
  onChange: (v: Timeframe) => void
}

export function TimeframeSelector({ value, onChange }: TimeframeSelectorProps) {
  return (
    <div className="flex gap-1">
      {TIMEFRAMES.map(tf => (
        <button
          key={tf.value}
          onClick={() => onChange(tf.value)}
          className="px-2 py-1 text-[12px] rounded transition-colors cursor-pointer"
          style={{
            color: value === tf.value ? '#D4A843' : '#555',
            background: value === tf.value ? '#1A1500' : 'transparent',
          }}
        >
          {tf.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create ChartContainer (client-only)**

Create `components/chart/ChartContainer.tsx`:
```tsx
'use client'
import { useEffect, useRef } from 'react'
import type { ChartCandle, ChartType } from '../../types'
import {
  createChart,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
  type CandlestickSeriesOptions,
  type LineSeriesOptions,
} from 'lightweight-charts'

interface ChartContainerProps {
  candles: ChartCandle[]
  type: ChartType
}

export function ChartContainer({ candles, type }: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | ISeriesApi<'Line'> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#555' },
      grid: { vertLines: { color: '#1E1E1E', style: 1 }, horzLines: { color: '#1E1E1E', style: 1 } },
      crosshair: { mode: CrosshairMode.Normal, vertLine: { color: '#2A2A2A' }, horzLine: { color: '#2A2A2A' } },
      rightPriceScale: { borderColor: '#2A2A2A' },
      timeScale: { borderColor: '#2A2A2A', timeVisible: true },
      width: containerRef.current.clientWidth,
      height: 420,
    })
    chartRef.current = chart
    return () => { chart.remove(); chartRef.current = null; seriesRef.current = null }
  }, [])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return
    if (seriesRef.current) { chart.removeSeries(seriesRef.current); seriesRef.current = null }

    if (type === 'candlestick') {
      const series = chart.addCandlestickSeries({
        upColor: '#22C55E', downColor: '#EF4444',
        borderUpColor: '#22C55E', borderDownColor: '#EF4444',
        wickUpColor: '#22C55E', wickDownColor: '#EF4444',
      } as Partial<CandlestickSeriesOptions>)
      series.setData(candles as Parameters<typeof series.setData>[0])
      seriesRef.current = series as ISeriesApi<'Candlestick'>
    } else {
      const series = chart.addLineSeries({
        color: '#D4A843', lineWidth: 2,
        priceLineVisible: false,
      } as Partial<LineSeriesOptions>)
      series.setData(candles.map(c => ({ time: c.time, value: c.close })) as Parameters<typeof series.setData>[0])
      seriesRef.current = series as ISeriesApi<'Line'>
    }
    chart.timeScale().fitContent()
  }, [candles, type])

  return <div ref={containerRef} className="w-full" />
}
```

- [ ] **Step 4: Create chart page**

Create `app/(dashboard)/chart/page.tsx`:
```tsx
'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { Topbar } from '../../../components/layout/Topbar'
import { ChartToggle } from '../../../components/chart/ChartToggle'
import { TimeframeSelector } from '../../../components/chart/TimeframeSelector'
import { useChart } from '../../../lib/queries'
import type { ChartType, Timeframe } from '../../../types'

const ChartContainer = dynamic(
  () => import('../../../components/chart/ChartContainer').then(m => m.ChartContainer),
  { ssr: false }
)

export default function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>('candlestick')
  const [timeframe, setTimeframe] = useState<Timeframe>('1h')
  const { data: candles = [], isLoading } = useChart(timeframe)

  return (
    <div>
      <Topbar title="Live Chart" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <div className="flex items-center justify-between mb-4">
            <TimeframeSelector value={timeframe} onChange={setTimeframe} />
            <ChartToggle value={chartType} onChange={setChartType} />
          </div>
          {isLoading ? (
            <div className="h-[420px] bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <ChartContainer candles={candles} type={chartType} />
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Verify chart loads**

Navigate to `http://localhost:3000/chart`. Expect: candlestick chart renders (requires `TWELVEDATA_API_KEY` in `.env.local`). Toggle and timeframe buttons work.

- [ ] **Step 6: Commit**

```bash
git add components/chart/ app/\(dashboard\)/chart/page.tsx
git commit -m "feat: add live chart page with candlestick/line toggle and timeframe selector"
```

---

## Task 13: Trade Journal page

**Files:**
- Create: `components/journal/DirectionBadge.tsx`
- Create: `components/journal/TradeRow.tsx`
- Create: `components/journal/AddTradeSheet.tsx`
- Create: `components/journal/TradeTable.tsx`
- Create: `app/(dashboard)/journal/page.tsx`

- [ ] **Step 1: Create DirectionBadge**

Create `components/journal/DirectionBadge.tsx`:
```tsx
interface DirectionBadgeProps {
  direction: 'LONG' | 'SHORT'
}

export function DirectionBadge({ direction }: DirectionBadgeProps) {
  const isLong = direction === 'LONG'
  return (
    <span
      className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
      style={{
        color: isLong ? '#22C55E' : '#EF4444',
        background: isLong ? '#0F2A1A' : '#2A0F0F',
      }}
    >
      {direction}
    </span>
  )
}
```

- [ ] **Step 2: Create TradeRow**

Create `components/journal/TradeRow.tsx`:
```tsx
'use client'
import { Trash2 } from 'lucide-react'
import { DirectionBadge } from './DirectionBadge'
import { useDeleteTrade } from '../../lib/queries'
import type { Trade } from '../../types'

interface TradeRowProps {
  trade: Trade
}

export function TradeRow({ trade }: TradeRowProps) {
  const del = useDeleteTrade()
  const pnlColor = trade.pnl >= 0 ? '#22C55E' : '#EF4444'
  const pnlStr = trade.pnl >= 0 ? `+$${trade.pnl.toFixed(2)}` : `-$${Math.abs(trade.pnl).toFixed(2)}`

  return (
    <tr className="border-b border-[#222] hover:bg-[#1A1A1A] transition-colors">
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.date}</td>
      <td className="py-2 px-3"><DirectionBadge direction={trade.direction} /></td>
      <td className="py-2 px-3 text-[13px] text-[#F0F0F0] font-mono">{trade.entry.toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.sl.toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.tp.toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.lot_size.toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] font-medium font-mono" style={{ color: pnlColor }}>{pnlStr}</td>
      <td className="py-2 px-3 text-[13px] text-[#888] font-mono">{trade.rr.toFixed(2)}</td>
      <td className="py-2 px-3 text-[13px] text-[#555] max-w-[160px] truncate">{trade.notes ?? '—'}</td>
      <td className="py-2 px-3">
        <button
          onClick={() => del.mutate(trade.id)}
          disabled={del.isPending}
          className="text-[#555] hover:text-[#EF4444] transition-colors cursor-pointer"
        >
          <Trash2 size={13} />
        </button>
      </td>
    </tr>
  )
}
```

- [ ] **Step 3: Create AddTradeSheet**

Create `components/journal/AddTradeSheet.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { useAddTrade } from '../../lib/queries'
import type { Trade } from '../../types'

interface AddTradeSheetProps {
  open: boolean
  onClose: () => void
}

const EMPTY = { date: '', direction: 'LONG' as 'LONG' | 'SHORT', entry: '', sl: '', tp: '', lot_size: '', pnl: '', rr: '', notes: '' }

export function AddTradeSheet({ open, onClose }: AddTradeSheetProps) {
  const [form, setForm] = useState(EMPTY)
  const add = useAddTrade()

  function set(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const trade: Omit<Trade, 'id' | 'created_at'> = {
      date: form.date,
      direction: form.direction,
      entry: parseFloat(form.entry),
      sl: parseFloat(form.sl),
      tp: parseFloat(form.tp),
      lot_size: parseFloat(form.lot_size),
      pnl: parseFloat(form.pnl),
      rr: parseFloat(form.rr),
      notes: form.notes || null,
    }
    await add.mutateAsync(trade)
    setForm(EMPTY)
    onClose()
  }

  const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"
  const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent className="bg-[#161616] border-[#2A2A2A] text-[#F0F0F0] w-[380px]">
        <SheetHeader>
          <SheetTitle className="text-[#F0F0F0]">Add Trade</SheetTitle>
        </SheetHeader>
        <form onSubmit={submit} className="flex flex-col gap-4 mt-6 px-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Date</label>
              <input type="date" className={inputCls} value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Direction</label>
              <select className={inputCls} value={form.direction} onChange={e => set('direction', e.target.value)}>
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </div>
          </div>
          {[
            ['entry', 'Entry Price'], ['sl', 'Stop Loss'], ['tp', 'Take Profit'],
            ['lot_size', 'Lot Size'], ['pnl', 'P&L (USD)'], ['rr', 'R:R Ratio'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <input type="number" step="any" className={inputCls} value={(form as Record<string, string>)[key]} onChange={e => set(key, e.target.value)} required />
            </div>
          ))}
          <div>
            <label className={labelCls}>Notes</label>
            <textarea className={`${inputCls} resize-none h-16`} value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <button
            type="submit"
            disabled={add.isPending}
            className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50"
          >
            {add.isPending ? 'Adding…' : 'Add Trade'}
          </button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
```

- [ ] **Step 4: Create TradeTable**

Create `components/journal/TradeTable.tsx`:
```tsx
import { TradeRow } from './TradeRow'
import type { Trade } from '../../types'

const HEADERS = ['Date', 'Dir', 'Entry', 'SL', 'TP', 'Lots', 'P&L', 'RR', 'Notes', '']

interface TradeTableProps {
  trades: Trade[]
}

export function TradeTable({ trades }: TradeTableProps) {
  if (trades.length === 0) {
    return <p className="text-[13px] text-[#555] py-8 text-center">No trades yet. Add your first trade.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#2A2A2A]">
            {HEADERS.map(h => (
              <th key={h} className="py-2 px-3 text-left text-[11px] font-medium text-[#555] uppercase tracking-widest">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trades.map(t => <TradeRow key={t.id} trade={t} />)}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 5: Create journal page**

Create `app/(dashboard)/journal/page.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Topbar } from '../../../components/layout/Topbar'
import { TradeTable } from '../../../components/journal/TradeTable'
import { AddTradeSheet } from '../../../components/journal/AddTradeSheet'
import { useTrades } from '../../../lib/queries'

export default function JournalPage() {
  const { data: trades = [], isLoading } = useTrades()
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <div>
      <Topbar title="Trade Journal" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">All Trades</p>
            <button
              onClick={() => setSheetOpen(true)}
              className="flex items-center gap-1 bg-[#D4A843] text-[#0A0800] rounded-[6px] px-[14px] py-[7px] text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
            >
              <Plus size={13} />
              Add Trade
            </button>
          </div>
          {isLoading ? (
            <div className="h-40 bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <TradeTable trades={trades} />
          )}
        </div>
      </div>
      <AddTradeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </div>
  )
}
```

- [ ] **Step 6: Verify in browser**

Navigate to `http://localhost:3000/journal`. Expect: empty state message. Click "Add Trade" — sheet slides in. Fill form and submit — trade appears in table.

- [ ] **Step 7: Commit**

```bash
git add components/journal/ app/\(dashboard\)/journal/page.tsx
git commit -m "feat: add trade journal with add/delete and Supabase persistence"
```

---

## Task 14: Risk Calculator page

**Files:**
- Create: `components/calculator/RiskCalculator.tsx`
- Create: `app/(dashboard)/calculator/page.tsx`

- [ ] **Step 1: Create RiskCalculator component**

Create `components/calculator/RiskCalculator.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { calcRisk } from '../../lib/calculator'

export function RiskCalculator() {
  const [balance, setBalance] = useState('')
  const [riskPct, setRiskPct] = useState('1')
  const [entry, setEntry] = useState('')
  const [sl, setSl] = useState('')
  const [result, setResult] = useState<{ lotSize: number; dollarRisk: number } | null | undefined>(undefined)

  const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] font-mono outline-none focus:border-[#D4A843]"
  const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

  function calculate() {
    const r = calcRisk({
      balance: parseFloat(balance),
      riskPct: parseFloat(riskPct),
      entry: parseFloat(entry),
      sl: parseFloat(sl),
    })
    setResult(r)
  }

  return (
    <div className="max-w-md">
      <div className="flex flex-col gap-4">
        <div>
          <label className={labelCls}>Account Balance (USD)</label>
          <input type="number" className={inputCls} placeholder="10000.00" value={balance} onChange={e => setBalance(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Risk %</label>
          <input type="number" step="0.1" className={inputCls} placeholder="1.0" value={riskPct} onChange={e => setRiskPct(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Entry Price (XAUUSD)</label>
          <input type="number" step="0.01" className={inputCls} placeholder="2341.50" value={entry} onChange={e => setEntry(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Stop Loss (XAUUSD)</label>
          <input type="number" step="0.01" className={inputCls} placeholder="2331.50" value={sl} onChange={e => setSl(e.target.value)} />
        </div>

        <button
          onClick={calculate}
          className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer"
        >
          Calculate
        </button>

        {result === null && (
          <p className="text-[13px] text-[#EF4444]">Entry and stop loss cannot be the same price.</p>
        )}

        {result && (
          <div className="bg-[#1A1500] border border-[#3A2E00] rounded-lg p-[12px_14px] grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-[#9A7A20] uppercase tracking-widest mb-1">Lot Size</p>
              <p className="text-[18px] font-medium text-[#D4A843] font-mono">{result.lotSize.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#9A7A20] uppercase tracking-widest mb-1">Dollar Risk</p>
              <p className="text-[18px] font-medium text-[#D4A843] font-mono">${result.dollarRisk.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create calculator page**

Create `app/(dashboard)/calculator/page.tsx`:
```tsx
import { Topbar } from '../../../components/layout/Topbar'
import { RiskCalculator } from '../../../components/calculator/RiskCalculator'

export default function CalculatorPage() {
  return (
    <div>
      <Topbar title="Risk Calculator" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Position Sizing</p>
          <RiskCalculator />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verify in browser**

Navigate to `http://localhost:3000/calculator`. Fill in balance=10000, risk=1, entry=2350, sl=2340. Click Calculate. Expect: Lot Size = 0.10, Dollar Risk = $100.00.

- [ ] **Step 4: Commit**

```bash
git add components/calculator/RiskCalculator.tsx app/\(dashboard\)/calculator/page.tsx
git commit -m "feat: add risk calculator with lot size and dollar risk output"
```

---

## Task 15: AI Analyzer — API route + page

**Files:**
- Create: `app/api/analyze/route.ts`
- Create: `components/analyzer/AnalyzerInput.tsx`
- Create: `components/analyzer/AnalyzerBubble.tsx`
- Create: `app/(dashboard)/analyzer/page.tsx`

- [ ] **Step 1: Create Gemini streaming API route**

Create `app/api/analyze/route.ts`:
```ts
import { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
  const { context } = await req.json()
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return new Response('Missing GEMINI_API_KEY', { status: 500 })

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `You are a professional XAUUSD gold CFD trading analyst. Analyze the following trade setup and provide concise analysis covering: bias, entry rationale, stop loss placement, take profit targets, and key risks. Be specific with price levels. Market context: ${context}`

  const stream = await model.generateContentStream(prompt)

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream.stream) {
        const text = chunk.text()
        if (text) controller.enqueue(encoder.encode(text))
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Transfer-Encoding': 'chunked' },
  })
}
```

- [ ] **Step 2: Create AnalyzerBubble**

Create `components/analyzer/AnalyzerBubble.tsx`:
```tsx
const TAG_KEYWORDS = ['entry', 'stop loss', 'sl', 'take profit', 'tp', 'bias', 'bullish', 'bearish']

interface AnalyzerBubbleProps {
  text: string
  loading: boolean
}

function extractTags(text: string): string[] {
  return TAG_KEYWORDS.filter(kw => text.toLowerCase().includes(kw))
}

export function AnalyzerBubble({ text, loading }: AnalyzerBubbleProps) {
  if (loading && !text) {
    return <div className="h-32 bg-[#1E1E1E] rounded animate-pulse" />
  }
  if (!text) return null

  const tags = extractTags(text)

  return (
    <div
      className="rounded-[0_8px_8px_0] p-[12px_14px] text-[13px] text-[#888] leading-[1.7]"
      style={{
        background: '#161616',
        border: '1px solid #2A2A2A',
        borderLeft: '3px solid #D4A843',
      }}
    >
      <p className="whitespace-pre-wrap">{text}</p>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {tags.map(tag => (
            <span
              key={tag}
              className="text-[10px] px-[7px] py-[2px] rounded-[3px]"
              style={{ background: '#1A1500', color: '#D4A843' }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create AnalyzerInput**

Create `components/analyzer/AnalyzerInput.tsx`:
```tsx
'use client'

interface AnalyzerInputProps {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  loading: boolean
}

export function AnalyzerInput({ value, onChange, onSubmit, loading }: AnalyzerInputProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-[11px] font-medium text-[#555] uppercase tracking-widest">Market Context</label>
      <textarea
        className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843] resize-none h-28"
        placeholder="e.g. XAUUSD at 2341.50, bearish bias, resistance at 2350, support at 2325. Setup: short from 2348 with SL 2355 and TP 2320..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      <button
        onClick={onSubmit}
        disabled={loading || !value.trim()}
        className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50 self-start px-6"
      >
        {loading ? 'Analyzing…' : 'Analyze'}
      </button>
    </div>
  )
}
```

- [ ] **Step 4: Create analyzer page**

Create `app/(dashboard)/analyzer/page.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { Topbar } from '../../../components/layout/Topbar'
import { AnalyzerInput } from '../../../components/analyzer/AnalyzerInput'
import { AnalyzerBubble } from '../../../components/analyzer/AnalyzerBubble'

export default function AnalyzerPage() {
  const [context, setContext] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  async function analyze() {
    if (!context.trim()) return
    setLoading(true)
    setResponse('')
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context }),
      })
      if (!res.body) return
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      while (!done) {
        const { value, done: d } = await reader.read()
        done = d
        if (value) setResponse(prev => prev + decoder.decode(value, { stream: true }))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Topbar title="AI Analyzer" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] flex flex-col gap-5">
          <AnalyzerInput value={context} onChange={setContext} onSubmit={analyze} loading={loading} />
          <AnalyzerBubble text={response} loading={loading} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Verify streaming works**

Navigate to `http://localhost:3000/analyzer`. Paste a market description and click Analyze. Expect: text streams word-by-word into the gold-border bubble. Tags appear after text loads.

- [ ] **Step 6: Commit**

```bash
git add app/api/analyze/route.ts components/analyzer/ app/\(dashboard\)/analyzer/page.tsx
git commit -m "feat: add AI analyzer with Gemini streaming and gold bubble UI"
```

---

## Task 16: Statistics page

**Files:**
- Create: `components/statistics/PnlChart.tsx`
- Create: `components/statistics/WinLossChart.tsx`
- Create: `components/statistics/DirectionChart.tsx`
- Create: `app/(dashboard)/statistics/page.tsx`

- [ ] **Step 1: Create PnlChart (cumulative P&L line)**

Create `components/statistics/PnlChart.tsx`:
```tsx
'use client'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { Trade } from '../../types'

interface PnlChartProps {
  trades: Trade[]
}

export function PnlChart({ trades }: PnlChartProps) {
  const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date))
  let cumulative = 0
  const data = sorted.map(t => {
    cumulative += t.pnl
    return { date: t.date, pnl: parseFloat(cumulative.toFixed(2)) }
  })

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Cumulative P&L</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <CartesianGrid stroke="#1E1E1E" strokeDasharray="4 4" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
          <Tooltip
            contentStyle={{ background: '#161616', border: '1px solid #2A2A2A', borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: '#888' }}
            itemStyle={{ color: '#D4A843' }}
            formatter={(v: number) => [`$${v.toFixed(2)}`, 'P&L']}
          />
          <Area type="monotone" dataKey="pnl" stroke="#D4A843" strokeWidth={2} fill="#D4A843" fillOpacity={0.08} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2: Create WinLossChart (bar by day)**

Create `components/statistics/WinLossChart.tsx`:
```tsx
'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import type { Trade } from '../../types'

interface WinLossChartProps {
  trades: Trade[]
}

export function WinLossChart({ trades }: WinLossChartProps) {
  const byDate: Record<string, number> = {}
  trades.forEach(t => { byDate[t.date] = (byDate[t.date] ?? 0) + t.pnl })
  const data = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, pnl]) => ({ date, pnl: parseFloat(pnl.toFixed(2)) }))

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Daily P&L</p>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <CartesianGrid stroke="#1E1E1E" strokeDasharray="4 4" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#555' }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
          <Tooltip
            contentStyle={{ background: '#161616', border: '1px solid #2A2A2A', borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: '#888' }}
            formatter={(v: number) => [`$${v.toFixed(2)}`, 'P&L']}
          />
          <Bar dataKey="pnl" radius={[3, 3, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.pnl >= 0 ? '#22C55E' : '#EF4444'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 3: Create DirectionChart (pie/donut)**

Create `components/statistics/DirectionChart.tsx`:
```tsx
'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { Trade } from '../../types'

interface DirectionChartProps {
  trades: Trade[]
}

export function DirectionChart({ trades }: DirectionChartProps) {
  const longs = trades.filter(t => t.direction === 'LONG').length
  const shorts = trades.filter(t => t.direction === 'SHORT').length
  const data = [
    { name: 'LONG', value: longs },
    { name: 'SHORT', value: shorts },
  ]

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Long vs Short</p>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value" paddingAngle={3}>
            <Cell fill="#22C55E" />
            <Cell fill="#EF4444" />
          </Pie>
          <Tooltip
            contentStyle={{ background: '#161616', border: '1px solid #2A2A2A', borderRadius: 6, fontSize: 12 }}
            formatter={(v: number, name: string) => [v, name]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={v => <span style={{ color: '#888', fontSize: 12 }}>{v}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 4: Create statistics page**

Create `app/(dashboard)/statistics/page.tsx`:
```tsx
'use client'
import { Topbar } from '../../../components/layout/Topbar'
import { PnlChart } from '../../../components/statistics/PnlChart'
import { WinLossChart } from '../../../components/statistics/WinLossChart'
import { DirectionChart } from '../../../components/statistics/DirectionChart'
import { useTrades } from '../../../lib/queries'

export default function StatisticsPage() {
  const { data: trades = [], isLoading } = useTrades()

  return (
    <div>
      <Topbar title="Statistics" />
      <div className="p-5 flex flex-col gap-4">
        {isLoading ? (
          <>
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] h-[252px] animate-pulse" />
            ))}
          </>
        ) : trades.length === 0 ? (
          <p className="text-[13px] text-[#555] py-8 text-center">Add trades to see statistics.</p>
        ) : (
          <>
            <PnlChart trades={trades} />
            <WinLossChart trades={trades} />
            <DirectionChart trades={trades} />
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Verify in browser**

Navigate to `http://localhost:3000/statistics`. With trades added: all 3 charts render. Without trades: empty state message shows.

- [ ] **Step 6: Final commit**

```bash
git add components/statistics/ app/\(dashboard\)/statistics/page.tsx
git commit -m "feat: add statistics page with cumulative P&L, daily P&L, and direction charts"
```

---

## Self-Review

**Spec coverage:**
- ✅ 4.1 Overview — MetricCard grid, computed from useTrades, win rate/avgRR/totalTrades/bestTrade
- ✅ 4.2 Live Chart — lightweight-charts, candlestick/line toggle, timeframe selector, Twelvedata proxy
- ✅ 4.3 Trade Journal — table, DirectionBadge, AddTradeSheet, delete with optimistic update, Supabase
- ✅ 4.4 Risk Calculator — client-side formula, lot size + dollar risk output, gold result card
- ✅ 4.5 AI Analyzer — Gemini streaming, gold-border bubble, tags extraction
- ✅ 4.6 Statistics — cumulative P&L area chart, daily P&L bar chart, long/short pie chart
- ✅ App shell — sidebar with active state, topbar with live XAUUSD price, dashboard layout
- ✅ Supabase migration — trades table with all required columns
- ✅ API routes — chart (Twelvedata), price (Twelvedata), analyze (Gemini) — all server-side
- ✅ Design system — all colors, spacing, typography from CLAUDE.md used throughout
- ✅ Pure function tests — calculator and metrics both covered

**Type consistency:** `Trade` type defined in Task 3 used consistently in queries, components, and utility functions. `ChartCandle`, `Timeframe`, `ChartType` used in chart components and queries.

**No placeholders found.**
