import { describe, it, expect } from 'vitest'
import { calcRisk, validateCalc } from './calculator'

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

describe('calcRisk rounding and target', () => {
  it('never risks more than requested', () => {
    // Exact size is 0.0166 lots. Rounding to 0.02 would risk $120.
    const result = calcRisk({ balance: 10000, riskPct: 1, entry: 2400, sl: 2340 })!
    expect(result.lotSize).toBe(0.01)
    expect(result.dollarRisk).toBeCloseTo(60, 2)
  })

  it('keeps exact lot sizes despite float error', () => {
    for (let lots = 1; lots <= 300; lots++) {
      const r = calcRisk({ balance: lots * 1000, riskPct: 1, entry: 2350.1, sl: 2340.1 })!
      expect(r.lotSize).toBeCloseTo(lots / 100, 8)
    }
  })

  it('computes reward from take profit', () => {
    const r = calcRisk({ balance: 10000, riskPct: 1, entry: 2350, sl: 2340, tp: 2370 })!
    expect(r.reward).toBeCloseTo(200, 2)
    expect(r.rr).toBeCloseTo(2, 5)
  })
})

describe('validateCalc', () => {
  const ok = { balance: 10000, riskPct: 1, entry: 2350, sl: 2340 }
  it('accepts valid long and short setups', () => {
    expect(validateCalc(ok)).toBeNull()
    expect(validateCalc({ ...ok, tp: 2370 })).toBeNull()
    expect(validateCalc({ ...ok, sl: 2360, tp: 2330 })).toBeNull()
  })
  it('rejects bad input', () => {
    expect(validateCalc({ ...ok, balance: NaN })).toMatch(/above zero/)
    expect(validateCalc({ ...ok, riskPct: 101 })).toMatch(/100%/)
    expect(validateCalc({ ...ok, sl: 2350 })).toMatch(/same price/)
    expect(validateCalc({ ...ok, tp: 2330 })).toMatch(/other side/)
  })
})
