import { describe, it, expect } from 'vitest'
import { deriveTrade, type TradeFormValues } from './trade-form'

const long: TradeFormValues = {
  direction: 'LONG', outcome: 'TP',
  entry: '2300', sl: '2290', tp: '2320', lot_size: '0.10', pnl: '',
}
const short: TradeFormValues = { ...long, direction: 'SHORT', sl: '2310', tp: '2280' }

describe('deriveTrade', () => {
  it('computes wins and losses in both directions', () => {
    expect(deriveTrade(long)).toEqual({ pnl: '200.00', rr: '2.00' })
    expect(deriveTrade({ ...long, outcome: 'SL' }).pnl).toBe('-100.00')
    expect(deriveTrade(short)).toEqual({ pnl: '200.00', rr: '2.00' })
    expect(deriveTrade({ ...short, outcome: 'SL' }).pnl).toBe('-100.00')
  })

  it('handles breakeven and manual P&L', () => {
    expect(deriveTrade({ ...long, outcome: 'BE' }).pnl).toBe('0.00')
    expect(deriveTrade({ ...long, outcome: 'MANUAL', pnl: '42' })).toEqual({ pnl: '42', rr: '2.00' })
  })

  it('stays empty until every level is filled', () => {
    expect(deriveTrade({ ...long, tp: '' })).toEqual({ pnl: '', rr: '' })
  })
})
