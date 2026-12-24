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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-[#1E1E1E] rounded-lg p-[12px_14px] h-[90px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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
              label="Net P&L"
              value={`${m.balance >= 0 ? '+' : '-'}$${Math.abs(m.balance).toFixed(2)}`}
              sub={`${m.wins}W / ${m.losses}L`}
              valueColor={m.balance > 0 ? '#22C55E' : m.balance < 0 ? '#EF4444' : '#F0F0F0'}
            />
          </div>
        )}

        <MarketSessions />
      </div>
    </div>
  )
}
