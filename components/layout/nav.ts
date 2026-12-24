import { BarChart2, BookOpen, Brain, Calculator, Home, TrendingUp, User } from 'lucide-react'

const NAV = [
  { href: '/overview',    label: 'Overview',        Icon: Home },
  { href: '/chart',       label: 'Live Chart',      Icon: TrendingUp },
  { href: '/journal',     label: 'Trade Journal',   Icon: BookOpen },
  { href: '/calculator',  label: 'Risk Calculator', Icon: Calculator },
  { href: '/analyzer',    label: 'AI Analyzer',     Icon: Brain },
  { href: '/statistics',  label: 'Statistics',      Icon: BarChart2 },
  { href: '/profile',     label: 'Profile',         Icon: User },
]

// The demo has no account, so it has no profile.
export function navFor(demo: boolean) {
  return demo ? NAV.filter(n => n.href !== '/profile') : NAV
}
