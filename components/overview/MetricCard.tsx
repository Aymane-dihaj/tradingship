interface MetricCardProps {
  label: string
  value: string
  sub?: string
  valueColor?: string
}

export function MetricCard({ label, value, sub, valueColor = '#F0F0F0' }: MetricCardProps) {
  return (
    <div className="bg-[#1E1E1E] rounded-lg p-[12px_14px]">
      <p className="text-[11px] text-[#555] uppercase tracking-widest mb-2">{label}</p>
      <p className="text-[22px] font-medium font-mono" style={{ color: valueColor }}>{value}</p>
      {sub && <p className="text-[11px] text-[#555] mt-1">{sub}</p>}
    </div>
  )
}
