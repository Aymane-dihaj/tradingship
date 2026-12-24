'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logoutAction } from '../../app/login/actions'
import { useAccount } from '../../providers/AccountProvider'
import { Logo } from '../brand/Logo'
import { navFor } from './nav'

// Replaces the sidebar on small screens.
export function MobileNav() {
  const path = usePathname()
  const { demo } = useAccount()
  return (
    <div className="md:hidden bg-[#161616] border-b border-[#2A2A2A] flex-shrink-0">
      <div className="flex items-center justify-between px-5 py-3">
        <Logo />
        {!demo && (
          <form action={logoutAction}>
            <button type="submit" className="text-[12px] text-[#888] hover:text-[#D4A843] cursor-pointer">Sign out</button>
          </form>
        )}
      </div>
      <nav className="flex overflow-x-auto px-3">
        {navFor(demo).map(({ href, label, Icon }) => {
          const active = path === href
          return (
            <Link
              key={href} href={href}
              className="flex items-center gap-[6px] px-3 py-[10px] text-[12px] whitespace-nowrap border-b-2"
              style={{ color: active ? '#F0F0F0' : '#888', borderBottomColor: active ? '#D4A843' : 'transparent' }}
            >
              <Icon size={13} />
              {label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
