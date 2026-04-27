import { calcRSI } from '../../lib/indicators'
import type { ChartCandle } from '../../types'

export function RsiPanel({ candles }: { candles: ChartCandle[] }) {
  const rsiValues = calcRSI(candles.map(c => c.close), 14)
  const w = candles.length

  const points = rsiValues
    .map((v, i) => v !== null ? `${i},${100 - v}` : null)
    .filter((p): p is string => p !== null)

  if (!points.length) return null

  const path = `M ${points.join(' L ')}`

  return (
    <div className="relative h-[80px]">
      <span className="absolute left-0 top-0 text-[10px] text-[#555]">RSI 14</span>
      <svg viewBox={`0 0 ${w} 100`} preserveAspectRatio="none" className="w-full h-full block">
        <line x1={0} y1={30} x2={w} y2={30} stroke="#EF444466" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <line x1={0} y1={70} x2={w} y2={70} stroke="#22C55E66" strokeWidth={1} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <path d={path} fill="none" stroke="#888888" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute right-1 text-[10px] text-[#EF4444]" style={{ top: '28%' }}>70</span>
      <span className="absolute right-1 text-[10px] text-[#22C55E]" style={{ top: '68%' }}>30</span>
    </div>
  )
}
