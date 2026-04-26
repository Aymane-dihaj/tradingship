'use client'
import { useState } from 'react'
import { Topbar } from '../../../components/layout/Topbar'
import { AnalyzerInput } from '../../../components/analyzer/AnalyzerInput'
import { AnalyzerBubble } from '../../../components/analyzer/AnalyzerBubble'

export default function AnalyzerPage() {
  const [context, setContext] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)

  async function analyze() {
    if (!context.trim()) return
    setLoading(true)
    setResponse('')
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context }),
      })
      if (!res.body) return
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      while (!done) {
        const { value, done: d } = await reader.read()
        done = d
        if (value) setResponse(prev => prev + decoder.decode(value, { stream: true }))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Topbar title="AI Analyzer" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] flex flex-col gap-5">
          <AnalyzerInput value={context} onChange={setContext} onSubmit={analyze} loading={loading} />
          <AnalyzerBubble text={response} loading={loading} />
        </div>
      </div>
    </div>
  )
}
