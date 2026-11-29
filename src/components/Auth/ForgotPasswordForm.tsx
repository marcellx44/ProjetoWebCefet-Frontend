import { useId, useState, type SubmitEvent } from 'react'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'

export function ForgotPasswordForm() {
  const id = useId()
  const navigate = useNavigate()
  const [requestReceived, setRequestReceived] = useState(true)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setRequestReceived(true)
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

      <form className="mt-5 space-y-4" aria-labelledby={`${id}-title`} onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-email`} className="text-label-md">E-mail</label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            className="h-9 border-ring bg-card px-3 py-2 text-body-md focus-visible:ring-1 focus-visible:ring-ring"
            autoComplete="email"
            defaultValue="ana.souza@email.com"
            placeholder="seu@email.com"
            required
            onChange={() => setRequestReceived(false)}
          />
        </div>

        <Button type="submit" className="h-9 w-full rounded-md text-label-md">
          <Mail aria-hidden="true" />
          Enviar link
        </Button>

        {requestReceived && (
          <div role="status" className="flex gap-2.5 rounded-lg bg-success-subtle px-3.5 py-3 text-success-text">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-label-md">Solicitação recebida</p>
              <p className="mt-0.5 text-body-sm">
                Se o e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.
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
