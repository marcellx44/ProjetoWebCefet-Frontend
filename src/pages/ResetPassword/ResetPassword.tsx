import { AuthShell } from '@/components/Auth/AuthShell'
import { ResetPasswordForm } from '@/components/Auth/ResetPasswordForm'
import { authService } from '@/services/authService'

export function ResetPassword() {
  return (
    <AuthShell contentClassName="max-w-80">
      <ResetPasswordForm onSubmit={async (payload) => { await authService.resetPassword(payload) }} />
    </AuthShell>
  )
}
