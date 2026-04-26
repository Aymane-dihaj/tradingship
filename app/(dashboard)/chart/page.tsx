'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import { Topbar } from '../../../components/layout/Topbar'
import { ChartToggle } from '../../../components/chart/ChartToggle'
import { TimeframeSelector } from '../../../components/chart/TimeframeSelector'
import { useChart } from '../../../lib/queries'
import type { ChartType, Timeframe } from '../../../types'

const ChartContainer = dynamic(
  () => import('../../../components/chart/ChartContainer').then(m => m.ChartContainer),
  { ssr: false }
)

export default function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>('candlestick')
  const [timeframe, setTimeframe] = useState<Timeframe>('1h')
  const { data: candles = [], isLoading } = useChart(timeframe)

  return (
    <div>
      <Topbar title="Live Chart" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <div className="flex items-center justify-between mb-4">
            <TimeframeSelector value={timeframe} onChange={setTimeframe} />
            <ChartToggle value={chartType} onChange={setChartType} />
          </div>
          {isLoading ? (
            <div className="h-[420px] bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <ChartContainer candles={candles} type={chartType} />
          )}
        </div>
      </div>
    </div>
  )
}
