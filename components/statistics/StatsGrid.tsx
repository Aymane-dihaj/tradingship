import { MetricCard } from '../overview/MetricCard'
import { computeStats } from '../../lib/stats'
import type { Trade } from '../../types'

const GREEN = '#22C55E'
const RED = '#EF4444'

export function StatsGrid({ trades }: { trades: Trade[] }) {
  const s = computeStats(trades)
  const expectancyColor = s.expectancy > 0 ? GREEN : s.expectancy < 0 ? RED : undefined
  const streakColor = s.streak.kind === 'win' ? GREEN : s.streak.kind === 'loss' ? RED : undefined

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <MetricCard label="Profit Factor" value={s.profitFactor === null ? '—' : s.profitFactor.toFixed(2)}
        sub={s.profitFactor === null ? 'no losing trades yet' : 'gross win / gross loss'} />
      <MetricCard label="Expectancy" value={`${s.expectancy < 0 ? '-' : '+'}$${Math.abs(s.expectancy).toFixed(2)}`}
        sub="average per trade" valueColor={expectancyColor} />
      <MetricCard label="Max Drawdown" value={`$${s.maxDrawdown.toFixed(2)}`}
        sub="largest drop from a peak" valueColor={s.maxDrawdown > 0 ? RED : undefined} />
      <MetricCard label="Average Win" value={`$${s.avgWin.toFixed(2)}`} valueColor={s.avgWin > 0 ? GREEN : undefined} />
      <MetricCard label="Average Loss" value={`$${s.avgLoss.toFixed(2)}`} valueColor={s.avgLoss > 0 ? RED : undefined} />
      <MetricCard label="Current Streak"
        value={s.streak.kind === 'none' ? '—' : `${s.streak.count}${s.streak.kind === 'win' ? 'W' : 'L'}`}
        valueColor={streakColor} />
    </div>
  )
}
