'use client'
import type { IndicatorKey } from '../../types'

const INDICATORS: { key: IndicatorKey; label: string }[] = [
  { key: 'ema21',  label: 'EMA 21' },
  { key: 'volume', label: 'Volume' },
  { key: 'rsi',    label: 'RSI' },
]

interface IndicatorToggleProps {
  active: Set<IndicatorKey>
  onChange: (key: IndicatorKey) => void
}

export function IndicatorToggle({ active, onChange }: IndicatorToggleProps) {
  return (
    <div className="flex gap-1 flex-wrap">
      {INDICATORS.map(({ key, label }) => {
        const on = active.has(key)
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="px-2 py-1 text-[11px] rounded border transition-colors cursor-pointer"
            style={{
              borderColor: on ? '#D4A843' : '#2A2A2A',
              color: on ? '#D4A843' : '#555',
              background: on ? '#1A1500' : 'transparent',
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
