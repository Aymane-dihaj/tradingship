import { describe, it, expect } from 'vitest'
import { safeNext } from './safe-next'

describe('safeNext', () => {
  it('keeps local paths', () => {
    expect(safeNext('/journal')).toBe('/journal')
    expect(safeNext('/chart?tf=1h#x')).toBe('/chart?tf=1h#x')
  })

  it.each([
    null, undefined, '', 'journal',
    'https://evil.com', '//evil.com', '/\\evil.com', '/\t/evil.com', '/.//evil.com',
    'javascript:alert(1)',
  ])('falls back for %j', value => {
    expect(safeNext(value)).toBe('/overview')
  })
})
