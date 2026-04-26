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
