'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { DEMO_COOKIE } from '../../lib/demo'

export async function leaveDemoAction(formData: FormData) {
  const store = await cookies()
  store.delete(DEMO_COOKIE)
  redirect(formData.get('to') === 'signup' ? '/signup' : '/login')
}
