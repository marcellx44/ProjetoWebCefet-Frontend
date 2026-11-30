import { AuthShell } from '@/components/Auth/AuthShell'
import { ResetPasswordForm } from '@/components/Auth/ResetPasswordForm'

export function ResetPassword() {
  return (
    <AuthShell contentClassName="max-w-80">
      <ResetPasswordForm />
    </AuthShell>
  )
}
