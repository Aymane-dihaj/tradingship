'use client'
import { Topbar } from '../../../components/layout/Topbar'
import { PnlChart } from '../../../components/statistics/PnlChart'
import { WinLossChart } from '../../../components/statistics/WinLossChart'
import { DirectionChart } from '../../../components/statistics/DirectionChart'
import { StatsGrid } from '../../../components/statistics/StatsGrid'
import { PnlCalendar } from '../../../components/statistics/PnlCalendar'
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
            <StatsGrid trades={trades} />
            <PnlCalendar trades={trades} />
            <PnlChart trades={trades} />
            <WinLossChart trades={trades} />
            <DirectionChart trades={trades} />
          </>
        )}
      </div>
    </div>
  )
}
