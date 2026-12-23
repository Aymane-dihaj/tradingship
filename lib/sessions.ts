export const DISPLAY_TZ = 'Africa/Casablanca'

export interface SessionWindow { openMin: number; closeMin: number }

// Each session runs 08:00 to 17:00 in its own city.
const LOCAL_OPEN = 8 * 60
const LOCAL_CLOSE = 17 * 60

export function minutesIn(timeZone: string, now: Date): number {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone, hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0)
  return get('hour') * 60 + get('minute')
}

// Converts to Morocco time using live offsets, so clock changes stay correct.
export function sessionWindow(timeZone: string, now: Date): SessionWindow {
  let shift = minutesIn(DISPLAY_TZ, now) - minutesIn(timeZone, now)
  if (shift > 720) shift -= 1440
  if (shift < -720) shift += 1440
  return { openMin: LOCAL_OPEN + shift, closeMin: LOCAL_CLOSE + shift }
}

export function isWeekend(now: Date): boolean {
  const day = new Intl.DateTimeFormat('en', { timeZone: DISPLAY_TZ, weekday: 'short' }).format(now)
  return day === 'Sat' || day === 'Sun'
}
