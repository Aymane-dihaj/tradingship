import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const interval = searchParams.get('interval') ?? '1h'
  const outputsize = searchParams.get('outputsize') ?? '200'
  const apiKey = process.env.TWELVEDATA_API_KEY

  if (!apiKey) return NextResponse.json({ error: 'Missing TWELVEDATA_API_KEY' }, { status: 500 })

  const url = `https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=${interval}&outputsize=${outputsize}&apikey=${apiKey}`
  const res = await fetch(url, { cache: 'no-store' })
  const json = await res.json()

  if (json.status === 'error') {
    return NextResponse.json({ error: json.message }, { status: 400 })
  }

  const candles = (
    json.values as Array<{
      datetime: string
      open: string
      high: string
      low: string
      close: string
      volume?: string
    }>
  )
    .reverse()
    .map(v => ({
      time: Math.floor(new Date(v.datetime).getTime() / 1000),
      open: parseFloat(v.open),
      high: parseFloat(v.high),
      low: parseFloat(v.low),
      close: parseFloat(v.close),
      volume: v.volume ? parseFloat(v.volume) : undefined,
    }))

  return NextResponse.json(candles)
}
