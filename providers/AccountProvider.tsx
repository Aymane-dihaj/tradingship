'use client'
import { createContext, useContext } from 'react'

export interface Account {
  id: string // The Supabase user id, or 'demo'.
  demo: boolean
}

const AccountContext = createContext<Account | null>(null)

export function AccountProvider({ id, demo, children }: Account & { children: React.ReactNode }) {
  return <AccountContext value={{ id, demo }}>{children}</AccountContext>
}

export function useAccount(): Account {
  const account = useContext(AccountContext)
  if (!account) throw new Error('useAccount needs AccountProvider')
  return account
}
