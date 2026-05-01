'use client'
import { useState, useEffect } from 'react'

interface Session {
  name: string
  openMin: number
  closeMin: number
  color: string
  label: string
}

// Only London and New York — the two sessions that drive XAUUSD volatility.
// All times in Morocco time (UTC+1 / Africa/Casablanca).
// London  08:00-17:00 UTC -> 09:00-18:00 Morocco
// New York 13:00-22:00 UTC -> 14:00-23:00 Morocco
// Overlap: 14:00-18:00 Morocco (London/NY overlap — peak gold volatility)
const SESSIONS: Session[] = [
  { name: 'London',   label: 'LON', openMin: 9 * 60,  closeMin: 18 * 60, color: '#D4A843' },
  { name: 'New York', label: 'NY',  openMin: 14 * 60, closeMin: 23 * 60, color: '#22C55E' },
]

const OVERLAP = { openMin: 14 * 60, closeMin: 18 * 60 }
const TOTAL_MINS = 1440

function getMoroccoMinutes(): number {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const h = parseInt(parts.find(p => p.type === 'hour')?.value ?? '0')
  const m = parseInt(parts.find(p => p.type === 'minute')?.value ?? '0')
  return (h % 24) * 60 + m
}

function getMoroccoTimeStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(new Date())
}

function getMoroccoDateStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date())
}

function isOpen(session: Session, currentMin: number): boolean {
  if (session.openMin < session.closeMin) {
    return currentMin >= session.openMin && currentMin < session.closeMin
  }
  return currentMin >= session.openMin || currentMin < session.closeMin
}

function isOverlap(currentMin: number): boolean {
  return currentMin >= OVERLAP.openMin && currentMin < OVERLAP.closeMin
}

function fmtMin(min: number): string {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const HOUR_LABELS = [
  { h: 0,  pct: 0 },
  { h: 6,  pct: 25 },
  { h: 12, pct: 50 },
  { h: 18, pct: 75 },
]

export function MarketSessions() {
  const [mounted, setMounted] = useState(false)
  const [currentMin, setCurrentMin] = useState(0)
  const [timeStr, setTimeStr] = useState('')
  const [dateStr, setDateStr] = useState('')

  useEffect(() => {
    setMounted(true)
    setCurrentMin(getMoroccoMinutes())
    setTimeStr(getMoroccoTimeStr())
    setDateStr(getMoroccoDateStr())
    const id = setInterval(() => {
      setCurrentMin(getMoroccoMinutes())
      setTimeStr(getMoroccoTimeStr())
      setDateStr(getMoroccoDateStr())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const overlapActive = isOverlap(currentMin)

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] mt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">
          Market Sessions
        </p>
        <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#888]" suppressHydrationWarning>
          {mounted ? <>{timeStr} <span className="text-[#555]">{dateStr}</span></> : null}
        </span>
      </div>

      {/* Session name labels above bar */}
      <div className="relative h-4 mb-1">
        {SESSIONS.map(s => {
          const mid = (s.openMin + s.closeMin) / 2
          return (
            <span
              key={s.name}
              className="absolute text-[10px] font-medium -translate-x-1/2"
              style={{ left: `${(mid / TOTAL_MINS) * 100}%`, color: s.color }}
            >
              {s.name}
            </span>
          )
        })}
        <span
          className="absolute text-[10px] font-medium -translate-x-1/2"
          style={{
            left: `${((OVERLAP.openMin + OVERLAP.closeMin) / 2 / TOTAL_MINS) * 100}%`,
            color: overlapActive ? '#F0F0F0' : '#555',
          }}
        >
          overlap
        </span>
      </div>

      {/* 24h timeline bar */}
      <div className="relative h-8 bg-[#1E1E1E] rounded-md overflow-hidden">
        {/* Session segments */}
        {SESSIONS.map(s => (
          <div
            key={s.name}
            className="absolute top-0 h-full"
            style={{
              left: `${(s.openMin / TOTAL_MINS) * 100}%`,
              width: `${((s.closeMin - s.openMin) / TOTAL_MINS) * 100}%`,
              background: s.color,
              opacity: isOpen(s, currentMin) ? 0.55 : 0.15,
            }}
          />
        ))}

        {/* London/NY overlap highlight */}
        <div
          className="absolute top-0 h-full"
          style={{
            left: `${(OVERLAP.openMin / TOTAL_MINS) * 100}%`,
            width: `${((OVERLAP.closeMin - OVERLAP.openMin) / TOTAL_MINS) * 100}%`,
            background: '#F0F0F0',
            opacity: overlapActive ? 0.18 : 0.06,
          }}
        />

        {/* Now cursor */}
        <div
          className="absolute top-0 h-full w-[2px] bg-[#F0F0F0] opacity-90 z-10"
          style={{ left: `${(currentMin / TOTAL_MINS) * 100}%` }}
        />
      </div>

      {/* Hour labels — skip edges to avoid clip */}
      <div className="relative h-4 mt-1 mb-4">
        {HOUR_LABELS.map(({ h, pct }) => (
          <span
            key={h}
            className="absolute text-[10px] text-[#555]"
            style={{
              left: `${pct}%`,
              transform: pct === 0 ? 'none' : 'translateX(-50%)',
            }}
          >
            {String(h).padStart(2, '0')}:00
          </span>
        ))}
      </div>

      {/* Session rows */}
      <div>
        {SESSIONS.map(s => {
          const open = isOpen(s, currentMin)
          return (
            <div
              key={s.name}
              className="flex items-center justify-between py-[7px] border-b border-[#222]"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span className="text-[12px] font-medium text-[#F0F0F0] uppercase">{s.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#555]">
                  {fmtMin(s.openMin)} – {fmtMin(s.closeMin)}
                </span>
                <span
                  className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
                  style={{
                    color: open ? '#22C55E' : '#555',
                    background: open ? '#0F2A1A' : '#1E1E1E',
                  }}
                >
                  {open ? 'OPEN' : 'CLOSED'}
                </span>
              </div>
            </div>
          )
        })}

        {/* London/NY overlap row */}
        <div className="flex items-center justify-between py-[7px]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-[#F0F0F0] opacity-40" />
            <span className="text-[12px] font-medium text-[#888] uppercase">LON / NY Overlap</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#555]">
              {fmtMin(OVERLAP.openMin)} – {fmtMin(OVERLAP.closeMin)}
            </span>
            <span
              className="text-[10px] font-medium px-[7px] py-[2px] rounded-[4px]"
              style={{
                color: overlapActive ? '#F5C842' : '#555',
                background: overlapActive ? '#1A1500' : '#1E1E1E',
              }}
            >
              {overlapActive ? 'PEAK' : 'WAITING'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
