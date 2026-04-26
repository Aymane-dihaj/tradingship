import { describe, it, expect } from 'vitest'
import { calcRisk } from './calculator'

describe('calcRisk', () => {
  it('computes lot size and dollar risk correctly', () => {
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2350, sl: 2340 })
    expect(result!.dollarRisk).toBeCloseTo(100, 2)
    expect(result!.lotSize).toBeCloseTo(0.10, 2)
  })

  it('returns null when entry equals sl', () => {
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2350, sl: 2350 })
    expect(result).toBeNull()
  })

  it('works for SHORT direction (sl above entry)', () => {
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2340, sl: 2350 })
    expect(result!.dollarRisk).toBeCloseTo(100, 2)
    expect(result!.lotSize).toBeCloseTo(0.10, 2)
  })
})
