'use client'
import type { Timeframe } from '../../types'

const TIMEFRAMES: { value: Timeframe; label: string }[] = [
  { value: '1min',  label: '1m' },
  { value: '5min',  label: '5m' },
  { value: '15min', label: '15m' },
  { value: '1h',    label: '1h' },
  { value: '4h',    label: '4h' },
  { value: '1day',  label: '1D' },
]

interface TimeframeSelectorProps {
  value: Timeframe
  onChange: (v: Timeframe) => void
}

export function TimeframeSelector({ value, onChange }: TimeframeSelectorProps) {
  return (
    <div className="flex gap-1">
      {TIMEFRAMES.map(tf => (
        <button
          key={tf.value}
          onClick={() => onChange(tf.value)}
          className="px-2 py-1 text-[12px] rounded transition-colors cursor-pointer"
          style={{
            color: value === tf.value ? '#D4A843' : '#555',
            background: value === tf.value ? '#1A1500' : 'transparent',
          }}
        >
          {tf.label}
        </button>
      ))}
    </div>
  )
}
