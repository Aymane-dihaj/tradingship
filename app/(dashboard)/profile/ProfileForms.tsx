'use client'
import { useState, useTransition } from 'react'
import { changeEmailAction, changePasswordAction, updateProfileAction } from './actions'

const inputCls = "w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-[6px] px-[10px] py-[8px] text-[13px] text-[#F0F0F0] outline-none focus:border-[#D4A843]"
const labelCls = "block text-[11px] text-[#555] uppercase tracking-widest mb-1"
const buttonCls = "bg-[#D4A843] text-[#0A0800] rounded-[6px] px-4 py-2 text-[13px] font-medium hover:bg-[#F5C842] transition-colors cursor-pointer disabled:opacity-50"

interface Props {
  email: string
  fullName: string
  avatarUrl: string
}

type Status = { kind: 'idle' } | { kind: 'error'; msg: string } | { kind: 'success'; msg: string }

function StatusBanner({ status }: { status: Status }) {
  if (status.kind === 'idle') return null
  const isErr = status.kind === 'error'
  return (
    <div
      className="text-[12px] rounded-[6px] px-3 py-2 mt-2"
      style={{
        color: isErr ? '#EF4444' : '#22C55E',
        background: isErr ? '#2A0F0F' : '#0F2A1A',
        border: `1px solid ${isErr ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
      }}
    >
      {status.msg}
    </div>
  )
}

export function ProfileInfoForm({ fullName, avatarUrl }: { fullName: string; avatarUrl: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [isPending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setStatus({ kind: 'idle' })
    startTransition(async () => {
      const res = await updateProfileAction(fd)
      if (res?.error) setStatus({ kind: 'error', msg: res.error })
      else if (res?.success) setStatus({ kind: 'success', msg: res.success })
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div>
        <label className={labelCls}>Display name</label>
        <input name="full_name" defaultValue={fullName} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Avatar URL</label>
        <input name="avatar_url" defaultValue={avatarUrl} placeholder="https://…" className={inputCls} />
      </div>
      <button type="submit" disabled={isPending} className={buttonCls + ' self-start'}>
        {isPending ? 'Saving…' : 'Save'}
      </button>
      <StatusBanner status={status} />
    </form>
  )
}

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [isPending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setStatus({ kind: 'idle' })
    startTransition(async () => {
      const res = await changeEmailAction(fd)
      if (res?.error) setStatus({ kind: 'error', msg: res.error })
      else if (res?.success) setStatus({ kind: 'success', msg: res.success })
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div>
        <label className={labelCls}>Current email</label>
        <input value={currentEmail} disabled className={inputCls + ' opacity-60 cursor-not-allowed'} />
      </div>
      <div>
        <label className={labelCls}>New email</label>
        <input name="email" type="email" required className={inputCls} />
      </div>
      <button type="submit" disabled={isPending} className={buttonCls + ' self-start'}>
        {isPending ? 'Sending…' : 'Update email'}
      </button>
      <StatusBanner status={status} />
    </form>
  )
}

export function ChangePasswordForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [isPending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setStatus({ kind: 'idle' })
    startTransition(async () => {
      const res = await changePasswordAction(fd)
      if (res?.error) setStatus({ kind: 'error', msg: res.error })
      else if (res?.success) {
        setStatus({ kind: 'success', msg: res.success })
        e.currentTarget?.reset()
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div>
        <label className={labelCls}>New password</label>
        <input name="password" type="password" required minLength={6} className={inputCls} autoComplete="new-password" />
      </div>
      <button type="submit" disabled={isPending} className={buttonCls + ' self-start'}>
        {isPending ? 'Updating…' : 'Update password'}
      </button>
      <StatusBanner status={status} />
    </form>
  )
}
