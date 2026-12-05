import { AuthShell } from '@/components/Auth/AuthShell'
import { RegisterForm } from '@/components/Auth/RegisterForm'
import { authService } from '@/services/authService'

export function Register() {
  return (
    <AuthShell contentClassName="max-w-80">
      <RegisterForm onSubmit={async (payload) => { await authService.register(payload) }} />
    </AuthShell>
  )
}
