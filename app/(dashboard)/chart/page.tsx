'use client'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { Topbar } from '../../../components/layout/Topbar'
import { ChartToggle } from '../../../components/chart/ChartToggle'
import { TimeframeSelector } from '../../../components/chart/TimeframeSelector'
import { IndicatorToggle } from '../../../components/chart/IndicatorToggle'
import { OhlcRow } from '../../../components/chart/OhlcRow'
import { VolumePanel } from '../../../components/chart/VolumePanel'
import { RsiPanel } from '../../../components/chart/RsiPanel'
import { useChart, useSpotPrice } from '../../../lib/queries'
import type { ChartType, Timeframe, IndicatorKey } from '../../../types'

const ChartContainer = dynamic(
  () => import('../../../components/chart/ChartContainer').then(m => m.ChartContainer),
  { ssr: false }
)

interface OhlcData { open: number; high: number; low: number; close: number }

export default function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>('candlestick')
  const [timeframe, setTimeframe] = useState<Timeframe>('1h')
  const [activeIndicators, setActiveIndicators] = useState<Set<IndicatorKey>>(
    () => new Set<IndicatorKey>(['ema21', 'volume'])
  )
  const [ohlcHover, setOhlcHover] = useState<OhlcData | null>(null)

  const { data: candles = [], isLoading } = useChart(timeframe)
  const { data: spotPriceStr } = useSpotPrice()

  const spotPrice = spotPriceStr ? parseFloat(spotPriceStr) : null
  const lastClose = candles.length > 0 ? candles[candles.length - 1].close : null
  const priceDelta = spotPrice !== null && lastClose !== null ? spotPrice - lastClose : null

  const handleToggle = useCallback((key: IndicatorKey) => {
    setActiveIndicators(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  const handleOhlcChange = useCallback((ohlc: OhlcData | null) => {
    setOhlcHover(ohlc)
  }, [])

  return (
    <div>
      <Topbar title="Live Chart" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">

          {/* Price + controls row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {spotPrice !== null ? (
                <>
                  <span className="font-['JetBrains_Mono',monospace] text-[15px] font-medium text-[#D4A843]">
                    {spotPrice.toFixed(2)}
                  </span>
                  {priceDelta !== null && (
                    <span
                      className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
                      style={{
                        color: priceDelta >= 0 ? '#22C55E' : '#EF4444',
                        background: priceDelta >= 0 ? '#0F2A1A' : '#2A0F0F',
                      }}
                    >
                      {priceDelta >= 0 ? '+' : ''}{priceDelta.toFixed(2)}
                    </span>
                  )}
                </>
              ) : (
                <span className="font-['JetBrains_Mono',monospace] text-[15px] text-[#555]">—</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <TimeframeSelector value={timeframe} onChange={setTimeframe} />
              <ChartToggle value={chartType} onChange={setChartType} />
            </div>
          </div>

          {/* Indicator toggles + OHLC hover row */}
          <div className="flex items-center justify-between mb-2 gap-4">
            <IndicatorToggle active={activeIndicators} onChange={handleToggle} />
            <OhlcRow ohlc={ohlcHover} />
          </div>

          {/* Main chart */}
          {isLoading ? (
            <div className="h-[420px] bg-[#1E1E1E] rounded animate-pulse" />
          ) : (
            <ChartContainer
              candles={candles}
              type={chartType}
              activeIndicators={activeIndicators}
              onOhlcChange={handleOhlcChange}
              livePrice={spotPrice}
            />
          )}

          {/* Volume panel */}
          {!isLoading && activeIndicators.has('volume') && candles.length > 0 && (
            <>
              <div className="border-t border-[#222] my-2" />
              <VolumePanel candles={candles} />
            </>
          )}

          {/* RSI panel */}
          {!isLoading && activeIndicators.has('rsi') && candles.length > 0 && (
            <>
              <div className="border-t border-[#222] my-2" />
              <RsiPanel candles={candles} />
            </>
          )}

        </div>
      </div>
    </div>
  )
}
