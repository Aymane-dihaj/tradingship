import { NextRequest, NextResponse } from 'next/server'
import YahooFinance from 'yahoo-finance2'
import { ttlCache } from '../../../lib/ttl-cache'

const yf = new YahooFinance()

type Interval = '1m' | '5m' | '15m' | '1h' | '1d'

interface Bar {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume?: number
}

const SYMBOL = 'GC=F'

function rangeFor(interval: Interval): { period1: Date; interval: Interval } {
  const now = Date.now()
  const day = 86_400_000
  switch (interval) {
    case '1m':  return { period1: new Date(now - 6 * day),  interval: '1m'  }
    case '5m':  return { period1: new Date(now - 30 * day), interval: '5m'  }
    case '15m': return { period1: new Date(now - 60 * day), interval: '15m' }
    case '1h':  return { period1: new Date(now - 365 * day), interval: '1h' }
    case '1d':  return { period1: new Date(now - 730 * day), interval: '1d' }
  }
}

function isValidBar(b: Bar): boolean {
  return (
    Number.isFinite(b.open)  && b.open  > 0 &&
    Number.isFinite(b.high)  && b.high  > 0 &&
    Number.isFinite(b.low)   && b.low   > 0 &&
    Number.isFinite(b.close) && b.close > 0 &&
    b.high >= b.low
  )
}

// Aggregate hourly bars into 4h buckets aligned to UTC midnight.
function aggregateTo4h(bars: Bar[]): Bar[] {
  const buckets = new Map<number, Bar>()
  for (const b of bars) {
    const bucket = Math.floor(b.time / 14_400) * 14_400
    const existing = buckets.get(bucket)
    if (!existing) {
      buckets.set(bucket, { ...b, time: bucket })
    } else {
      existing.high = Math.max(existing.high, b.high)
      existing.low = Math.min(existing.low, b.low)
      existing.close = b.close
      existing.volume = (existing.volume ?? 0) + (b.volume ?? 0)
    }
  }
  return [...buckets.values()].sort((a, b) => a.time - b.time)
}

async function loadBars(yfInterval: string): Promise<Bar[]> {
  const { period1, interval } = rangeFor(yfInterval as Interval)
  const result = await yf.chart(SYMBOL, { period1, interval, includePrePost: false })

  return (result.quotes ?? [])
    .filter(q =>
      q.date != null &&
      q.open  != null &&
      q.high  != null &&
      q.low   != null &&
      q.close != null
    )
    .map(q => ({
      time: Math.floor(new Date(q.date as Date).getTime() / 1000),
      open:  q.open  as number,
      high:  q.high  as number,
      low:   q.low   as number,
      close: q.close as number,
      volume: q.volume ?? undefined,
    }))
    .filter(isValidBar)
}

// Demo visitors can call this, so share each interval for a short time.
const getBars = ttlCache(30_000, loadBars)

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const requested = searchParams.get('interval') ?? '1h'

  const map: Record<string, Interval> = {
    '1min': '1m', '5min': '5m', '15min': '15m', '1h': '1h', '4h': '1h', '1day': '1d',
  }

  try {
    let bars = await getBars(map[requested] ?? '1h')
    if (requested === '4h') bars = aggregateTo4h(bars)

    return NextResponse.json(bars, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chart fetch failed' },
      { status: 500 },
    )
  }
}
