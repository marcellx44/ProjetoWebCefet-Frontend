import { useId, useState, type SubmitEvent } from 'react'
import { CircleAlert, LockKeyhole, LoaderCircle } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { getAuthErrorMessage } from '@/lib/authError'
import type { ResetPasswordPayload } from '@/types/auth'

interface ResetPasswordFormProps {
  onSubmit?: (details: ResetPasswordPayload) => void | Promise<void>
}

export function ResetPasswordForm({ onSubmit }: ResetPasswordFormProps) {
  const id = useId()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setError('')
    setMessage('')

    if (!onSubmit) {
      setError('A redefinição de senha ainda não está disponível.')
      return
    }

    const token = searchParams.get('token')
    if (!token) {
      setError('Token inválido. Solicite um novo link de redefinição.')
      return
    }

    const data = new FormData(event.currentTarget)
    setIsSubmitting(true)
    try {
      await onSubmit({
        token,
        newPassword: String(data.get('newPassword')),
      })
      setMessage('Senha redefinida com sucesso. Você já pode entrar na plataforma.')
    } catch (error) {
      setError(getAuthErrorMessage(error, 'Não foi possível redefinir a senha. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <header>
        <p className="font-mono text-mono-label text-chart-2">// AUTH · RESET-PASSWORD</p>
        <h1 id={`${id}-title`} className="mt-1 font-heading text-[26px] leading-8 font-semibold tracking-[-0.025em]">
          Definir nova senha
        </h1>
        <p className="mt-1 text-body-sm text-muted-foreground">
          O token chega pelo link enviado ao seu e-mail.
        </p>
      </header>

      <form
        className="mt-4 space-y-3.5"
        aria-labelledby={`${id}-title`}
        aria-busy={isSubmitting}
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-password`} className="text-label-sm">Nova senha</label>
          <Input
            id={`${id}-password`}
            name="newPassword"
            type="password"
            className="h-9 rounded-md border-ring bg-card px-3 py-2 text-body-sm placeholder:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="new-password"
            placeholder="••••••••••••"
            minLength={8}
            required
            disabled={isSubmitting}
            aria-describedby={`${id}-password-hint`}
          />
          <p id={`${id}-password-hint`} className="text-label-sm text-muted-foreground">
            Mínimo de 8 caracteres
          </p>
        </div>

        <Button type="submit" className="h-9 w-full rounded-md text-label-sm" disabled={isSubmitting}>
          {isSubmitting
            ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
            : <LockKeyhole aria-hidden="true" />}
          {isSubmitting ? 'Salvando...' : 'Salvar nova senha'}
        </Button>

        {error && (
          <div role="alert" className="flex gap-2.5 rounded-lg border border-destructive bg-destructive-subtle px-3 py-2.5 text-destructive-text">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-label-sm">{error}</p>
              {error.includes('inválido') && (
                <p className="mt-0.5 text-label-sm">Solicite um novo link de redefinição.</p>
              )}
            </div>
          </div>
        )}
        {message && <p role="status" className="text-body-sm text-success-text">{message}</p>}
      </form>

      <div className="mt-4 flex justify-center">
        <Button
          type="button"
          variant="link"
          className="h-auto min-w-0 rounded-sm p-0 text-label-md"
          onClick={() => navigate('/login')}
        >
          Voltar para o login
        </Button>
      </div>

      <div className="mt-4">
        <Separator />
        <p className="mt-3 flex items-center gap-2 font-mono text-mono-label text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-success" />
          POST /auth/reset-password {'{ token, newPassword }'}
        </p>
      </div>
    </div>
  )
}
