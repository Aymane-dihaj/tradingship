'use client'
import { useSyncExternalStore } from 'react'
import { DISPLAY_TZ, isWeekend, minutesIn, sessionWindow, type SessionWindow } from '../../lib/sessions'

interface Session extends SessionWindow {
  name: string
  color: string
}

// Only London and New York, the two sessions that drive XAUUSD volatility.
const CITIES = [
  { name: 'London',   timeZone: 'Europe/London',    color: '#D4A843' },
  { name: 'New York', timeZone: 'America/New_York', color: '#22C55E' },
]

const TOTAL_MINS = 1440

function getMoroccoTimeStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: DISPLAY_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(new Date())
}

function getMoroccoDateStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: DISPLAY_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date())
}

function subscribeToClock(onTick: () => void): () => void {
  const id = setInterval(onTick, 1000)
  return () => clearInterval(id)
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
  // Null until mounted, so server and client markup match.
  const now = useSyncExternalStore(subscribeToClock, getMoroccoTimeStr, () => null)
  const mounted = now !== null
  const timeStr = now ?? ''
  const dateStr = mounted ? getMoroccoDateStr() : ''
  const date = new Date()
  const currentMin = mounted ? minutesIn(DISPLAY_TZ, date) : 0
  const closed = !mounted || isWeekend(date)

  const sessions: Session[] = CITIES.map(c => ({ ...c, ...sessionWindow(c.timeZone, date) }))
  const overlap: SessionWindow = {
    openMin: Math.max(...sessions.map(s => s.openMin)),
    closeMin: Math.min(...sessions.map(s => s.closeMin)),
  }
  const isOpen = (w: SessionWindow) => !closed && currentMin >= w.openMin && currentMin < w.closeMin
  const overlapActive = isOpen(overlap)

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
        {sessions.map(s => {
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
          className="hidden sm:inline absolute text-[10px] font-medium -translate-x-1/2"
          style={{
            left: `${((overlap.openMin + overlap.closeMin) / 2 / TOTAL_MINS) * 100}%`,
            color: overlapActive ? '#F0F0F0' : '#555',
          }}
        >
          overlap
        </span>
      </div>

      {/* 24h timeline bar */}
      <div className="relative h-8 bg-[#1E1E1E] rounded-md overflow-hidden">
        {/* Session segments */}
        {sessions.map(s => (
          <div
            key={s.name}
            className="absolute top-0 h-full"
            style={{
              left: `${(s.openMin / TOTAL_MINS) * 100}%`,
              width: `${((s.closeMin - s.openMin) / TOTAL_MINS) * 100}%`,
              background: s.color,
              opacity: isOpen(s) ? 0.55 : 0.15,
            }}
          />
        ))}

        {/* London/NY overlap highlight */}
        <div
          className="absolute top-0 h-full"
          style={{
            left: `${(overlap.openMin / TOTAL_MINS) * 100}%`,
            width: `${((overlap.closeMin - overlap.openMin) / TOTAL_MINS) * 100}%`,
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
        {sessions.map(s => {
          const open = isOpen(s)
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
              {fmtMin(overlap.openMin)} – {fmtMin(overlap.closeMin)}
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
