'use client'
import { useEffect, useRef } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
} from 'lightweight-charts'
import type { ChartCandle, ChartType } from '../../types'

interface ChartContainerProps {
  candles: ChartCandle[]
  type: ChartType
}

export function ChartContainer({ candles, type }: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<SeriesType> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#555555',
      },
      grid: {
        vertLines: { color: '#1E1E1E', style: 1 },
        horzLines: { color: '#1E1E1E', style: 1 },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#2A2A2A' },
        horzLine: { color: '#2A2A2A' },
      },
      rightPriceScale: { borderColor: '#2A2A2A' },
      timeScale: { borderColor: '#2A2A2A', timeVisible: true },
      width: containerRef.current.clientWidth,
      height: 420,
    })
    chartRef.current = chart

    const ro = new ResizeObserver(() => {
      if (containerRef.current) chart.resize(containerRef.current.clientWidth, 420)
    })
    ro.observe(containerRef.current)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return

    if (seriesRef.current) {
      chart.removeSeries(seriesRef.current)
      seriesRef.current = null
    }

    if (type === 'candlestick') {
      const series = chart.addSeries(CandlestickSeries, {
        upColor: '#22C55E',
        downColor: '#EF4444',
        borderUpColor: '#22C55E',
        borderDownColor: '#EF4444',
        wickUpColor: '#22C55E',
        wickDownColor: '#EF4444',
      })
      series.setData(
        candles.map(c => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      )
      seriesRef.current = series
    } else {
      const series = chart.addSeries(LineSeries, {
        color: '#D4A843',
        lineWidth: 2,
        priceLineVisible: false,
      })
      series.setData(
        candles.map(c => ({ time: c.time as UTCTimestamp, value: c.close }))
      )
      seriesRef.current = series
    }

    chart.timeScale().fitContent()
  }, [candles, type])

  return <div ref={containerRef} className="w-full" />
}
