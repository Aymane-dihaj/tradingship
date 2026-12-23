const FALLBACK = '/overview'

// Only allow redirects to a path on this site.
// The URL parser treats "//host" and "/\host" as another origin.
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith('/')) return FALLBACK
  try {
    const base = 'http://internal.invalid'
    const url = new URL(next, base)
    if (url.origin !== base) return FALLBACK
    const path = url.pathname + url.search + url.hash
    return path.startsWith('//') ? FALLBACK : path
  } catch {
    return FALLBACK
  }
}
