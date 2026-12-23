interface CalcInput {
  balance: number
  riskPct: number
  entry: number
  sl: number
  tp?: number
}

export interface CalcResult {
  lotSize: number
  dollarRisk: number
  reward: number | null
  rr: number | null
}

const OZ_PER_LOT = 100

// Returns null when entry equals stop loss.
export function calcRisk({ balance, riskPct, entry, sl, tp }: CalcInput): CalcResult | null {
  const distance = Math.abs(entry - sl)
  if (distance === 0) return null
  const exact = (balance * (riskPct / 100)) / (distance * OZ_PER_LOT)
  // Round down to 0.01 lots. Rounding up would risk more than requested.
  const lotSize = Math.floor(exact * 100 + 1e-6) / 100
  const target = tp === undefined ? null : Math.abs(tp - entry)
  return {
    lotSize,
    dollarRisk: lotSize * distance * OZ_PER_LOT,
    reward: target === null ? null : lotSize * target * OZ_PER_LOT,
    rr: target === null ? null : target / distance,
  }
}

export function validateCalc({ balance, riskPct, entry, sl, tp }: CalcInput): string | null {
  if (![balance, riskPct, entry, sl].every(n => Number.isFinite(n) && n > 0)) {
    return 'Fill in balance, risk, entry and stop loss with numbers above zero.'
  }
  if (riskPct > 100) return 'Risk cannot be more than 100%.'
  if (entry === sl) return 'Entry and stop loss cannot be the same price.'
  if (tp !== undefined && (!Number.isFinite(tp) || (tp - entry) * (entry - sl) <= 0)) {
    return 'Take profit must be on the other side of entry from the stop loss.'
  }
  return null
}
