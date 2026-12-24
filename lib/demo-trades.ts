import type { Trade } from '../types'
import { deriveTrade, type Outcome } from './trade-form'

type NewTrade = Omit<Trade, 'id' | 'created_at'>

const KEY = 'tradingship.demo.trades.v1'

// Invented trades, placed inside the real price range of each day.
const SAMPLES: [date: string, dir: Trade['direction'], entry: number, sl: number, tp: number, lots: number, Outcome, notes: string][] = [
  ['2026-12-01', 'SHORT', 3690, 3702, 3660, 0.08, 'TP', 'Failed retest of 3700'],
  ['2026-12-02', 'LONG', 3642, 3630, 3672, 0.08, 'SL', 'London open pullback failed'],
  ['2026-12-03', 'LONG', 3700, 3688, 3730, 0.08, 'TP', 'Break of 3700, trend day'],
  ['2026-12-04', 'SHORT', 3740, 3752, 3710, 0.08, 'SL', 'Entered too early'],
  ['2026-12-07', 'LONG', 3800, 3790, 3825, 0.1, 'TP', 'Continuation, NY session'],
  ['2026-12-08', 'LONG', 3808, 3798, 3833, 0.1, 'SL', 'Range day, no follow through'],
  ['2026-12-09', 'LONG', 3772, 3760, 3802, 0.08, 'TP', 'Bounce from 3760 support'],
  ['2026-12-09', 'SHORT', 3855, 3867, 3825, 0.08, 'TP', 'Rejection at the high'],
  ['2026-12-10', 'SHORT', 3790, 3802, 3760, 0.08, 'SL', 'Stopped by the spike'],
  ['2026-12-11', 'LONG', 3705, 3693, 3735, 0.08, 'SL', 'Fought the 4h trend'],
  ['2026-12-14', 'SHORT', 3732, 3744, 3702, 0.08, 'TP', 'EMA 21 rejection'],
  ['2026-12-15', 'LONG', 3698, 3686, 3728, 0.08, 'SL', 'False reclaim of 3690'],
  ['2026-12-16', 'LONG', 3700, 3690, 3725, 0.1, 'SL', 'Bought into resistance'],
  ['2026-12-17', 'LONG', 3690, 3678, 3720, 0.08, 'TP', 'Trend resumed after pullback'],
  ['2026-12-18', 'SHORT', 3700, 3712, 3670, 0.08, 'BE', 'Moved stop to entry'],
  ['2026-12-21', 'SHORT', 3685, 3697, 3655, 0.08, 'SL', 'Retest went too deep'],
  ['2026-12-22', 'SHORT', 3628, 3638, 3603, 0.1, 'TP', 'Lower high, London open'],
  ['2026-12-23', 'LONG', 3600, 3590, 3625, 0.1, 'SL', 'Stopped before the move'],
  ['2026-12-23', 'LONG', 3598, 3586, 3628, 0.08, 'TP', 'Second entry, higher low'],
]

export function sampleTrades(): Trade[] {
  return SAMPLES.map(([date, direction, entry, sl, tp, lot_size, outcome, notes], i) => {
    const { pnl, rr } = deriveTrade({
      direction, outcome, pnl: '',
      entry: String(entry), sl: String(sl), tp: String(tp), lot_size: String(lot_size),
    })
    return {
      id: `sample-${i + 1}`,
      created_at: `${date}T${String(8 + (i % 10)).padStart(2, '0')}:00:00Z`,
      date, direction, entry, sl, tp, lot_size, notes,
      pnl: Number(pnl), rr: Number(rr),
    }
  })
}

// Newest first, like the database query.
function newestFirst(trades: Trade[]): Trade[] {
  return [...trades].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
}

function read(): Trade[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(saved)) return saved as Trade[]
  } catch {
    // Storage is blocked or damaged. Show the samples.
  }
  return sampleTrades()
}

function write(trades: Trade[]) {
  localStorage.setItem(KEY, JSON.stringify(trades))
}

// Demo trades live in the visitor's browser. Nothing here talks to a server.
export const demoTrades = {
  list: () => newestFirst(read()),
  add(trade: NewTrade) {
    write([...read(), { ...trade, id: crypto.randomUUID(), created_at: new Date().toISOString() }])
  },
  update({ id, ...trade }: NewTrade & { id: string }) {
    const trades = read()
    if (!trades.some(t => t.id === id)) throw new Error('This trade no longer exists.')
    write(trades.map(t => (t.id === id ? { ...t, ...trade } : t)))
  },
  remove(id: string) {
    write(read().filter(t => t.id !== id))
  },
  reset() {
    localStorage.removeItem(KEY)
  },
}
