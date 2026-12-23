import type { Trade } from '../types'

export interface DayPnl { pnl: number; count: number }

export function dailyPnl(trades: Trade[]): Map<string, DayPnl> {
  const days = new Map<string, DayPnl>()
  for (const t of trades) {
    const day = days.get(t.date) ?? { pnl: 0, count: 0 }
    days.set(t.date, { pnl: day.pnl + Number(t.pnl), count: day.count + 1 })
  }
  return days
}

// Months are 'YYYY-MM' strings, so no time zone can shift a day.
export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7)
}

// Dates of the month, Monday first, padded with null.
export function monthGrid(month: string): (string | null)[] {
  const [y, m] = month.split('-').map(Number)
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells: (string | null)[] = Array(lead).fill(null)
  for (let d = 1; d <= length; d++) cells.push(`${month}-${String(d).padStart(2, '0')}`)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}
