import { NextResponse } from 'next/server'

export async function GET() {
  const apiKey = process.env.TWELVEDATA_API_KEY
  if (!apiKey) return NextResponse.json({ price: null })

  const res = await fetch(
    `https://api.twelvedata.com/price?symbol=XAU/USD&apikey=${apiKey}`,
    { cache: 'no-store' }
  )
  const json = await res.json()
  return NextResponse.json({ price: json.price ?? null })
}
