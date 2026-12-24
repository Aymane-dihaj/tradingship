'use client'
import { Topbar } from '../../../components/layout/Topbar'
import { DemoAnalyzer } from '../../../components/analyzer/DemoAnalyzer'
import { LiveAnalyzer } from '../../../components/analyzer/LiveAnalyzer'
import { useAccount } from '../../../providers/AccountProvider'

export default function AnalyzerPage() {
  const { demo } = useAccount()
  return (
    <div>
      <Topbar title="AI Analyzer" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px] flex flex-col gap-5">
          {demo ? <DemoAnalyzer /> : <LiveAnalyzer />}
        </div>
      </div>
    </div>
  )
}
