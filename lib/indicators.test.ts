import { describe, it, expect } from 'vitest'
import { calcEMA, calcRSI } from './indicators'

describe('calcEMA', () => {
  it('returns nulls before period is reached', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    expect(result[0]).toBeNull()
    expect(result[1]).toBeNull()
  })

  it('seeds first value as SMA of first period elements', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    expect(result[2]).toBeCloseTo(2, 5) // SMA([1,2,3]) = 2
  })

  it('applies EMA formula after seed — period 3, k=0.5', () => {
    const result = calcEMA([1, 2, 3, 4, 5], 3)
    // EMA[3] = 4 * 0.5 + 2 * 0.5 = 3
    expect(result[3]).toBeCloseTo(3, 5)
    // EMA[4] = 5 * 0.5 + 3 * 0.5 = 4
    expect(result[4]).toBeCloseTo(4, 5)
  })

  it('returns all nulls when closes < period', () => {
    expect(calcEMA([1, 2], 5).every(v => v === null)).toBe(true)
  })
})

describe('calcRSI', () => {
  it('returns all nulls when closes length <= period', () => {
    expect(calcRSI([1, 2, 3], 14).every(v => v === null)).toBe(true)
  })

  it('returns 100 when every move is a gain', () => {
    const closes = Array.from({ length: 16 }, (_, i) => i + 1) // [1..16]
    expect(calcRSI(closes, 14)[14]).toBe(100)
  })

  it('returns 0 when every move is a loss', () => {
    const closes = Array.from({ length: 16 }, (_, i) => 16 - i) // [16..1]
    expect(calcRSI(closes, 14)[14]).toBe(0)
  })

  it('keeps values between 0 and 100', () => {
    const closes = [10,12,11,13,12,14,13,15,14,16,15,17,16,18,17,19]
    const nonNull = calcRSI(closes, 14).filter((v): v is number => v !== null)
    nonNull.forEach(v => {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    })
  })
})
