interface CalcInput {
  balance: number
  riskPct: number
  entry: number
  sl: number
}

export interface CalcResult {
  lotSize: number
  dollarRisk: number
}

export function calcRisk(input: CalcInput): CalcResult | null {
  const { balance, riskPct, entry, sl } = input
  const pipDistance = Math.abs(entry - sl)
  if (pipDistance === 0) return null
  const dollarRisk = balance * (riskPct / 100)
  const lotSize = dollarRisk / (pipDistance * 100)
  return { dollarRisk, lotSize }
  
}
