import { NextRequest } from 'next/server'
import { ApiError, GoogleGenAI } from '@google/genai'
import { analyzerQuota, quotaMessage, type Quota } from '../../../lib/analyzer-quota'
import { createClient } from '../../../lib/supabase/server'
import { openTextStream } from '../../../lib/text-stream'

const DEFAULT_MODEL = 'gemini-3.8-flash'
const FALLBACK_MODEL = 'gemini-3.5-flash-lite'
const TEXT_TIMEOUT_MS = 25_000
const MAX_CONTEXT = 8000

function startStream(ai: GoogleGenAI, model: string, contents: string, client: AbortSignal) {
  return openTextStream(
    abortSignal => ai.models.generateContentStream({ model, contents, config: { abortSignal } }),
    client,
    TEXT_TIMEOUT_MS,
  )
}

function isBusy(err: unknown): boolean {
  if (err instanceof ApiError) return err.status === 503
  return err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')
}

function errorMessage(err: unknown): string {
  if (isBusy(err)) return 'Gemini is overloaded. Try again in a minute.'
  if (err instanceof ApiError) {
    if (err.status === 429) return 'Gemini rate limit reached. Try again in a minute.'
    if (err.status === 400 || err.status === 401 || err.status === 403) {
      return 'Gemini rejected the request. Check GEMINI_API_KEY.'
    }
    if (err.status === 404) return 'Gemini model not found. Check GEMINI_MODEL.'
  }
  return 'Analysis failed. Try again.'
}

async function signedInClient() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user ? supabase : null
}

// What is left today, without using one.
export async function GET() {
  const supabase = await signedInClient()
  if (!supabase) return new Response('Sign in first.', { status: 401 })
  try {
    return Response.json(await analyzerQuota(supabase, false), { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error(err)
    return new Response('Could not check the daily limit.', { status: 503 })
  }
}

export async function POST(req: NextRequest) {
  const supabase = await signedInClient()
  if (!supabase) return new Response('Sign in first.', { status: 401 })

  const body = await req.json().catch(() => null)
  const context = typeof body?.context === 'string' ? body.context.trim() : ''
  if (!context) return new Response('Market context is required.', { status: 400 })
  if (context.length > MAX_CONTEXT) {
    return new Response(`Market context is too long. Max ${MAX_CONTEXT} characters.`, { status: 400 })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return new Response('GEMINI_API_KEY is not set.', { status: 500 })

  // Count before calling Gemini. If the count fails, do not call it.
  let quota: Quota
  try {
    quota = await analyzerQuota(supabase, true)
  } catch (err) {
    console.error(err)
    return new Response('Could not check the daily limit. Try again.', { status: 503 })
  }
  if (!quota.allowed) return new Response(quotaMessage(quota), { status: 429 })

  const ai = new GoogleGenAI({ apiKey })
  const prompt = `You are a professional XAUUSD gold CFD trading analyst. Analyze the following trade setup and provide concise analysis covering: bias, entry rationale, stop loss placement, take profit targets, and key risks. Be specific with price levels. Reply in plain text without markdown.\n\nMarket context:\n${context}`

  try {
    const model = process.env.GEMINI_MODEL || DEFAULT_MODEL
    const stream = await startStream(ai, model, prompt, req.signal).catch(err => {
      if (!isBusy(err) || req.signal.aborted) throw err
      return startStream(ai, FALLBACK_MODEL, prompt, req.signal)
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const text of stream) controller.enqueue(encoder.encode(text))
          controller.close()
        } catch (err) {
          console.error('Gemini stream failed', err)
          controller.error(err)
        }
      },
    })

    return new Response(readable, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (err) {
    console.error('Gemini request failed', err)
    return new Response(errorMessage(err), { status: 502 })
  }
}
