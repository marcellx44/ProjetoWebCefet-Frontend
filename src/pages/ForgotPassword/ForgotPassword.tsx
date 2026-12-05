import { AuthShell } from '@/components/Auth/AuthShell'
import { ForgotPasswordForm } from '@/components/Auth/ForgotPasswordForm'
import { authService } from '@/services/authService'

export function ForgotPassword() {
  return (
    <AuthShell contentClassName="max-w-80">
      <ForgotPasswordForm onSubmit={authService.forgotPassword} />
    </AuthShell>
  )
}
