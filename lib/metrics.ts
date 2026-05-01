import type { Trade } from '../types'

export interface Metrics {
  winRate: number
  avgRR: number
  totalTrades: number
  bestTrade: number
  balance: number
  wins: number
  losses: number
}

export function computeMetrics(trades: Trade[]): Metrics {
  if (trades.length === 0) {
    return { winRate: 0, avgRR: 0, totalTrades: 0, bestTrade: 0, balance: 0, wins: 0, losses: 0 }
  }
  const wins = trades.filter(t => t.pnl > 0).length
  const losses = trades.filter(t => t.pnl < 0).length
  const winRate = (wins / trades.length) * 100
  const avgRR = trades.reduce((sum, t) => sum + t.rr, 0) / trades.length
  const bestTrade = Math.max(...trades.map(t => t.pnl))
  const balance = trades.reduce((sum, t) => sum + t.pnl, 0)
  return { winRate, avgRR, totalTrades: trades.length, bestTrade, balance, wins, losses }
}
