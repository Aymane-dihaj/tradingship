'use client'
import { useState, useEffect } from 'react'
import React from 'react'

interface Session {
  name: string
  openMin: number
  closeMin: number
  color: string
}

// Forex sessions in Morocco time (UTC+1)
// Sydney  22:00-07:00 UTC -> 23:00-08:00
// Tokyo   00:00-09:00 UTC -> 01:00-10:00
// London  08:00-17:00 UTC -> 09:00-18:00
// New York 13:00-22:00 UTC -> 14:00-23:00
const SESSIONS: Session[] = [
  { name: 'Sydney',   openMin: 23 * 60, closeMin: 8 * 60,  color: '#3B82F6' },
  { name: 'Tokyo',    openMin: 1 * 60,  closeMin: 10 * 60, color: '#F59E0B' },
  { name: 'London',   openMin: 9 * 60,  closeMin: 18 * 60, color: '#D4A843' },
  { name: 'New York', openMin: 14 * 60, closeMin: 23 * 60, color: '#22C55E' },
]

const TOTAL_MINS = 1440

function getMoroccoMinutes(): number {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(new Date())
  const h = parseInt(parts.find(p => p.type === 'hour')?.value ?? '0')
  const m = parseInt(parts.find(p => p.type === 'minute')?.value ?? '0')
  return h * 60 + m
}

function getMoroccoTimeStr(): string {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'Africa/Casablanca',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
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

function fmtMin(min: number): string {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function MarketSessions() {
  const [currentMin, setCurrentMin] = useState(getMoroccoMinutes)
  const [timeStr, setTimeStr] = useState(getMoroccoTimeStr)
  const [dateStr, setDateStr] = useState(getMoroccoDateStr)

  useEffect(() => {
    const id = setInterval(() => {
      setCurrentMin(getMoroccoMinutes())
      setTimeStr(getMoroccoTimeStr())
      setDateStr(getMoroccoDateStr())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] mt-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest">
          Market Sessions
        </p>
        <span className="font-['JetBrains_Mono',monospace] text-[12px] text-[#888]">
          {timeStr} <span className="text-[#555]">{dateStr}</span>
        </span>
      </div>

      {/* Session name labels above bar */}
      <div className="relative h-4 mb-1">
        {SESSIONS.map(s => {
          const wraps = s.openMin > s.closeMin
          const midMin = wraps
            ? ((s.openMin + TOTAL_MINS + s.closeMin) / 2) % TOTAL_MINS
            : (s.openMin + s.closeMin) / 2
          return (
            <span
              key={s.name}
              className="absolute text-[10px] font-medium -translate-x-1/2"
              style={{ left: `${(midMin / TOTAL_MINS) * 100}%`, color: s.color }}
            >
              {s.name}
            </span>
          )
        })}
      </div>

      {/* 24h timeline bar */}
      <div className="relative h-8 bg-[#1E1E1E] rounded-md overflow-hidden">
        {SESSIONS.map(s => {
          const open = isOpen(s, currentMin)
          const opacity = open ? 0.65 : 0.2
          const wraps = s.openMin > s.closeMin

          if (wraps) {
            return (
              <React.Fragment key={s.name}>
                <div
                  className="absolute top-0 h-full"
                  style={{
                    left: `${(s.openMin / TOTAL_MINS) * 100}%`,
                    width: `${((TOTAL_MINS - s.openMin) / TOTAL_MINS) * 100}%`,
                    background: s.color,
                    opacity,
                  }}
                />
                <div
                  className="absolute top-0 h-full"
                  style={{
                    left: 0,
                    width: `${(s.closeMin / TOTAL_MINS) * 100}%`,
                    background: s.color,
                    opacity,
                  }}
                />
              </React.Fragment>
            )
          }

          return (
            <div
              key={s.name}
              className="absolute top-0 h-full"
              style={{
                left: `${(s.openMin / TOTAL_MINS) * 100}%`,
                width: `${((s.closeMin - s.openMin) / TOTAL_MINS) * 100}%`,
                background: s.color,
                opacity,
              }}
            />
          )
        })}

        {/* Now cursor */}
        <div
          className="absolute top-0 h-full w-[2px] bg-[#F0F0F0] opacity-90 z-10"
          style={{ left: `${(currentMin / TOTAL_MINS) * 100}%` }}
        />
      </div>

      {/* Hour labels */}
      <div className="relative h-4 mt-1 mb-4">
        {[0, 6, 12, 18, 24].map((h, i) => (
          <span
            key={h}
            className="absolute text-[10px] text-[#555] -translate-x-1/2"
            style={{ left: `${(i / 4) * 100}%` }}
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
              className="flex items-center justify-between py-[7px] border-b border-[#222] last:border-0"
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
      </div>
    </div>
  )
}
