'use client'
import { useSpotPrice } from '../../lib/queries'

interface TopbarProps {
  title: string
}

export function Topbar({ title }: TopbarProps) {
  const { data: price } = useSpotPrice()
  return (
    <header className="h-12 flex items-center justify-between px-5 border-b border-[#2A2A2A] bg-[#161616] flex-shrink-0">
      <span className="text-[16px] font-medium text-[#F0F0F0]">{title}</span>
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-[#555] uppercase tracking-widest" title="COMEX gold futures (GC=F), not broker spot">Gold futures</span>
        <span className="font-mono text-[15px] font-medium text-[#F0F0F0]">
          {price ? parseFloat(price).toFixed(2) : '—'}
        </span>
      </div>
    </header>
  )
}
