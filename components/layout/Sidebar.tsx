'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTransition } from 'react'
import { BarChart2, BookOpen, Brain, Calculator, Home, LogOut, TrendingUp, User } from 'lucide-react'
import { logoutAction } from '../../app/login/actions'

const NAV = [
  { href: '/overview',    label: 'Overview',        Icon: Home },
  { href: '/chart',       label: 'Live Chart',      Icon: TrendingUp },
  { href: '/journal',     label: 'Trade Journal',   Icon: BookOpen },
  { href: '/calculator',  label: 'Risk Calculator', Icon: Calculator },
  { href: '/analyzer',    label: 'AI Analyzer',     Icon: Brain },
  { href: '/statistics',  label: 'Statistics',      Icon: BarChart2 },
  { href: '/profile',     label: 'Profile',         Icon: User },
]

interface Props {
  email: string
}

export function Sidebar({ email }: Props) {
  const path = usePathname()
  const [isPending, startTransition] = useTransition()

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col bg-[#161616] border-r border-[#2A2A2A] h-full">
      <div className="px-[18px] py-4 border-b border-[#222]">
        <span className="text-[16px] font-medium text-[#D4A843]">Tradingship</span>
      </div>
      <nav className="flex flex-col pt-2 flex-1">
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
      <div className="border-t border-[#222] px-[18px] py-3">
        <p className="text-[11px] text-[#555] truncate" title={email}>{email}</p>
        <button
          type="button"
          onClick={() => startTransition(() => { logoutAction() })}
          disabled={isPending}
          className="mt-2 flex items-center gap-2 text-[12px] text-[#888] hover:text-[#D4A843] transition-colors cursor-pointer disabled:opacity-50"
        >
          <LogOut size={12} />
          {isPending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </aside>
  )
}
