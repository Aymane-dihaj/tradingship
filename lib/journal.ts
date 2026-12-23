import type { Trade } from '../types'

export interface TradeFilters {
  direction: 'ALL' | Trade['direction']
  result: 'ALL' | 'WIN' | 'LOSS' | 'BE'
  from: string
  to: string
  search: string
}

export const NO_FILTERS: TradeFilters = { direction: 'ALL', result: 'ALL', from: '', to: '', search: '' }

export function filterTrades(trades: Trade[], f: TradeFilters): Trade[] {
  const search = f.search.trim().toLowerCase()
  return trades.filter(t => {
    const pnl = Number(t.pnl)
    const result = pnl > 0 ? 'WIN' : pnl < 0 ? 'LOSS' : 'BE'
    return (f.direction === 'ALL' || t.direction === f.direction)
      && (f.result === 'ALL' || result === f.result)
      && (!f.from || t.date >= f.from)
      && (!f.to || t.date <= f.to)
      && (!search || (t.notes ?? '').toLowerCase().includes(search))
  })
}

const COLUMNS = ['date', 'direction', 'entry', 'sl', 'tp', 'lot_size', 'pnl', 'rr', 'notes'] as const

function csvText(value: string): string {
  // A leading = + - @ would run as a formula in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

export function toCsv(trades: Trade[]): string {
  const rows = trades.map(t => COLUMNS.map(c =>
    c === 'notes' ? csvText(t.notes ?? '') : String(t[c])).join(','))
  return [COLUMNS.join(','), ...rows].join('\r\n')
}
