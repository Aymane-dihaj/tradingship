import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { DemoBanner } from '../../components/demo/DemoBanner'
import { MobileNav } from '../../components/layout/MobileNav'
import { Sidebar } from '../../components/layout/Sidebar'
import { DEMO_COOKIE } from '../../lib/demo'
import { createClient } from '../../lib/supabase/server'
import { AccountProvider } from '../../providers/AccountProvider'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  // A real session always wins over the demo.
  const demo = !user && (await cookies()).get(DEMO_COOKIE)?.value === '1'
  if (!user && !demo) redirect('/login')

  return (
    <AccountProvider id={user?.id ?? 'demo'} demo={demo}>
      <div className="flex flex-col md:flex-row h-full">
        <Sidebar email={user?.email ?? 'Demo visitor'} />
        <MobileNav />
        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
          {demo && <DemoBanner />}
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </AccountProvider>
  )
}
