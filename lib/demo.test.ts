import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isDemoPath } from './demo'
import { demoTrades, sampleTrades } from './demo-trades'
import { ttlCache } from './ttl-cache'
import { computeMetrics } from './metrics'

describe('isDemoPath', () => {
  it('opens the demo pages and the price data', () => {
    for (const p of ['/', '/overview', '/chart', '/journal', '/calculator', '/analyzer', '/statistics']) {
      expect(isDemoPath(p, 'GET')).toBe(true)
    }
    expect(isDemoPath('/api/price', 'GET')).toBe(true)
    expect(isDemoPath('/api/chart', 'GET')).toBe(true)
  })

  it('keeps everything else closed', () => {
    for (const p of ['/profile', '/api/analyze', '/api', '/api/price/x', '/journal/1', '/overview/../profile']) {
      expect(isDemoPath(p, 'GET')).toBe(false)
    }
    expect(isDemoPath('/api/analyze', 'POST')).toBe(false)
    expect(isDemoPath('/api/price', 'POST')).toBe(false)
  })
})

describe('demoTrades', () => {
  let data: Map<string, string>
  beforeEach(() => {
    data = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => { data.set(k, v) },
      removeItem: (k: string) => { data.delete(k) },
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  const trade = { date: '2026-12-24', direction: 'LONG' as const, entry: 3650, sl: 3640, tp: 3675, lot_size: 0.1, pnl: 250, rr: 2.5, notes: null }

  it('starts with the samples, newest first', () => {
    const list = demoTrades.list()
    expect(list).toHaveLength(19)
    expect(list[0].notes).toBe('Second entry, higher low')
    expect(computeMetrics(list)).toMatchObject({ wins: 9, losses: 9, balance: 1304 })
  })

  it('adds, edits, deletes and resets', () => {
    demoTrades.add(trade)
    const added = demoTrades.list()[0]
    expect(added).toMatchObject(trade)
    demoTrades.update({ ...trade, id: added.id, notes: 'edited' })
    expect(demoTrades.list()[0]).toMatchObject({ id: added.id, notes: 'edited', created_at: added.created_at })
    demoTrades.remove(added.id)
    expect(demoTrades.list()).toHaveLength(19)
    demoTrades.remove('sample-1')
    demoTrades.reset()
    expect(demoTrades.list()).toHaveLength(19)
  })

  it('keeps an empty journal empty', () => {
    for (const t of sampleTrades()) demoTrades.remove(t.id)
    expect(demoTrades.list()).toEqual([])
  })

  it('reports a trade that is gone and survives damaged storage', () => {
    expect(() => demoTrades.update({ ...trade, id: 'nope' })).toThrow('no longer exists')
    localStorage.setItem('tradingship.demo.trades.v1', '{broken')
    expect(demoTrades.list()).toHaveLength(19)
  })
})

describe('ttlCache', () => {
  afterEach(() => { vi.useRealTimers() })

  it('shares a result until it expires', async () => {
    vi.useFakeTimers()
    const load = vi.fn(async (k: string) => k)
    const get = ttlCache(1000, load)
    await Promise.all([get('a'), get('a')])
    await get('b')
    expect(load).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(1001)
    await get('a')
    expect(load).toHaveBeenCalledTimes(3)
  })

  it('does not keep a failure', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue('ok')
    const get = ttlCache(1000, load)
    await expect(get('a')).rejects.toThrow('down')
    await expect(get('a')).resolves.toBe('ok')
  })
})
