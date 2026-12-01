import { AuthShell } from '@/components/Auth/AuthShell'
import { LoginForm } from '@/components/Auth/LoginForm'
import { useNavigate } from 'react-router'

export function Login() {
  const navigate = useNavigate()

  return (
    <AuthShell>
      <LoginForm
        onCreateAccount={() => navigate('/register')}
        onForgotPassword={() => navigate('/forgot-password')}
      />
    </AuthShell>
  )
}
