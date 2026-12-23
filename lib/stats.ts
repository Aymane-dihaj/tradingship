import type { Trade } from '../types'

export interface TradeStats {
  profitFactor: number | null // null when there is no losing trade
  expectancy: number
  avgWin: number
  avgLoss: number
  maxDrawdown: number
  streak: { kind: 'win' | 'loss' | 'none'; count: number }
}

// Oldest first. Same-day trades keep the order they were logged in.
export function sortByTime(trades: Trade[]): Trade[] {
  return [...trades].sort((a, b) =>
    a.date.localeCompare(b.date) || a.created_at.localeCompare(b.created_at))
}

export function computeStats(trades: Trade[]): TradeStats {
  const pnls = sortByTime(trades).map(t => Number(t.pnl))
  const wins = pnls.filter(p => p > 0)
  const losses = pnls.filter(p => p < 0)
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  const grossWin = sum(wins)
  const grossLoss = Math.abs(sum(losses))

  let equity = 0
  let peak = 0
  let maxDrawdown = 0
  for (const p of pnls) {
    equity += p
    peak = Math.max(peak, equity)
    maxDrawdown = Math.max(maxDrawdown, peak - equity)
  }

  const kindOf = (p: number) => (p > 0 ? 'win' : p < 0 ? 'loss' : 'none')
  const last = pnls.length > 0 ? kindOf(pnls[pnls.length - 1]) : 'none'
  let count = 0
  if (last !== 'none') {
    for (let i = pnls.length - 1; i >= 0 && kindOf(pnls[i]) === last; i--) count++
  }

  return {
    profitFactor: grossLoss > 0 ? grossWin / grossLoss : null,
    expectancy: pnls.length > 0 ? sum(pnls) / pnls.length : 0,
    avgWin: wins.length > 0 ? grossWin / wins.length : 0,
    avgLoss: losses.length > 0 ? grossLoss / losses.length : 0,
    maxDrawdown,
    streak: { kind: last, count },
  }
}
