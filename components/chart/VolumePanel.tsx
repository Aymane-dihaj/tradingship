import type { ChartCandle } from '../../types'

export function VolumePanel({ candles }: { candles: ChartCandle[] }) {
  const maxVol = Math.max(...candles.map(c => c.volume ?? 0))

  if (maxVol === 0) {
    return (
      <div className="h-[80px] flex items-center justify-center text-[11px] text-[#555]">
        No volume data
      </div>
    )
  }

  const w = candles.length
  return (
    <div>
      <span className="text-[10px] text-[#555]">Volume</span>
      <svg viewBox={`0 0 ${w} 100`} preserveAspectRatio="none" className="w-full h-[72px] block">
        {candles.map((c, i) => {
          const h = ((c.volume ?? 0) / maxVol) * 60
          const fill = c.close >= c.open ? '#22C55E33' : '#EF444433'
          return <rect key={i} x={i + 0.1} y={100 - h} width={0.8} height={h} fill={fill} />
        })}
      </svg>
    </div>
  )
}
