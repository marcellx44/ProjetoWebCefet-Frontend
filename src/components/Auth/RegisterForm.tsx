import { useId, useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { getAuthErrorMessage } from '@/lib/authError'
import type { RegisterPayload } from '@/types/auth'

interface RegisterFormProps {
  onSubmit?: (details: RegisterPayload) => void | Promise<void>
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const id = useId()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    setMessage('')
    setError('')

    if (!onSubmit) {
      setMessage('O cadastro ainda não está conectado ao serviço de autenticação. Nenhum dado foi enviado.')
      return
    }

    const data = new FormData(event.currentTarget)
    const details = {
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      password: String(data.get('password')),
    }

    setIsSubmitting(true)
    try {
      await onSubmit(details)
      setMessage('Conta criada com sucesso.')
    } catch (error) {
      setError(getAuthErrorMessage(error, 'Não foi possível criar sua conta. Tente novamente.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">
      <header>
        <p className="font-mono text-mono-label text-chart-2">// AUTH · REGISTER</p>
        <h1 id={`${id}-title`} className="mt-1 font-heading text-[26px] leading-8 font-semibold tracking-[-0.025em]">Criar conta</h1>
        <p className="mt-1 text-body-sm text-muted-foreground">Toda conta nova é criada com o perfil de aluno (STUDENT).</p>
      </header>

      <form className="mt-4 space-y-3.5" aria-labelledby={`${id}-title`} aria-busy={isSubmitting} onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-name`} className="text-label-sm">Nome completo</label>
          <Input
            id={`${id}-name`}
            name="name"
            type="text"
            className="h-9 rounded-md border-border bg-card px-3 py-2 text-body-sm placeholder:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="name"
            placeholder="Ana Souza"
            maxLength={150}
            required
            disabled={isSubmitting}
            aria-describedby={`${id}-name-hint`}
          />
          <p id={`${id}-name-hint`} className="text-label-sm text-muted-foreground">Até 150 caracteres</p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-email`} className="text-label-sm">E-mail</label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            className="h-9 rounded-md border-border bg-card px-3 py-2 text-body-sm placeholder:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="email"
            placeholder="ana.souza@email.com"
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-password`} className="text-label-sm">Senha</label>
          <Input
            id={`${id}-password`}
            name="password"
            type="password"
            className="h-9 rounded-md border-border bg-card px-3 py-2 text-body-sm placeholder:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="new-password"
            placeholder="•••••••••"
            minLength={8}
            required
            disabled={isSubmitting}
            aria-describedby={`${id}-password-hint`}
          />
          <p id={`${id}-password-hint`} className="text-label-sm text-muted-foreground">Mínimo de 8 caracteres</p>
        </div>

        <Button type="submit" className="h-9 w-full rounded-md text-label-sm" disabled={isSubmitting}>
          {isSubmitting
            ? <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
            : <ArrowRight aria-hidden="true" />}
          {isSubmitting ? 'Criando conta...' : 'Criar conta'}
        </Button>

        {error && <p role="alert" className="text-body-sm text-destructive-text">{error}</p>}
        <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{message}</p>
      </form>

      <p className="mt-4 flex flex-wrap items-center justify-center gap-1 text-body-sm text-muted-foreground">
        Já tem conta?
        <Link to="/login" className="rounded-sm text-label-md text-primary underline-offset-4 hover:underline">Entrar</Link>
      </p>

      <div className="mt-4">
        <Separator />
        <p className="mt-2 flex flex-wrap items-center gap-2 font-mono text-mono-label text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-success" />
          POST /auth/register
          <ArrowRight aria-hidden="true" className="size-3" />
          201
        </p>
      </div>
    </div>
  )
}
