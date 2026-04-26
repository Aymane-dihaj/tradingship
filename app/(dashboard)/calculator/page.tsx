import { Topbar } from '../../../components/layout/Topbar'
import { RiskCalculator } from '../../../components/calculator/RiskCalculator'

export default function CalculatorPage() {
  return (
    <div>
      <Topbar title="Risk Calculator" />
      <div className="p-5">
        <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
          <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-4">Position Sizing</p>
          <RiskCalculator />
        </div>
      </div>
    </div>
  )
}
