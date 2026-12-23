import { describe, it, expect, vi } from 'vitest'
import { openTextStream } from './text-stream'

const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
const never = new Promise<never>(() => {})
const open = (gen: () => AsyncGenerator<{ text?: string }>) => async () => gen()
const client = () => new AbortController().signal

async function collect(stream: AsyncIterable<string>) {
  let out = ''
  for await (const text of stream) out += text
  return out
}

describe('openTextStream', () => {
  it('forwards all text, including the first chunk', async () => {
    const s = await openTextStream(open(async function* () { yield {}; yield { text: 'a' }; yield { text: 'b' } }), client(), 50)
    expect(await collect(s)).toBe('ab')
  })

  it('times out when the request never opens', async () => {
    await expect(openTextStream(() => never, client(), 20)).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('times out when headers arrive but no text does', async () => {
    let signal: AbortSignal | undefined
    const stalled = async (s: AbortSignal) => { signal = s; return (async function* () { yield {}; await never })() }
    await expect(openTextStream(stalled, client(), 20)).rejects.toMatchObject({ name: 'TimeoutError' })
    expect(signal?.aborted).toBe(true)
  })

  it('does not reset the start limit on chunks without text', async () => {
    const thinking = open(async function* () { while (true) { await wait(10); yield {} } })
    await expect(openTextStream(thinking, client(), 50)).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('allows a long answer that keeps sending text', async () => {
    const s = await openTextStream(open(async function* () { for (let i = 0; i < 6; i++) { await wait(20); yield { text: 'x' } } }), client(), 60)
    expect(await collect(s)).toBe('xxxxxx')
  })

  it('fails when the answer stalls halfway', async () => {
    const s = await openTextStream(open(async function* () { yield { text: 'a' }; await never }), client(), 20)
    await expect(collect(s)).rejects.toMatchObject({ name: 'TimeoutError' })
  })

  it('stops when the user leaves', async () => {
    const user = new AbortController()
    const p = openTextStream(() => never, user.signal, 1000)
    user.abort()
    await expect(p).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('leaves no timer running after the user leaves', async () => {
    vi.useFakeTimers()
    try {
      const user = new AbortController()
      const p = openTextStream(() => never, user.signal, 1000)
      user.abort()
      await expect(p).rejects.toMatchObject({ name: 'AbortError' })
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('rejects an empty answer', async () => {
    await expect(openTextStream(open(async function* () { yield {} }), client(), 50)).rejects.toThrow('empty')
  })
})
