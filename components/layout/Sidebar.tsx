'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, BookOpen, Brain, Calculator, Home, TrendingUp } from 'lucide-react'

const NAV = [
  { href: '/overview',    label: 'Overview',        Icon: Home },
  { href: '/chart',       label: 'Live Chart',      Icon: TrendingUp },
  { href: '/journal',     label: 'Trade Journal',   Icon: BookOpen },
  { href: '/calculator',  label: 'Risk Calculator', Icon: Calculator },
  { href: '/analyzer',    label: 'AI Analyzer',     Icon: Brain },
  { href: '/statistics',  label: 'Statistics',      Icon: BarChart2 },
]

export function Sidebar() {
  const path = usePathname()
  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col bg-[#161616] border-r border-[#2A2A2A] h-full">
      <div className="px-[18px] py-4 border-b border-[#222]">
        <span className="text-[16px] font-medium text-[#D4A843]">Tradingship</span>
      </div>
      <nav className="flex flex-col pt-2">
        <p className="px-[18px] py-2 text-[11px] font-medium text-[#555] uppercase tracking-widest">Navigation</p>
        {NAV.map(({ href, label, Icon }) => {
          const active = path === href
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-[10px] px-[18px] py-2 text-[13px] cursor-pointer border-r-2 transition-colors"
              style={{
                color: active ? '#F0F0F0' : '#888',
                borderRightColor: active ? '#D4A843' : 'transparent',
                background: active ? '#1A1500' : 'transparent',
              }}
            >
              <Icon size={14} />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
