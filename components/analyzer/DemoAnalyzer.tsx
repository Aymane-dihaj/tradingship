'use client'
import { useState } from 'react'
import { DEMO_ANSWER, DEMO_CONTEXT } from '../../lib/demo-analysis'
import { AnalyzerBubble } from './AnalyzerBubble'
import { AnalyzerInput } from './AnalyzerInput'

export function DemoAnalyzer() {
  const [shown, setShown] = useState(false)
  return (
    <>
      <AnalyzerInput value={DEMO_CONTEXT} onSubmit={() => setShown(true)} submitLabel="Show sample answer" loading={false} />
      <p className="text-[12px] text-[#888]">
        <span className="text-[#D4A843] font-medium">Sample.</span> Gemini wrote this answer on 24 Dec 2026 for the setup above. Sign up to analyze your own.
      </p>
      {shown && <AnalyzerBubble text={DEMO_ANSWER} loading={false} />}
    </>
  )
}
