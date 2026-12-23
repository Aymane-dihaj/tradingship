export type Outcome = 'TP' | 'SL' | 'BE' | 'MANUAL'

export interface TradeFormValues {
  direction: 'LONG' | 'SHORT'
  outcome: Outcome
  entry: string
  sl: string
  tp: string
  lot_size: string
  pnl: string
}

// P&L comes from the outcome, R:R from the planned levels.
// 1 lot XAUUSD = 100 oz, so a $1 move is $100 per lot.
export function deriveTrade(form: TradeFormValues): { pnl: string; rr: string } {
  const manual = form.outcome === 'MANUAL'
  const entry = parseFloat(form.entry)
  const sl = parseFloat(form.sl)
  const tp = parseFloat(form.tp)
  const lot = parseFloat(form.lot_size)
  if (![entry, sl, tp, lot].every(Number.isFinite)) {
    return { pnl: manual ? form.pnl : '', rr: '' }
  }

  const risk = Math.abs(entry - sl)
  const rr = (risk > 0 ? Math.abs(tp - entry) / risk : 0).toFixed(2)
  if (manual) return { pnl: form.pnl, rr }
  if (form.outcome === 'BE') return { pnl: '0.00', rr }

  const dir = form.direction === 'LONG' ? 1 : -1
  const exit = form.outcome === 'TP' ? tp : sl
  return { pnl: ((exit - entry) * dir * lot * 100).toFixed(2), rr }
}
