'use client'
import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { loginAction, signupAction } from './actions'
import { Logo } from '../../components/brand/Logo'
import { createClient } from '../../lib/supabase/client'

interface Props {
  mode: 'login' | 'signup'
}

// Turn on after enabling the Google provider in Supabase.
const GOOGLE_LOGIN = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === 'true'

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[8px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"

export function AuthForm({ mode }: Props) {
  const params = useSearchParams()
  const next = params.get('next') ?? '/overview'
  const justSignedUp = params.get('signedup') === '1'
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function signInWithGoogle() {
    setError(null)
    const supabase = createClient()
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    })
    if (error) setError(error.message)
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = mode === 'login' ? await loginAction(fd) : await signupAction(fd)
      if (res?.error) setError(res.error)
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-[380px] bg-[#161616] border border-[#2A2A2A] rounded-[10px] p-[24px]">
        <div className="mb-6">
          <Logo size={30} />
          <p className="text-[13px] text-[#888] mt-3">
            {mode === 'login' ? 'Sign in to your account' : 'Create an account'}
          </p>
        </div>

        {justSignedUp && mode === 'login' && (
          <div className="mb-4 text-[12px] text-[#22C55E] bg-[#0F2A1A] border border-[#22C55E]/30 rounded-[6px] px-3 py-2">
            Account created. Check your email if confirmation is required, then sign in.
          </div>
        )}

        {GOOGLE_LOGIN && (
          <>
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 bg-[#1E1E1E] border border-[#2A2A2A] text-[#F0F0F0] rounded-[6px] py-2 text-[13px] font-medium hover:border-[#D4A843] hover:text-[#D4A843] transition-colors cursor-pointer disabled:opacity-50 mb-4"
            >
              <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20.4H24v7.2h11.3c-1.5 4.2-5.5 7.2-11.3 7.2-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.1-5.1C33.7 5.7 29.1 4 24 4 13 4 4 13 4 24s9 20 20 20c10.4 0 19.7-7.5 19.7-20 0-1.3-.1-2.3-.4-3.5z"/>
                <path fill="#FF3D00" d="m6.3 14.7 5.9 4.3C13.9 15.1 18.6 12 24 12c3 0 5.7 1.1 7.8 2.9l5.1-5.1C33.7 5.7 29.1 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/>
                <path fill="#4CAF50" d="M24 44c5 0 9.5-1.7 12.9-4.6l-6-4.9c-2 1.3-4.4 2.1-6.9 2.1-5.7 0-10.5-3.7-12.2-8.8l-5.9 4.6C9.5 39.6 16.2 44 24 44z"/>
                <path fill="#1976D2" d="M43.6 20.5H42V20.4H24v7.2h11.3c-.7 2-2 3.7-3.7 5l6 4.9c-.4.4 6.4-4.6 6.4-13.5 0-1.3-.1-2.3-.4-3.5z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-[#222]" />
              <span className="text-[10px] text-[#555] uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-[#222]" />
            </div>
          </>
        )}

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label className={labelCls}>Email</label>
            <input name="email" type="email" required className={inputCls} autoComplete="email" />
          </div>
          <div>
            <label className={labelCls}>Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className={inputCls}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && (
            <div className="text-[12px] text-[#EF4444] bg-[#2A0F0F] border border-[#EF4444]/30 rounded-[6px] px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="bg-[#D4A843] text-[#0A0800] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50"
          >
            {isPending ? '…' : mode === 'login' ? 'Sign in' : 'Sign up'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#222]">
          {/* A plain link: a prefetch must not start the demo. */}
          <a
            href="/demo"
            className="block text-center border border-[#D4A843] text-[#D4A843] rounded-[6px] py-2 text-[13px] font-medium hover:bg-[#1A1500] transition-colors"
          >
            Try the demo
          </a>
          <p className="mt-2 text-[11px] text-[#888] text-center">No account needed. Sample trades included.</p>
        </div>

        <div className="mt-5 text-[12px] text-[#555] text-center">
          {mode === 'login' ? (
            <>No account? <Link href="/signup" className="text-[#D4A843] hover:underline">Create one</Link></>
          ) : (
            <>Already have an account? <Link href="/login" className="text-[#D4A843] hover:underline">Sign in</Link></>
          )}
        </div>
      </div>
    </div>
  )
}
