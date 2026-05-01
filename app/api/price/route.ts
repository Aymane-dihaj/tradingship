import { NextResponse } from 'next/server'
import YahooFinance from 'yahoo-finance2'

const yf = new YahooFinance()

export async function GET() {
  try {
    const q = await yf.quote('GC=F')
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
