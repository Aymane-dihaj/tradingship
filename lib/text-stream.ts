type Open = (signal: AbortSignal) => Promise<AsyncIterable<{ text?: string }>>

// Opens a stream and waits for its first text, so the caller can still switch
// to another model. The limit covers the wait for each piece of text, not the
// whole answer. Headers and chunks without text do not count as progress.
export async function openTextStream(
  open: Open, client: AbortSignal, limitMs: number,
): Promise<AsyncGenerator<string>> {
  const timeout = new AbortController()
  const signal = AbortSignal.any([client, timeout.signal])

  function withLimit<T>(work: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      if (signal.aborted) return reject(signal.reason)
      const timer = setTimeout(
        () => timeout.abort(new DOMException('No text in time', 'TimeoutError')), limitMs)
      const stop = () => {
        clearTimeout(timer)
        signal.removeEventListener('abort', onAbort)
      }
      const onAbort = () => { stop(); reject(signal.reason) }
      signal.addEventListener('abort', onAbort, { once: true })
      work().then(resolve, reject).finally(stop)
    })
  }

  async function nextText(chunks: AsyncIterator<{ text?: string }>): Promise<string | null> {
    while (!signal.aborted) {
      const { value, done } = await chunks.next()
      if (done) return null
      if (value.text) return value.text
    }
    throw signal.reason
  }

  const { chunks, first } = await withLimit(async () => {
    const chunks = (await open(signal))[Symbol.asyncIterator]()
    return { chunks, first: await nextText(chunks) }
  })
  if (first === null) throw new Error('The model returned an empty answer')

  return (async function* () {
    for (let text: string | null = first; text !== null; text = await withLimit(() => nextText(chunks))) {
      yield text
    }
  })()
}
