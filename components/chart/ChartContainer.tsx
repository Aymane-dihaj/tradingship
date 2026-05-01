'use client'
import { useEffect, useMemo, useRef } from 'react'
import {
  init,
  dispose,
  ActionType,
  CandleType,
  LineType,
  PolygonType,
  TooltipShowRule,
  type Chart,
  type KLineData,
  type Styles,
  type DeepPartial,
} from 'klinecharts'
import type { ChartCandle, ChartType, IndicatorKey } from '../../types'

interface OhlcData { open: number; high: number; low: number; close: number }

interface ChartContainerProps {
  candles: ChartCandle[]
  type: ChartType
  activeIndicators: Set<IndicatorKey>
  onOhlcChange: (ohlc: OhlcData | null) => void
  livePrice?: number | null
}

const HEIGHT = 420

const STYLES: DeepPartial<Styles> = {
  grid: {
    horizontal: { color: '#1E1E1E', style: LineType.Dashed, dashedValue: [2, 2] },
    vertical: { color: '#1E1E1E', style: LineType.Dashed, dashedValue: [2, 2] },
  },
  candle: {
    bar: {
      upColor: '#22C55E', downColor: '#EF4444',
      upBorderColor: '#22C55E', downBorderColor: '#EF4444',
      upWickColor: '#22C55E', downWickColor: '#EF4444',
    },
    area: {
      lineSize: 2,
      lineColor: '#D4A843',
      smooth: false,
      value: 'close',
      backgroundColor: [
        { offset: 0, color: 'rgba(212, 168, 67, 0.0)' },
        { offset: 1, color: 'rgba(212, 168, 67, 0.20)' },
      ],
      point: { show: false },
    },
    priceMark: {
      high: { color: '#555555', textSize: 10 },
      low: { color: '#555555', textSize: 10 },
      last: {
        show: true,
        upColor: '#22C55E',
        downColor: '#EF4444',
        noChangeColor: '#888888',
        line: { show: true, style: LineType.Dashed, dashedValue: [4, 4], size: 1 },
        text: {
          show: true,
          style: PolygonType.Fill,
          color: '#0A0800',
          size: 11,
          family: "'JetBrains Mono', monospace",
          weight: '500',
          paddingLeft: 6, paddingRight: 6, paddingTop: 3, paddingBottom: 3,
          borderRadius: 3,
        },
      },
    },
    tooltip: { showRule: TooltipShowRule.None },
  },
  indicator: {
    tooltip: { showRule: TooltipShowRule.None },
    lines: [{ color: '#D4A843' }, { color: '#3B82F6' }, { color: '#F59E0B' }],
  },
  xAxis: {
    axisLine: { color: '#2A2A2A' },
    tickLine: { color: '#2A2A2A' },
    tickText: { color: '#555555', size: 11, family: "'JetBrains Mono', monospace" },
  },
  yAxis: {
    axisLine: { color: '#2A2A2A' },
    tickLine: { color: '#2A2A2A' },
    tickText: { color: '#555555', size: 11, family: "'JetBrains Mono', monospace" },
  },
  separator: { color: '#222222' },
  crosshair: {
    horizontal: {
      line: { color: '#2A2A2A', style: LineType.Dashed, dashedValue: [4, 2], size: 1 },
      text: {
        backgroundColor: '#1A1500',
        color: '#D4A843',
        borderColor: '#3A2E00',
        family: "'JetBrains Mono', monospace",
      },
    },
    vertical: {
      line: { color: '#2A2A2A', style: LineType.Dashed, dashedValue: [4, 2], size: 1 },
      text: {
        backgroundColor: '#1A1500',
        color: '#D4A843',
        borderColor: '#3A2E00',
        family: "'JetBrains Mono', monospace",
      },
    },
  },
}

export function ChartContainer({
  candles,
  type,
  activeIndicators,
  onOhlcChange,
  livePrice,
}: ChartContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<Chart | null>(null)
  const onOhlcRef = useRef(onOhlcChange)
  useEffect(() => { onOhlcRef.current = onOhlcChange }, [onOhlcChange])

  // Build deterministic, sorted, deduped data once.
  const klineData = useMemo<KLineData[]>(() => {
    if (candles.length === 0) return []
    const sorted = [...candles].sort((a, b) => a.time - b.time)
    const out: KLineData[] = []
    let prevTs = -1
    for (const c of sorted) {
      const ts = c.time * 1000
      const bar = {
        timestamp: ts,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume ?? 0,
      }
      if (ts === prevTs) out[out.length - 1] = bar
      else { out.push(bar); prevTs = ts }
    }
    return out
  }, [candles])

  // Init / dispose chart.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const chart = init(el, {
      styles: STYLES,
      locale: 'en-US',
    })
    if (!chart) return
    chartRef.current = chart
    chart.setPriceVolumePrecision(2, 0)

    chart.subscribeAction(ActionType.OnCrosshairChange, (data: { kLineData?: KLineData } | null | undefined) => {
      const k = data?.kLineData
      if (!k) { onOhlcRef.current(null); return }
      onOhlcRef.current({ open: k.open, high: k.high, low: k.low, close: k.close })
    })

    return () => {
      dispose(el)
      chartRef.current = null
    }
  }, [])

  // Push data when candles change.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || klineData.length === 0) return
    chart.applyNewData(klineData)
  }, [klineData])

  // Switch candle / area mode.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    chart.setStyles({
      candle: { type: type === 'candlestick' ? CandleType.CandleSolid : CandleType.Area },
    })
  }, [type])

  // EMA21 indicator toggle.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    if (activeIndicators.has('ema21')) {
      chart.createIndicator(
        { name: 'EMA', calcParams: [21], shortName: 'EMA21' },
        true,
        { id: 'candle_pane' },
      )
    } else {
      chart.removeIndicator('candle_pane', 'EMA')
    }
  }, [activeIndicators])

  // Live tick: extend the last bar with the spot price.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || livePrice == null || klineData.length === 0) return
    const last = klineData[klineData.length - 1]
    chart.updateData({
      timestamp: last.timestamp,
      open: last.open,
      high: Math.max(last.high, livePrice),
      low: Math.min(last.low, livePrice),
      close: livePrice,
      volume: last.volume,
    })
  }, [livePrice, klineData])

  return <div ref={containerRef} style={{ width: '100%', height: HEIGHT }} />
}
