# Advanced Chart & Market Sessions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add EMA overlays, volume/RSI sub-panels, live price ticker, and OHLC hover to the Live Chart page; add a real-time market sessions timeline widget to the Overview page.

**Architecture:** Indicator math lives in a pure `lib/indicators.ts` module (EMA, RSI). Chart enhancements extend the existing `ChartContainer` with new lightweight-charts series and a crosshair subscription. Market sessions are a self-contained client component that derives everything from `new Date()` — no API calls.

**Tech Stack:** Next.js 15, React 19, lightweight-charts 5.2.0, TypeScript, Tailwind CSS, Vitest

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `lib/indicators.ts` | Pure `calcEMA` and `calcRSI` functions |
| Create | `lib/indicators.test.ts` | Vitest unit tests for indicators |
| Modify | `types/index.ts` | Add `IndicatorKey`, add `volume?` to `ChartCandle` |
| Modify | `app/api/chart/route.ts` | Extract `volume` from TwelveData response |
| Create | `components/chart/IndicatorToggle.tsx` | Pill strip for toggling EMA20/50/200/Volume/RSI |
| Create | `components/chart/OhlcRow.tsx` | OHLC values shown on crosshair hover |
| Create | `components/chart/VolumePanel.tsx` | SVG volume histogram below main chart |
| Create | `components/chart/RsiPanel.tsx` | SVG RSI line with 70/30 levels |
| Modify | `components/chart/ChartContainer.tsx` | EMA overlays, price line, OHLC crosshair subscription |
| Modify | `app/(dashboard)/chart/page.tsx` | Live price header, indicator state, panel layout |
| Create | `components/overview/MarketSessions.tsx` | Sessions timeline + status rows |
| Modify | `app/(dashboard)/overview/page.tsx` | Add `<MarketSessions />` below metrics grid |

---

## Task 1: Indicator math — `lib/indicators.ts` + tests

**Files:**
- Create: `lib/indicators.ts`
- Create: `lib/indicators.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// lib/indicators.test.ts
import { describe, it, expect } from 'vitest'
import { calcEMA, calcRSI } from './indicators'

describe('calcEMA', () => {
  it('returns nulls before period is reached', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    expect(result[0]).toBeNull()
    expect(result[1]).toBeNull()
  })

  it('seeds first value as SMA of first period elements', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    expect(result[2]).toBeCloseTo(2, 5) // SMA([1,2,3]) = 2
  })

  it('applies EMA formula after seed — period 3, k=0.5', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    // EMA[3] = 4 * 0.5 + 2 * 0.5 = 3
    expect(result[3]).toBeCloseTo(3, 5)
    // EMA[4] = 5 * 0.5 + 3 * 0.5 = 4
    expect(result[4]).toBeCloseTo(4, 5)
  })

  it('returns all nulls when closes < period', () => {
    expect(calcEMA([1, 2], 5).every(v => v === null)).toBe(true)
  })
})

describe('calcRSI', () => {
  it('returns all nulls when closes length <= period', () => {
    expect(calcRSI([1, 2, 3], 14).every(v => v === null)).toBe(true)
  })

  it('returns 100 when every move is a gain', () => {
    const closes = Array.from({ length: 16 }, (_, i) => i + 1) // [1..16]
    expect(calcRSI(closes, 14)[14]).toBe(100)
  })

  it('returns 0 when every move is a loss', () => {
    const closes = Array.from({ length: 16 }, (_, i) => 16 - i) // [16..1]
    expect(calcRSI(closes, 14)[14]).toBe(0)
  })

  it('keeps values between 0 and 100', () => {
    const closes = [10,12,11,13,12,14,13,15,14,16,15,17,16,18,17,19]
    const nonNull = calcRSI(closes, 14).filter((v): v is number => v !== null)
    nonNull.forEach(v => {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    })
  })
})
```

- [ ] **Step 2: Run tests — expect FAIL (module not found)**

```bash
npx vitest run lib/indicators.test.ts
```
Expected: `Error: Cannot find module './indicators'`

- [ ] **Step 3: Write minimal implementation**

```ts
// lib/indicators.ts
export function calcEMA(closes: number[], period: number): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null)
  if (closes.length < period) return result

  let ema = closes.slice(0, period).reduce((a, b) => a + b, 0) / period
  result[period - 1] = ema

  const k = 2 / (period + 1)
  for (let i = period; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k)
    result[i] = ema
  }
  return result
}

export function calcRSI(closes: number[], period: number): (number | null)[] {
  const result: (number | null)[] = new Array(closes.length).fill(null)
  if (closes.length <= period) return result

  let avgGain = 0
  let avgLoss = 0
  for (let i = 1; i <= period; i++) {
    const d = closes[i] - closes[i - 1]
    if (d > 0) avgGain += d
    else avgLoss += Math.abs(d)
  }
  avgGain /= period
  avgLoss /= period

  result[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)

  for (let i = period + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1]
    const gain = d > 0 ? d : 0
    const loss = d < 0 ? Math.abs(d) : 0
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    result[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)
  }
  return result
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
npx vitest run lib/indicators.test.ts
```
Expected: `✓ lib/indicators.test.ts (7 tests)`

- [ ] **Step 5: Commit**

```bash
git add lib/indicators.ts lib/indicators.test.ts
git commit -m "feat: add calcEMA and calcRSI indicator functions"
```

---

## Task 2: Update types and chart API

**Files:**
- Modify: `types/index.ts`
- Modify: `app/api/chart/route.ts`

- [ ] **Step 1: Add `IndicatorKey` and `volume` to types**

Replace the contents of `types/index.ts` with:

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
  time: number   // unix seconds
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

export type Timeframe = '1min' | '5min' | '15min' | '1h' | '4h' | '1day'

export type ChartType = 'candlestick' | 'line'

export type IndicatorKey = 'ema20' | 'ema50' | 'ema200' | 'volume' | 'rsi'
```

- [ ] **Step 2: Update chart API route to pass volume through**

Replace `app/api/chart/route.ts` with:

```ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const interval = searchParams.get('interval') ?? '1h'
  const outputsize = searchParams.get('outputsize') ?? '200'
  const apiKey = process.env.TWELVEDATA_API_KEY

  if (!apiKey) return NextResponse.json({ error: 'Missing TWELVEDATA_API_KEY' }, { status: 500 })

  const url = `https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=${interval}&outputsize=${outputsize}&apikey=${apiKey}`
  const res = await fetch(url, { cache: 'no-store' })
  const json = await res.json()

  if (json.status === 'error') {
    return NextResponse.json({ error: json.message }, { status: 400 })
  }

  const candles = (
    json.values as Array<{
      datetime: string
      open: string
      high: string
      low: string
      close: string
      volume?: string
    }>
  )
    .reverse()
    .map(v => ({
      time: Math.floor(new Date(v.datetime).getTime() / 1000),
      open: parseFloat(v.open),
      high: parseFloat(v.high),
      low: parseFloat(v.low),
      close: parseFloat(v.close),
      volume: v.volume ? parseFloat(v.volume) : undefined,
    }))

  return NextResponse.json(candles)
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add types/index.ts app/api/chart/route.ts
git commit -m "feat: add IndicatorKey type and volume field to chart candles"
```

---

## Task 3: `IndicatorToggle` component

**Files:**
- Create: `components/chart/IndicatorToggle.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/chart/IndicatorToggle.tsx
'use client'
import type { IndicatorKey } from '../../types'

const INDICATORS: { key: IndicatorKey; label: string }[] = [
  { key: 'ema20',  label: 'EMA 20' },
  { key: 'ema50',  label: 'EMA 50' },
  { key: 'ema200', label: 'EMA 200' },
  { key: 'volume', label: 'Volume' },
  { key: 'rsi',    label: 'RSI' },
]

interface IndicatorToggleProps {
  active: Set<IndicatorKey>
  onChange: (key: IndicatorKey) => void
}

export function IndicatorToggle({ active, onChange }: IndicatorToggleProps) {
  return (
    <div className="flex gap-1 flex-wrap">
      {INDICATORS.map(({ key, label }) => {
        const on = active.has(key)
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer"
            style={{
              borderColor: on ? '#D4A843' : '#2A2A2A',
              color: on ? '#D4A843' : '#555',
              background: on ? '#1A1500' : 'transparent',
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/chart/IndicatorToggle.tsx
git commit -m "feat: add IndicatorToggle pill strip component"
```

---

## Task 4: `OhlcRow` component

**Files:**
- Create: `components/chart/OhlcRow.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/chart/OhlcRow.tsx
interface OhlcData {
  open: number
  high: number
  low: number
  close: number
}

export function OhlcRow({ ohlc }: { ohlc: OhlcData | null }) {
  if (!ohlc) return <div className="h-5" />
  return (
    <div className="flex gap-4 font-['JetBrains_Mono',monospace] text-[12px] h-5 items-center">
      <span className="text-[#555]">O: <span className="text-[#F0F0F0]">{ohlc.open.toFixed(2)}</span></span>
      <span className="text-[#555]">H: <span className="text-[#22C55E]">{ohlc.high.toFixed(2)}</span></span>
      <span className="text-[#555]">L: <span className="text-[#EF4444]">{ohlc.low.toFixed(2)}</span></span>
      <span className="text-[#555]">C: <span className="text-[#F0F0F0]">{ohlc.close.toFixed(2)}</span></span>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/chart/OhlcRow.tsx
git commit -m "feat: add OhlcRow hover display component"
```

---

## Task 5: `VolumePanel` component

**Files:**
- Create: `components/chart/VolumePanel.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/chart/VolumePanel.tsx
import type { ChartCandle } from '../../types'

export function VolumePanel({ candles }: { candles: ChartCandle[] }) {
  const maxVol = Math.max(...candles.map(c => c.volume ?? 0))

  if (maxVol === 0) {
    return (
      <div className="h-[80px] flex items-center justify-center text-[11px] text-[#555]">
        No volume data
      </div>
    )
  }

  const w = candles.length
  return (
    <div>
      <span className="text-[10px] text-[#555]">Volume</span>
      <svg
        viewBox={`0 0 ${w} 100`}
        preserveAspectRatio="none"
        className="w-full h-[72px] block"
      >
        {candles.map((c, i) => {
          const h = ((c.volume ?? 0) / maxVol) * 60
          const fill = c.close >= c.open ? '#22C55E33' : '#EF444433'
          return (
            <rect
              key={i}
              x={i + 0.1}
              y={100 - h}
              width={0.8}
              height={h}
              fill={fill}
            />
          )
        })}
      </svg>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/chart/VolumePanel.tsx
git commit -m "feat: add VolumePanel SVG histogram component"
```

---

## Task 6: `RsiPanel` component

**Files:**
- Create: `components/chart/RsiPanel.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/chart/RsiPanel.tsx
import { calcRSI } from '../../lib/indicators'
import type { ChartCandle } from '../../types'

export function RsiPanel({ candles }: { candles: ChartCandle[] }) {
  const rsiValues = calcRSI(candles.map(c => c.close), 14)
  const w = candles.length

  const points = rsiValues
    .map((v, i) => v !== null ? `${i},${100 - v}` : null)
    .filter((p): p is string => p !== null)

  if (!points.length) return null

  const path = `M ${points.join(' L ')}`

  return (
    <div className="relative h-[80px]">
      <span className="absolute left-0 top-0 text-[10px] text-[#555]">RSI 14</span>
      <svg
        viewBox={`0 0 ${w} 100`}
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        {/* Overbought 70 */}
        <line x1={0} y1={30} x2={w} y2={30} stroke="#EF444466" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        {/* Oversold 30 */}
        <line x1={0} y1={70} x2={w} y2={70} stroke="#22C55E66" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <path d={path} fill="none" stroke="#888888" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute right-1 text-[10px] text-[#EF4444]" style={{ top: '28%' }}>70</span>
      <span className="absolute right-1 text-[10px] text-[#22C55E]" style={{ top: '68%' }}>30</span>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/chart/RsiPanel.tsx
git commit -m "feat: add RsiPanel SVG line component"
```

---

## Task 7: Update `ChartContainer` — EMA overlays, price line, OHLC crosshair

**Files:**
- Modify: `components/chart/ChartContainer.tsx`

- [ ] **Step 1: Replace the file with the updated version**

```tsx
// components/chart/ChartContainer.tsx
'use client'
import { useEffect, useRef } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  LineStyle,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  type MouseEventParams,
  type Time,
} from 'lightweight-charts'
import { calcEMA } from '../../lib/indicators'
import type { ChartCandle, ChartType, IndicatorKey } from '../../types'

interface OhlcData { open: number; high: number; low: number; close: number }

interface ChartContainerProps {
  candles: ChartCandle[]
  type: ChartType
  activeIndicators: Set<IndicatorKey>
  onOhlcChange: (ohlc: OhlcData | null) => void
}

export function ChartContainer({ candles, type, activeIndicators, onOhlcChange }: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<SeriesType> | null>(null)
  const emaSeriesRef = useRef<ISeriesApi<SeriesType>[]>([])
  const onOhlcChangeRef = useRef(onOhlcChange)
  onOhlcChangeRef.current = onOhlcChange

  // Mount: create chart
  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#555555',
      },
      grid: {
        vertLines: { color: '#1E1E1E', style: 1 },
        horzLines: { color: '#1E1E1E', style: 1 },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#2A2A2A' },
        horzLine: { color: '#2A2A2A' },
      },
      rightPriceScale: { borderColor: '#2A2A2A' },
      timeScale: { borderColor: '#2A2A2A', timeVisible: true },
      width: containerRef.current.clientWidth,
      height: 420,
    })
    chartRef.current = chart

    const ro = new ResizeObserver(() => {
      if (containerRef.current) chart.resize(containerRef.current.clientWidth, 420)
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
      emaSeriesRef.current = []
    }
  }, [])

  // Update: main series + price line + OHLC crosshair
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return

    if (seriesRef.current) chart.removeSeries(seriesRef.current)

    let series: ISeriesApi<SeriesType>

    if (type === 'candlestick') {
      const s = chart.addSeries(CandlestickSeries, {
        upColor: '#22C55E',
        downColor: '#EF4444',
        borderUpColor: '#22C55E',
        borderDownColor: '#EF4444',
        wickUpColor: '#22C55E',
        wickDownColor: '#EF4444',
      })
      s.setData(
        candles.map(c => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      )
      series = s
    } else {
      const s = chart.addSeries(LineSeries, {
        color: '#D4A843',
        lineWidth: 2,
        priceLineVisible: false,
      })
      s.setData(candles.map(c => ({ time: c.time as UTCTimestamp, value: c.close })))
      series = s
    }

    seriesRef.current = series

    // Current price line
    series.createPriceLine({
      price: candles[candles.length - 1].close,
      color: '#D4A843',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: '',
    })

    chart.timeScale().fitContent()

    // OHLC crosshair subscription
    const handler = (param: MouseEventParams<Time>) => {
      if (!param.time) { onOhlcChangeRef.current(null); return }
      const data = param.seriesData.get(series)
      if (!data) { onOhlcChangeRef.current(null); return }

      if (type === 'candlestick') {
        const bar = data as { open: number; high: number; low: number; close: number }
        onOhlcChangeRef.current({ open: bar.open, high: bar.high, low: bar.low, close: bar.close })
      } else {
        const bar = data as { value: number }
        onOhlcChangeRef.current({ open: bar.value, high: bar.value, low: bar.value, close: bar.value })
      }
    }
    chart.subscribeCrosshairMove(handler)

    return () => {
      chart.unsubscribeCrosshairMove(handler)
    }
  }, [candles, type])

  // Update: EMA overlay series
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return

    emaSeriesRef.current.forEach(s => { try { chart.removeSeries(s) } catch {} })
    emaSeriesRef.current = []

    const closes = candles.map(c => c.close)
    const configs: Array<{ key: IndicatorKey; period: number; color: string }> = [
      { key: 'ema20',  period: 20,  color: '#D4A843' },
      { key: 'ema50',  period: 50,  color: '#3B82F6' },
      { key: 'ema200', period: 200, color: '#F59E0B' },
    ]

    configs.forEach(({ key, period, color }) => {
      if (!activeIndicators.has(key)) return
      const emaValues = calcEMA(closes, period)
      const data = candles
        .map((c, i) => emaValues[i] !== null ? { time: c.time as UTCTimestamp, value: emaValues[i]! } : null)
        .filter((v): v is { time: UTCTimestamp; value: number } => v !== null)

      const s = chart.addSeries(LineSeries, {
        color,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      })
      s.setData(data)
      emaSeriesRef.current.push(s)
    })
  }, [candles, activeIndicators])

  return <div ref={containerRef} className="w-full" />
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/chart/ChartContainer.tsx
git commit -m "feat: add EMA overlays, price line, and OHLC crosshair to ChartContainer"
```

---

## Task 8: Update `ChartPage` — wire everything together

**Files:**
- Modify: `app/(dashboard)/chart/page.tsx`

- [ ] **Step 1: Replace the file**

```tsx
// app/(dashboard)/chart/page.tsx
'use client'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { Topbar } from '../../../components/layout/Topbar'
import { ChartToggle } from '../../../components/chart/ChartToggle'
import { TimeframeSelector } from '../../../components/chart/TimeframeSelector'
import { IndicatorToggle } from '../../../components/chart/IndicatorToggle'
import { OhlcRow } from '../../../components/chart/OhlcRow'
import { VolumePanel } from '../../../components/chart/VolumePanel'
import { RsiPanel } from '../../../components/chart/RsiPanel'
import { useChart, useSpotPrice } from '../../../lib/queries'
import type { ChartType, Timeframe, IndicatorKey } from '../../../types'

const ChartContainer = dynamic(
  () => import('../../../components/chart/ChartContainer').then(m => m.ChartContainer),
  { ssr: false }
)

interface OhlcData { open: number; high: number; low: number; close: number }

export default function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>('candlestick')
  const [timeframe, setTimeframe] = useState<Timeframe>('1h')
  const [activeIndicators, setActiveIndicators] = useState<Set<IndicatorKey>>(
    () => new Set<IndicatorKey>(['ema20', 'ema50', 'ema200', 'volume'])
  )
  const [ohlcHover, setOhlcHover] = useState<OhlcData | null>(null)

  const { data: candles = [], isLoading } = useChart(timeframe)
  const { data: spotPriceStr } = useSpotPrice()

  const spotPrice = spotPriceStr ? parseFloat(spotPriceStr) : null
  const lastClose = candles.length > 0 ? candles[candles.length - 1].close : null
  const priceDelta = spotPrice !== null && lastClose !== null ? spotPrice - lastClose : null

  const handleToggle = useCallback((key: IndicatorKey) => {
    setActiveIndicators(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  const handleOhlcChange = useCallback((ohlc: OhlcData | null) => {
    setOhlcHover(ohlc)
  }, [])

  return (
    <div>
      <Topbar title="Live Chart" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">

          {/* Price + controls row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {spotPrice !== null ? (
                <>
                  <span className="font-['JetBrains_Mono',monospace] text-[15px] font-medium text-[#D4A843]">
                    {spotPrice.toFixed(2)}
                  </span>
                  {priceDelta !== null && (
                    <span
                      className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
                      style={{
                        color: priceDelta >= 0 ? '#22C55E' : '#EF4444',
                        background: priceDelta >= 0 ? '#0F2A1A' : '#2A0F0F',
                      }}
                    >
                      {priceDelta >= 0 ? '+' : ''}{priceDelta.toFixed(2)}
                    </span>
                  )}
                </>
              ) : (
                <span className="font-['JetBrains_Mono',monospace] text-[15px] text-[#555]">—</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <TimeframeSelector value={timeframe} onChange={setTimeframe} />
              <ChartToggle value={chartType} onChange={setChartType} />
            </div>
          </div>

          {/* Indicator toggles + OHLC hover row */}
          <div className="flex items-center justify-between mb-2 gap-4">
            <IndicatorToggle active={activeIndicators} onChange={handleToggle} />
            <OhlcRow ohlc={ohlcHover} />
          </div>

          {/* Main chart */}
          {isLoading ? (
            <div className="h-[420px] bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <ChartContainer
              candles={candles}
              type={chartType}
              activeIndicators={activeIndicators}
              onOhlcChange={handleOhlcChange}
            />
          )}

          {/* Volume panel */}
          {!isLoading && activeIndicators.has('volume') && candles.length > 0 && (
            <>
              <div className="border-t border-[#222] my-2" />
              <VolumePanel candles={candles} />
            </>
          )}

          {/* RSI panel */}
          {!isLoading && activeIndicators.has('rsi') && candles.length > 0 && (
            <>
              <div className="border-t border-[#222] my-2" />
              <RsiPanel candles={candles} />
            </>
          )}

        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/(dashboard)/chart/page.tsx
git commit -m "feat: wire advanced chart page with indicators, live price, and OHLC hover"
```

---

## Task 9: `MarketSessions` component

**Files:**
- Create: `components/overview/MarketSessions.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/overview/MarketSessions.tsx
'use client'
import { useState, useEffect } from 'react'
import React from 'react'

interface Session {
  name: string
  openMin: number   // minutes from midnight, Morocco time (UTC+1)
  closeMin: number
  color: string
}

// Forex session hours converted to Morocco time (UTC+1)
// Sydney  22:00–07:00 UTC → 23:00–08:00 Morocco
// Tokyo   00:00–09:00 UTC → 01:00–10:00 Morocco
// London  08:00–17:00 UTC → 09:00–18:00 Morocco
// New York 13:00–22:00 UTC → 14:00–23:00 Morocco
const SESSIONS: Session[] = [
  { name: 'Sydney',   openMin: 23 * 60, closeMin: 8 * 60,  color: '#3B82F6' },
  { name: 'Tokyo',    openMin: 1 * 60,  closeMin: 10 * 60, color: '#F59E0B' },
  { name: 'London',   openMin: 9 * 60,  closeMin: 18 * 60, color: '#D4A843' },
  { name: 'New York', openMin: 14 * 60, closeMin: 23 * 60, color: '#22C55E' },
]

const TOTAL_MINS = 1440

function getMoroccoMinutes(): number {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(new Date())
  const h = parseInt(parts.find(p => p.type === 'hour')?.value ?? '0')
  const m = parseInt(parts.find(p => p.type === 'minute')?.value ?? '0')
  return h * 60 + m
}

function getMoroccoTimeStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

function getMoroccoDateStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date())
}

function isOpen(session: Session, currentMin: number): boolean {
  if (session.openMin < session.closeMin) {
    return currentMin >= session.openMin && currentMin < session.closeMin
  }
  // Wraps midnight (Sydney: 23:00–08:00)
  return currentMin >= session.openMin || currentMin < session.closeMin
}

function fmtMin(min: number): string {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function MarketSessions() {
  const [currentMin, setCurrentMin] = useState(getMoroccoMinutes)
  const [timeStr, setTimeStr] = useState(getMoroccoTimeStr)
  const [dateStr, setDateStr] = useState(getMoroccoDateStr)

  useEffect(() => {
    const id = setInterval(() => {
      setCurrentMin(getMoroccoMinutes())
      setTimeStr(getMoroccoTimeStr())
      setDateStr(getMoroccoDateStr())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] mt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">
          Market Sessions
        </p>
        <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#888]">
          {timeStr} <span className="text-[#555]">{dateStr}</span>
        </span>
      </div>

      {/* Session name labels above bar */}
      <div className="relative h-4 mb-1">
        {SESSIONS.map(s => {
          const wraps = s.openMin > s.closeMin
          const midMin = wraps
            ? ((s.openMin + TOTAL_MINS + s.closeMin) / 2) % TOTAL_MINS
            : (s.openMin + s.closeMin) / 2
          return (
            <span
              key={s.name}
              className="absolute text-[10px] font-medium -translate-x-1/2"
              style={{ left: `${(midMin / TOTAL_MINS) * 100}%`, color: s.color }}
            >
              {s.name}
            </span>
          )
        })}
      </div>

      {/* 24h timeline bar */}
      <div className="relative h-8 bg-[#1E1E1E] rounded-md overflow-hidden">
        {SESSIONS.map(s => {
          const open = isOpen(s, currentMin)
          const opacity = open ? 0.65 : 0.2
          const wraps = s.openMin > s.closeMin

          if (wraps) {
            return (
              <React.Fragment key={s.name}>
                <div
                  className="absolute top-0 h-full"
                  style={{
                    left: `${(s.openMin / TOTAL_MINS) * 100}%`,
                    width: `${((TOTAL_MINS - s.openMin) / TOTAL_MINS) * 100}%`,
                    background: s.color,
                    opacity,
                  }}
                />
                <div
                  className="absolute top-0 h-full"
                  style={{
                    left: 0,
                    width: `${(s.closeMin / TOTAL_MINS) * 100}%`,
                    background: s.color,
                    opacity,
                  }}
                />
              </React.Fragment>
            )
          }

          return (
            <div
              key={s.name}
              className="absolute top-0 h-full"
              style={{
                left: `${(s.openMin / TOTAL_MINS) * 100}%`,
                width: `${((s.closeMin - s.openMin) / TOTAL_MINS) * 100}%`,
                background: s.color,
                opacity,
              }}
            />
          )
        })}

        {/* "Now" cursor */}
        <div
          className="absolute top-0 h-full w-[2px] bg-[#F0F0F0] opacity-90 z-10"
          style={{ left: `${(currentMin / TOTAL_MINS) * 100}%` }}
        />
      </div>

      {/* Hour labels */}
      <div className="relative h-4 mt-1 mb-4">
        {[0, 6, 12, 18, 24].map((h, i) => (
          <span
            key={h}
            className="absolute text-[10px] text-[#555] -translate-x-1/2"
            style={{ left: `${(i / 4) * 100}%` }}
          >
            {String(h).padStart(2, '0')}:00
          </span>
        ))}
      </div>

      {/* Session rows */}
      <div>
        {SESSIONS.map(s => {
          const open = isOpen(s, currentMin)
          return (
            <div
              key={s.name}
              className="flex items-center justify-between py-[7px] border-b border-[#222] last:border-0"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span className="text-[12px] font-medium text-[#F0F0F0] uppercase">{s.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#555]">
                  {fmtMin(s.openMin)} – {fmtMin(s.closeMin)}
                </span>
                <span
                  className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
                  style={{
                    color: open ? '#22C55E' : '#555',
                    background: open ? '#0F2A1A' : '#1E1E1E',
                  }}
                >
                  {open ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/overview/MarketSessions.tsx
git commit -m "feat: add MarketSessions timeline and status widget"
```

---

## Task 10: Add `MarketSessions` to the Overview page

**Files:**
- Modify: `app/(dashboard)/overview/page.tsx`

- [ ] **Step 1: Replace the file**

```tsx
// app/(dashboard)/overview/page.tsx
'use client'
import { Topbar } from '../../../components/layout/Topbar'
import { MetricCard } from '../../../components/overview/MetricCard'
import { MarketSessions } from '../../../components/overview/MarketSessions'
import { useTrades } from '../../../lib/queries'
import { computeMetrics } from '../../../lib/metrics'

export default function OverviewPage() {
  const { data: trades = [], isLoading } = useTrades()
  const m = computeMetrics(trades)

  return (
    <div>
      <Topbar title="Overview" />
      <div className="p-5">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-3">
          Performance Summary
        </p>
        {isLoading ? (
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-[#1E1E1E] rounded-lg p-[12px_14px] h-[90px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            <MetricCard
              label="Win Rate"
              value={`${m.winRate.toFixed(1)}%`}
              sub={`${trades.filter(t => t.pnl > 0).length} of ${m.totalTrades} trades`}
            />
            <MetricCard
              label="Avg RR"
              value={m.avgRR.toFixed(2)}
              sub="risk/reward ratio"
            />
            <MetricCard
              label="Total Trades"
              value={String(m.totalTrades)}
              sub="all time"
            />
            <MetricCard
              label="Best Trade"
              value={m.bestTrade >= 0 ? `+$${m.bestTrade.toFixed(2)}` : `-$${Math.abs(m.bestTrade).toFixed(2)}`}
              sub="highest P&L"
              valueColor={m.bestTrade > 0 ? '#22C55E' : '#EF4444'}
            />
          </div>
        )}

        <MarketSessions />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Run all tests**

```bash
npx vitest run
```
Expected: all tests pass including the new indicators tests

- [ ] **Step 4: Commit**

```bash
git add app/(dashboard)/overview/page.tsx
git commit -m "feat: add MarketSessions widget to overview page"
```

---

## Self-Review Notes

- **Spec coverage:** All requirements covered — EMA 20/50/200 overlays (Task 7), volume panel (Task 5), RSI panel (Task 6), live price ticker + delta (Task 8), OHLC hover (Tasks 4+7+8), current price line (Task 7), market sessions timeline (Task 9), session status rows (Task 9), live Morocco clock (Task 9).
- **Volume fallback:** If TwelveData returns no volume for XAU/USD (common for spot gold), `VolumePanel` shows "No volume data" gracefully.
- **Sydney midnight wrap:** `isOpen` uses the `openMin > closeMin` branch for Sydney (23:00–08:00); the timeline renders two segments for it.
- **Session times:** Calculated against UTC+1 (Morocco / `Africa/Casablanca`). `Intl.DateTimeFormat` handles DST and Ramadan offset automatically.
- **Type consistency:** `IndicatorKey` defined in Task 2 and used consistently across Tasks 3, 7, 8. `OhlcData` inline interface defined identically in Tasks 4, 7, 8.
