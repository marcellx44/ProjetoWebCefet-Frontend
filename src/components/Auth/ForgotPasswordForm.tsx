import { useId, useState, type SubmitEvent } from 'react'
import { ArrowLeft, CheckCircle2, LoaderCircle, Mail } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { getAuthErrorMessage } from '@/lib/authError'
import type { AuthMessageResponse, ForgotPasswordPayload } from '@/types/auth'

interface ForgotPasswordFormProps {
  onSubmit?: (payload: ForgotPasswordPayload) => AuthMessageResponse | Promise<AuthMessageResponse>
}

export function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const id = useId()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setMessage('')
    setError('')
    if (!onSubmit) {
      setError('A recuperação de senha ainda não está disponível.')
      return
    }

    const data = new FormData(event.currentTarget)
    setIsSubmitting(true)
    try {
      const response = await onSubmit({ email: String(data.get('email')).trim() })
      setMessage(response.message)
    } catch (error) {
      setError(getAuthErrorMessage(error, 'Não foi possível solicitar a recuperação de senha. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <header>
        <p className="font-mono text-mono-label text-chart-2">// AUTH · FORGOT-PASSWORD</p>
        <h1 id={`${id}-title`} className="mt-2 font-heading text-h1">Recuperar acesso</h1>
        <p className="mt-2 text-body-md text-muted-foreground">
          Informe o e-mail da conta para receber o link de redefinição.
        </p>
      </header>

      <form className="mt-5 space-y-4" aria-labelledby={`${id}-title`} aria-busy={isSubmitting} onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-email`} className="text-label-md">E-mail</label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            className="h-9 border-ring bg-card px-3 py-2 text-body-md focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="email"
            placeholder="seu@email.com"
            required
            disabled={isSubmitting}
            onChange={() => { setMessage(''); setError('') }}
          />
        </div>

        <Button type="submit" className="h-9 w-full rounded-md text-label-md" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Mail aria-hidden="true" />}
          {isSubmitting ? 'Enviando...' : 'Enviar link'}
        </Button>

        {error && <p role="alert" className="text-body-sm text-destructive-text">{error}</p>}
        {message && (
          <div role="status" className="flex gap-2.5 rounded-lg bg-success-subtle px-3.5 py-3 text-success-text">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-label-md">Solicitação recebida</p>
              <p className="mt-0.5 text-body-sm">
                {message}
              </p>
            </div>
          </div>
        )}
      </form>

      <div className="mt-4 flex justify-center">
        <Button
          type="button"
          variant="link"
          className="h-auto min-w-0 gap-1.5 rounded-sm p-0 text-label-md"
          onClick={() => navigate('/login')}
        >
          <ArrowLeft aria-hidden="true" />
          Voltar para o login
        </Button>
      </div>

      <div className="mt-4">
        <Separator />
        <p className="mt-3 flex items-center gap-2 font-mono text-mono-label text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-success" />
          POST /auth/forgot-password
        </p>
      </div>
    </div>
  )
}
