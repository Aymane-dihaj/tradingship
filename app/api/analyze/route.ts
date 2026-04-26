import { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
  const { context } = await req.json()
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return new Response('Missing GEMINI_API_KEY', { status: 500 })

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const prompt = `You are a professional XAUUSD gold CFD trading analyst. Analyze the following trade setup and provide concise analysis covering: bias, entry rationale, stop loss placement, take profit targets, and key risks. Be specific with price levels.\n\nMarket context:\n${context}`

  const stream = await model.generateContentStream(prompt)

  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream.stream) {
        const text = chunk.text()
        if (text) controller.enqueue(encoder.encode(text))
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}
