import { redirect } from 'next/navigation'
import { Topbar } from '../../../components/layout/Topbar'
import { createClient } from '../../../lib/supabase/server'
import { ChangeEmailForm, ChangePasswordForm, ProfileInfoForm } from './ProfileForms'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[16px_18px]">
      <p className="text-[11px] font-medium text-[#555] uppercase tracking-widest mb-3">{title}</p>
      {children}
    </div>
  )
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>
  const fullName = typeof meta.full_name === 'string' ? meta.full_name : ''
  const avatarUrl = typeof meta.avatar_url === 'string' ? meta.avatar_url : ''
  const provider = user.app_metadata?.provider ?? 'email'
  const created = user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'
  const lastSignIn = user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : '—'

  return (
    <div>
      <Topbar title="Profile" />
      <div className="p-5 flex flex-col gap-4 max-w-[640px]">
        <Card title="Account">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" className="w-14 h-14 rounded-full border border-[#2A2A2A] object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center text-[18px] text-[#D4A843] font-medium">
                {(fullName || user.email || '?').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <p className="text-[14px] text-[#F0F0F0]">{fullName || user.email}</p>
              <p className="text-[12px] text-[#888] mt-0.5">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#222]">
            <div>
              <p className="text-[10px] text-[#555] uppercase tracking-widest mb-1">Provider</p>
              <p className="text-[12px] text-[#F0F0F0] capitalize">{provider}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#555] uppercase tracking-widest mb-1">Joined</p>
              <p className="text-[12px] text-[#F0F0F0]">{created}</p>
            </div>
            <div>
              <p className="text-[10px] text-[#555] uppercase tracking-widest mb-1">Last sign-in</p>
              <p className="text-[12px] text-[#F0F0F0]">{lastSignIn}</p>
            </div>
          </div>
        </Card>

        <Card title="Profile info">
          <ProfileInfoForm fullName={fullName} avatarUrl={avatarUrl} />
        </Card>

        {provider === 'email' && (
          <>
            <Card title="Email">
              <ChangeEmailForm currentEmail={user.email ?? ''} />
            </Card>
            <Card title="Password">
              <ChangePasswordForm />
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
