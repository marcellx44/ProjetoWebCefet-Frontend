import { AuthShell } from '@/components/Auth/AuthShell'
import { ForgotPasswordForm } from '@/components/Auth/ForgotPasswordForm'

export function ForgotPassword() {
  return (
    <AuthShell contentClassName="max-w-80">
      <ForgotPasswordForm />
    </AuthShell>
  )
}
