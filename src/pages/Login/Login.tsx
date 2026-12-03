import { AuthShell } from '@/components/Auth/AuthShell'
import { LoginForm } from '@/components/Auth/LoginForm'
import { useLocation, useNavigate } from 'react-router'
import { authService } from '@/services/authService'
import { saveAuthSession } from '@/lib/authSession'
import type { LoginPayload } from '@/types/auth'

const homeByRole = {
  ADMIN: '/admin',
  INSTRUCTOR: '/instrutor/painel',
  STUDENT: '/aluno/inicio',
}

export function Login() {
  const navigate = useNavigate()
  const { state } = useLocation()

  async function handleLogin(payload: LoginPayload) {
    const tokens = await authService.login(payload)
    const user = await authService.getMe(tokens.accessToken)
    saveAuthSession(tokens, user)
    navigate(homeByRole[user.profile.role], { replace: true })
  }

  return (
    <AuthShell>
      {typeof state?.logoutWarning === 'string' && (
        <p role="alert" className="mb-4 text-body-sm text-destructive-text">{state.logoutWarning}</p>
      )}
      <LoginForm
        onSubmit={handleLogin}
        onCreateAccount={() => navigate('/register')}
        onForgotPassword={() => navigate('/forgot-password')}
      />
    </AuthShell>
  )
}
