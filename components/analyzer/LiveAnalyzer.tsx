'use client'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { quotaMessage, type Quota } from '../../lib/analyzer-quota'
import { useAccount } from '../../providers/AccountProvider'
import { AnalyzerBubble } from './AnalyzerBubble'
import { AnalyzerInput } from './AnalyzerInput'

export function LiveAnalyzer() {
  const [context, setContext] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const qc = useQueryClient()
  const quotaKey = ['analyzer-quota', useAccount().id]
  const { data: quota } = useQuery({
    queryKey: quotaKey,
    queryFn: async () => {
      const res = await fetch('/api/analyze')
      if (!res.ok) throw new Error('Quota check failed')
      return res.json() as Promise<Quota>
    },
  })

  async function analyze() {
    if (!context.trim()) return
    setLoading(true)
    setResponse('')
    setError(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context }),
      })
      if (!res.ok || !res.body) {
        setError((await res.text()) || 'Analysis failed. Try again.')
        return
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      while (!done) {
        const { value, done: d } = await reader.read()
        done = d
        if (value) setResponse(prev => prev + decoder.decode(value, { stream: true }))
      }
    } catch {
      setError('Connection lost. Try again.')
    } finally {
      setLoading(false)
      qc.invalidateQueries({ queryKey: quotaKey })
    }
  }

  const blocked = quota !== undefined && !quota.allowed

  return (
    <>
      <AnalyzerInput value={context} onChange={setContext} onSubmit={analyze} loading={loading} disabled={blocked} />
      {quota && (
        <p role="status" className="text-[12px]" style={{ color: blocked ? '#F59E0B' : '#888' }}>
          {blocked ? quotaMessage(quota) : `${quota.left} of ${quota.limit} analyses left today.`}
        </p>
      )}
      {error && !blocked && <p role="alert" className="text-[13px] text-[#EF4444]">{error}</p>}
      <AnalyzerBubble text={response} loading={loading} />
    </>
  )
}
