import { Suspense } from 'react'
import { AuthForm } from '../login/AuthForm'

export default function SignupPage() {
  return (
    <Suspense>
      <AuthForm mode="signup" />
    </Suspense>
  )
}
