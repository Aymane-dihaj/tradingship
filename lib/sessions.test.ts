import { describe, it, expect } from 'vitest'
import { DISPLAY_TZ, isWeekend, minutesIn, sessionWindow } from './sessions'

// Expected values are in UTC, so they do not depend on the Morocco offset
// in the installed time zone data.
function utcOpen(timeZone: string, iso: string): number {
  const now = new Date(iso)
  const utc = now.getUTCHours() * 60 + now.getUTCMinutes()
  return sessionWindow(timeZone, now).openMin - (minutesIn(DISPLAY_TZ, now) - utc)
}

describe('sessionWindow', () => {
  it('follows winter and summer time', () => {
    expect(utcOpen('Europe/London', '2026-01-14T12:00:00Z')).toBe(8 * 60)
    expect(utcOpen('Europe/London', '2026-07-15T12:00:00Z')).toBe(7 * 60)
    expect(utcOpen('America/New_York', '2026-01-14T12:00:00Z')).toBe(13 * 60)
    expect(utcOpen('America/New_York', '2026-07-15T12:00:00Z')).toBe(12 * 60)
  })

  it('does not depend on the time of day', () => {
    for (let h = 0; h < 24; h++) {
      const iso = `2026-01-14T${String(h).padStart(2, '0')}:30:00Z`
      const w = sessionWindow('America/New_York', new Date(iso))
      expect(w).toEqual(sessionWindow('America/New_York', new Date('2026-01-14T12:00:00Z')))
    }
  })
})

describe('isWeekend', () => {
  it('closes Saturday and Sunday', () => {
    expect(isWeekend(new Date('2026-01-17T12:00:00Z'))).toBe(true)
    expect(isWeekend(new Date('2026-01-14T12:00:00Z'))).toBe(false)
  })
})
