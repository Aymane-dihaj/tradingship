import { NextResponse } from 'next/server'
import YahooFinance from 'yahoo-finance2'
import { ttlCache } from '../../../lib/ttl-cache'

const yf = new YahooFinance()

// Demo visitors can call this, so share each quote for a few seconds.
const getQuote = ttlCache(15_000, symbol => yf.quote(symbol))

export async function GET() {
  try {
    const q = await getQuote('GC=F')
    const price =
      q.regularMarketPrice ??
      q.postMarketPrice ??
      q.preMarketPrice ??
      null
    return NextResponse.json(
      { price: price != null ? price.toFixed(2) : null },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    return NextResponse.json({ price: null })
  }
}
