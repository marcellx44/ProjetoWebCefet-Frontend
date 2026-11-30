import { useId, useState, type SubmitEvent } from 'react'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { FormField } from '@/components/FormField/FormField'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import type { CreateUserPayload, UserStatus } from '@/types/user'

export type NovoUsuarioError = 'email-em-uso' | 'falha-no-envio'

export interface NovoUsuarioPerfil {
  id: number
  name: string
}

export interface NovoUsuarioValues {
  payload: CreateUserPayload
  status: UserStatus
}

interface NovoUsuarioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  perfis: readonly NovoUsuarioPerfil[]
  onSubmit: (values: NovoUsuarioValues) => void | NovoUsuarioError | Promise<void | NovoUsuarioError>
}

type Campo = 'name' | 'email' | 'password' | 'profileId'
type ErrosDosCampos = Partial<Record<Campo, string>>

const mensagensDeErro: Record<NovoUsuarioError, { titulo: string; descricao: string }> = {
  'email-em-uso': {
    titulo: '409 · e-mail já cadastrado',
    descricao: 'Já existe um usuário com esse e-mail na plataforma.',
  },
  'falha-no-envio': {
    titulo: 'Não foi possível criar o usuário',
    descricao: 'Tente novamente em instantes.',
  },
}

const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const estiloDoCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'
const estiloDeErro = 'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20'

function NovoUsuarioForm({ perfis, onSubmit }: Pick<NovoUsuarioDialogProps, 'perfis' | 'onSubmit'>) {
  const id = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profileId, setProfileId] = useState<number | null>(null)
  const [ativo, setAtivo] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<ErrosDosCampos>({})
  const [erroDeEnvio, setErroDeEnvio] = useState<NovoUsuarioError | null>(null)

  function limparErro(campo: Campo) {
    setErros((atual) => ({ ...atual, [campo]: undefined }))
    setErroDeEnvio(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando) return

    const novosErros: ErrosDosCampos = {}
    if (!name.trim()) novosErros.name = 'O nome é obrigatório.'
    else if (name.trim().length > 150) novosErros.name = 'Use no máximo 150 caracteres.'
    if (!emailValido.test(email.trim())) novosErros.email = 'Informe um e-mail válido.'
    else if (email.trim().length > 200) novosErros.email = 'Use no máximo 200 caracteres.'
    if (password.length < 8) novosErros.password = 'A senha precisa ter pelo menos 8 caracteres.'
    else if (password.length > 72) novosErros.password = 'Use no máximo 72 caracteres.'
    if (profileId === null) novosErros.profileId = 'Selecione um perfil.'

    setErros(novosErros)
    setErroDeEnvio(null)

    const primeiroCampoInvalido = Object.keys(novosErros)[0]
    if (primeiroCampoInvalido || profileId === null) {
      if (primeiroCampoInvalido) document.getElementById(`${id}-${primeiroCampoInvalido}`)?.focus()
      return
    }

    setEnviando(true)
    try {
      const resultado = await onSubmit({
        payload: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          profileId,
        },
        status: ativo ? 'ACTIVE' : 'INACTIVE',
      })
      setErroDeEnvio(resultado ?? null)
    } catch {
      setErroDeEnvio('falha-no-envio')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form aria-label="Novo usuário" aria-busy={enviando} noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <DialogBody>
        <FormField id={`${id}-name`} label="Nome completo" error={erros.name}>
          {(control) => (
            <Input
              {...control}
              name="name"
              autoComplete="name"
              className={estiloDoCampo}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                limparErro('name')
              }}
              disabled={enviando}
            />
          )}
        </FormField>

        <FormField
          id={`${id}-email`}
          label="E-mail"
          hint="Precisa ser único na plataforma"
          error={erros.email}
          invalid={erroDeEnvio === 'email-em-uso'}
        >
          {(control) => (
            <Input
              {...control}
              name="email"
              type="email"
              autoComplete="off"
              className={estiloDoCampo}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                limparErro('email')
              }}
              disabled={enviando}
            />
          )}
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id={`${id}-password`} label="Senha inicial" hint="Mínimo de 8 caracteres" error={erros.password}>
            {(control) => (
              <Input
                {...control}
                name="password"
                type="password"
                autoComplete="new-password"
                className={estiloDoCampo}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  limparErro('password')
                }}
                disabled={enviando}
              />
            )}
          </FormField>

          <FormField id={`${id}-profileId`} label="Perfil" error={erros.profileId}>
            {(control) => (
              <Select<number>
                name="profileId"
                value={profileId}
                items={perfis.map((perfil) => ({ value: perfil.id, label: perfil.name }))}
                onValueChange={(value) => {
                  setProfileId(value)
                  limparErro('profileId')
                }}
                disabled={enviando || perfis.length === 0}
              >
                <SelectTrigger {...control} className={`${estiloDoCampo} ${estiloDeErro}`}>
                  <SelectValue placeholder="Selecione um perfil" />
                </SelectTrigger>
                <SelectContent>
                  {perfis.map((perfil) => (
                    <SelectItem key={perfil.id} value={perfil.id}>{perfil.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>
        </div>

        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p id={`${id}-status-label`} className="text-label-md">Usuário ativo</p>
            <p id={`${id}-status-hint`} className="text-body-sm text-muted-foreground">
              status: {ativo ? 'ACTIVE' : 'INACTIVE'} · inativos não conseguem fazer login
            </p>
          </div>
          <Switch
            checked={ativo}
            aria-labelledby={`${id}-status-label`}
            onCheckedChange={setAtivo}
            disabled={enviando}
            aria-describedby={`${id}-status-hint`}
          />
        </div>

        {erroDeEnvio && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>{mensagensDeErro[erroDeEnvio].titulo}</AlertTitle>
            <AlertDescription>{mensagensDeErro[erroDeEnvio].descricao}</AlertDescription>
          </Alert>
        )}
      </DialogBody>

      <DialogFooter>
        <Kbd>esc</Kbd>
        <div className="flex-1" />
        <DialogClose
          render={
            <Button
              type="button"
              variant="outline"
              className="h-9 w-30 min-w-0 rounded-md border-input bg-card px-4 text-label-sm"
              disabled={enviando}
            />
          }
        >
          Cancelar
        </DialogClose>
        <Button type="submit" className="h-9 w-30 min-w-0 rounded-md px-4 text-label-sm" disabled={enviando}>
          {enviando && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {enviando ? 'Criando...' : 'Criar usuário'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function NovoUsuarioDialog({ open, onOpenChange, perfis, onSubmit }: NovoUsuarioDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <p className="font-mono text-mono-sm whitespace-pre text-muted-foreground">POST /users  →  201 · requer users:create</p>
          <DialogTitle>Novo usuário</DialogTitle>
          <DialogDescription>
            O usuário recebe o perfil escolhido e pode entrar com o e-mail e a senha definidos.
          </DialogDescription>
        </DialogHeader>
        <NovoUsuarioForm perfis={perfis} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  )
}
