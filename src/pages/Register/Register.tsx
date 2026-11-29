import { AuthShell } from '@/components/Auth/AuthShell'
import { RegisterForm } from '@/components/Auth/RegisterForm'

export function Register() {
  return (
    <AuthShell contentClassName="max-w-80">
      <RegisterForm />
    </AuthShell>
  )
}
