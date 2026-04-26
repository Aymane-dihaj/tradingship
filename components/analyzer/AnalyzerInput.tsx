'use client'

interface AnalyzerInputProps {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  loading: boolean
}

export function AnalyzerInput({ value, onChange, onSubmit, loading }: AnalyzerInputProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-[11px] font-medium text-[#555] uppercase tracking-widest">Market Context</label>
      <textarea
        className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[7px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843] resize-none h-28"
        placeholder="e.g. XAUUSD at 2341.50, bearish bias, resistance at 2350, support at 2325. Setup: short from 2348 with SL 2355 and TP 2320..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      <button
        onClick={onSubmit}
        disabled={loading || !value.trim()}
        className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50 self-start px-6"
      >
        {loading ? 'Analyzing…' : 'Analyze'}
      </button>
    </div>
  )
}
