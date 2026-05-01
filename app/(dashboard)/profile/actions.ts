'use server'
import { revalidatePath } from 'next/cache'
import { createClient } from '../../../lib/supabase/server'

export async function updateProfileAction(formData: FormData) {
  const fullName = String(formData.get('full_name') ?? '').trim()
  const avatarUrl = String(formData.get('avatar_url') ?? '').trim()

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    data: { full_name: fullName || null, avatar_url: avatarUrl || null },
  })
  if (error) return { error: error.message }

  revalidatePath('/profile')
  return { success: 'Profile updated.' }
}

export async function changePasswordAction(formData: FormData) {
  const password = String(formData.get('password') ?? '')
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: error.message }

  return { success: 'Password updated.' }
}

export async function changeEmailAction(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  if (!email) return { error: 'Email is required.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ email })
  if (error) return { error: error.message }

  return { success: 'Confirmation link sent to the new address. Click it to apply the change.' }
}
