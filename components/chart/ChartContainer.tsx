'use client'
import { useEffect, useRef } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  LineStyle,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  type MouseEventParams,
  type Time,
} from 'lightweight-charts'
import { calcEMA } from '../../lib/indicators'
import type { ChartCandle, ChartType, IndicatorKey } from '../../types'

interface OhlcData { open: number; high: number; low: number; close: number }

interface ChartContainerProps {
  candles: ChartCandle[]
  type: ChartType
  activeIndicators: Set<IndicatorKey>
  onOhlcChange: (ohlc: OhlcData | null) => void
}

export function ChartContainer({ candles, type, activeIndicators, onOhlcChange }: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<SeriesType> | null>(null)
  const emaSeriesRef = useRef<ISeriesApi<SeriesType>[]>([])
  const onOhlcChangeRef = useRef(onOhlcChange)
  onOhlcChangeRef.current = onOhlcChange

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
      emaSeriesRef.current = []
    }
  }, [])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return

    if (seriesRef.current) chart.removeSeries(seriesRef.current)

    let series: ISeriesApi<SeriesType>

    if (type === 'candlestick') {
      const s = chart.addSeries(CandlestickSeries, {
        upColor: '#22C55E',
        downColor: '#EF4444',
        borderUpColor: '#22C55E',
        borderDownColor: '#EF4444',
        wickUpColor: '#22C55E',
        wickDownColor: '#EF4444',
      })
      s.setData(
        candles.map(c => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      )
      series = s
    } else {
      const s = chart.addSeries(LineSeries, {
        color: '#D4A843',
        lineWidth: 2,
        priceLineVisible: false,
      })
      s.setData(candles.map(c => ({ time: c.time as UTCTimestamp, value: c.close })))
      series = s
    }

    seriesRef.current = series

    series.createPriceLine({
      price: candles[candles.length - 1].close,
      color: '#D4A843',
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: '',
    })

    chart.timeScale().fitContent()

    const handler = (param: MouseEventParams<Time>) => {
      if (!param.time) { onOhlcChangeRef.current(null); return }
      const data = param.seriesData.get(series)
      if (!data) { onOhlcChangeRef.current(null); return }

      if (type === 'candlestick') {
        const bar = data as { open: number; high: number; low: number; close: number }
        onOhlcChangeRef.current({ open: bar.open, high: bar.high, low: bar.low, close: bar.close })
      } else {
        const bar = data as { value: number }
        onOhlcChangeRef.current({ open: bar.value, high: bar.value, low: bar.value, close: bar.value })
      }
    }
    chart.subscribeCrosshairMove(handler)

    return () => { chart.unsubscribeCrosshairMove(handler) }
  }, [candles, type])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || candles.length === 0) return

    emaSeriesRef.current.forEach(s => { try { chart.removeSeries(s) } catch {} })
    emaSeriesRef.current = []

    if (!activeIndicators.has('ema21')) return

    const emaValues = calcEMA(candles.map(c => c.close), 21)
    const data = candles
      .map((c, i) => emaValues[i] !== null ? { time: c.time as UTCTimestamp, value: emaValues[i]! } : null)
      .filter((v): v is { time: UTCTimestamp; value: number } => v !== null)

    const s = chart.addSeries(LineSeries, {
      color: '#D4A843',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    })
    s.setData(data)
    emaSeriesRef.current.push(s)
  }, [candles, activeIndicators])

  return <div ref={containerRef} className="w-full" />
}
