// Shares one result between callers for a short time. Failures are not kept.
export function ttlCache<T>(ttlMs: number, load: (key: string) => Promise<T>): (key: string) => Promise<T> {
  const entries = new Map<string, { expires: number; value: Promise<T> }>()
  return key => {
    const hit = entries.get(key)
    if (hit && hit.expires > Date.now()) return hit.value
    const value = load(key)
    const entry = { expires: Date.now() + ttlMs, value }
    entries.set(key, entry)
    value.catch(() => { if (entries.get(key) === entry) entries.delete(key) })
    return value
  }
}
