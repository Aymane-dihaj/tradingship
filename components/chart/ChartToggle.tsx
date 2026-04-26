'use client'
import type { ChartType } from '../../types'

interface ChartToggleProps {
  value: ChartType
  onChange: (v: ChartType) => void
}

export function ChartToggle({ value, onChange }: ChartToggleProps) {
  return (
    <div className="flex rounded-md overflow-hidden border border-[#2A2A2A]">
      {(['candlestick', 'line'] as ChartType[]).map(type => (
        <button
          key={type}
          onClick={() => onChange(type)}
          className="px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer"
          style={{
            background: value === type ? '#D4A843' : 'transparent',
            color: value === type ? '#0A0800' : '#888',
          }}
        >
          {type === 'candlestick' ? 'Candles' : 'Line'}
        </button>
      ))}
    </div>
  )
}
