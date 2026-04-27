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
