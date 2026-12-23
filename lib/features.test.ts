import { describe, it, expect } from 'vitest'
import { computeStats } from './stats'
import { dailyPnl, monthGrid, shiftMonth } from './calendar'
import { filterTrades, NO_FILTERS, toCsv } from './journal'
import type { Trade } from '../types'

let n = 0
function trade(date: string, pnl: number, extra: Partial<Trade> = {}): Trade {
  n++
  return {
    id: String(n), created_at: `2026-01-01T00:00:${String(n).padStart(2, '0')}Z`, date,
    direction: 'LONG', entry: 100, sl: 90, tp: 120, lot_size: 0.1, pnl, rr: 2, notes: null, ...extra,
  }
}

describe('computeStats', () => {
  it('computes every figure, whatever the input order', () => {
    // Equity: 100, 50, -50, 150. Largest drop is 150.
    const trades = [trade('2026-01-01', 100), trade('2026-01-02', -50), trade('2026-01-02', -100), trade('2026-01-03', 200)]
    const s = computeStats([...trades].reverse())
    expect(s.profitFactor).toBeCloseTo(2)
    expect(s.expectancy).toBeCloseTo(37.5)
    expect(s.avgWin).toBe(150)
    expect(s.avgLoss).toBe(75)
    expect(s.maxDrawdown).toBe(150)
    expect(s.streak).toEqual({ kind: 'win', count: 1 })
  })
  it('counts a losing start as drawdown and a streak', () => {
    const s = computeStats([trade('2026-01-01', -10), trade('2026-01-02', -20)])
    expect(s.maxDrawdown).toBe(30)
    expect(s.profitFactor).toBe(0)
    expect(s.streak).toEqual({ kind: 'loss', count: 2 })
  })
  it('handles empty and all-win journals', () => {
    expect(computeStats([])).toMatchObject({ profitFactor: null, expectancy: 0, maxDrawdown: 0 })
    expect(computeStats([trade('2026-01-01', 5)]).profitFactor).toBeNull()
  })
})

describe('calendar', () => {
  it('lays out months Monday first', () => {
    const feb = monthGrid('2026-02') // 1 Feb 2026 is a Sunday.
    expect(feb.indexOf('2026-02-01')).toBe(6)
    expect(feb.filter(Boolean)).toHaveLength(28)
    expect(monthGrid('2028-02').filter(Boolean)).toHaveLength(29)
    expect(feb.length % 7).toBe(0)
  })
  it('moves across years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })
  it('sums trades per day', () => {
    expect(dailyPnl([trade('2026-01-01', 5), trade('2026-01-01', -8)]).get('2026-01-01')).toEqual({ pnl: -3, count: 2 })
  })
})

describe('journal', () => {
  const a = trade('2026-01-01', 10, { notes: 'London Breakout' })
  const b = trade('2026-01-05', -5, { direction: 'SHORT' })
  const c = trade('2026-01-09', 0)
  const ids = (f: object) => filterTrades([a, b, c], { ...NO_FILTERS, ...f }).map(t => t.id)

  it('filters', () => {
    expect(ids({})).toEqual([a.id, b.id, c.id])
    expect(ids({ direction: 'SHORT' })).toEqual([b.id])
    expect(ids({ result: 'BE' })).toEqual([c.id])
    expect(ids({ from: '2026-01-05', to: '2026-01-09' })).toEqual([b.id, c.id])
    expect(ids({ search: ' breakout ' })).toEqual([a.id])
  })
  it('escapes CSV text and blocks formulas', () => {
    const csv = toCsv([trade('2026-01-01', -5, { notes: 'a, "b"' }), trade('2026-01-01', 1, { notes: '=1+1' })]).split('\r\n')
    expect(csv[0]).toBe('date,direction,entry,sl,tp,lot_size,pnl,rr,notes')
    expect(csv[1]).toBe('2026-01-01,LONG,100,90,120,0.1,-5,2,"a, ""b"""')
    expect(csv[2]).toMatch(/,'=1\+1$/)
  })
})
