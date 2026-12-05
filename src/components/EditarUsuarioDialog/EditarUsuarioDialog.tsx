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
import type { UpdateUserPayload, User, UserProfile, UserStatus } from '@/types/user'

export type EditarUsuarioError = 'email-em-uso' | 'ultimo-admin' | 'proprio-usuario' | 'falha-no-envio'

export interface EditarUsuarioValues {
  payload: UpdateUserPayload
  status?: UserStatus
}

interface EditarUsuarioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  usuario: User | null
  perfis: readonly UserProfile[]
  onSubmit: (
    usuario: User,
    values: EditarUsuarioValues,
  ) => void | EditarUsuarioError | Promise<void | EditarUsuarioError>
}

type EditarUsuarioFormProps = Pick<EditarUsuarioDialogProps, 'onOpenChange' | 'perfis' | 'onSubmit'> & {
  usuario: User
}

type Campo = 'name' | 'email'
type ErrosDosCampos = Partial<Record<Campo, string>>

const mensagensDeErro: Record<EditarUsuarioError, { titulo: string; descricao: string }> = {
  'email-em-uso': {
    titulo: '409 · e-mail já cadastrado',
    descricao: 'Já existe um usuário com esse e-mail na plataforma.',
  },
  'ultimo-admin': {
    titulo: '409 · último administrador ativo',
    descricao: 'A plataforma precisa de pelo menos um administrador ativo.',
  },
  'proprio-usuario': {
    titulo: '403 · este é o seu usuário',
    descricao: 'Você não pode inativar a própria conta.',
  },
  'falha-no-envio': {
    titulo: 'Não foi possível salvar as alterações',
    descricao: 'Tente novamente em instantes.',
  },
}

const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const estiloDoCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'

const EditarUsuarioForm = ({ usuario, perfis, onOpenChange, onSubmit }: EditarUsuarioFormProps) => {
  const id = useId()
  const [name, setName] = useState(usuario.name)
  const [email, setEmail] = useState(usuario.email)
  const [profileId, setProfileId] = useState(usuario.profile.id)
  const [ativo, setAtivo] = useState(usuario.status === 'ACTIVE')
  const [enviando, setEnviando] = useState(false)
  const [erros, setErros] = useState<ErrosDosCampos>({})
  const [erroDeEnvio, setErroDeEnvio] = useState<EditarUsuarioError | null>(null)

  function limparErro(campo: Campo) {
    setErros((atual) => ({ ...atual, [campo]: undefined }))
    setErroDeEnvio(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando) return

    const nomeLimpo = name.trim()
    const emailLimpo = email.trim().toLowerCase()
    const novosErros: ErrosDosCampos = {}
    if (!nomeLimpo) novosErros.name = 'O nome é obrigatório.'
    else if (nomeLimpo.length > 150) novosErros.name = 'Use no máximo 150 caracteres.'
    if (!emailValido.test(emailLimpo)) novosErros.email = 'Informe um e-mail válido.'
    else if (emailLimpo.length > 200) novosErros.email = 'Use no máximo 200 caracteres.'

    setErros(novosErros)
    setErroDeEnvio(null)

    const primeiroCampoInvalido = Object.keys(novosErros)[0]
    if (primeiroCampoInvalido) {
      document.getElementById(`${id}-${primeiroCampoInvalido}`)?.focus()
      return
    }

    const payload: UpdateUserPayload = {}
    if (nomeLimpo !== usuario.name) payload.name = nomeLimpo
    if (emailLimpo !== usuario.email) payload.email = emailLimpo
    if (profileId !== usuario.profile.id) payload.profileId = profileId

    const novoStatus: UserStatus = ativo ? 'ACTIVE' : 'INACTIVE'
    const status = novoStatus === usuario.status ? undefined : novoStatus

    if (Object.keys(payload).length === 0 && !status) {
      onOpenChange(false)
      return
    }

    setEnviando(true)
    try {
      const resultado = await onSubmit(usuario, { payload, status })
      setErroDeEnvio(resultado ?? null)
    } catch {
      setErroDeEnvio('falha-no-envio')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form aria-label="Editar usuário" aria-busy={enviando} noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <DialogBody>
        <FormField id={`${id}-name`} label="Nome completo" error={erros.name}>
          {(control) => (
            <Input
              {...control}
              name="name"
              autoComplete="off"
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

        <FormField id={`${id}-email`} label="E-mail" error={erros.email} invalid={erroDeEnvio === 'email-em-uso'}>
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

        <FormField id={`${id}-profileId`} label="Perfil" hint="Trocar o perfil substitui todas as permissões do usuário">
          {(control) => (
            <Select<number>
              name="profileId"
              value={profileId}
              items={perfis.map((perfil) => ({ value: perfil.id, label: perfil.name }))}
              onValueChange={(value) => {
                if (value !== null) setProfileId(value)
                setErroDeEnvio(null)
              }}
              disabled={enviando}
            >
              <SelectTrigger {...control} className={estiloDoCampo}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {perfis.map((perfil) => (
                  <SelectItem key={perfil.id} value={perfil.id}>{perfil.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p id={`${id}-status-label`} className="text-label-md">Usuário ativo</p>
            <p id={`${id}-status-hint`} className="text-body-sm text-muted-foreground">
              PATCH /users/{usuario.id}/status · requer users:status
            </p>
          </div>
          <Switch
            checked={ativo}
            onCheckedChange={(valor) => {
              setAtivo(valor)
              setErroDeEnvio(null)
            }}
            disabled={enviando}
            aria-labelledby={`${id}-status-label`}
            aria-describedby={`${id}-status-hint`}
          />
        </div>

        <Alert variant="warning" role="note">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>Sessões abertas</AlertTitle>
          <AlertDescription>Ao inativar, o usuário perde o acesso no próximo refresh do token.</AlertDescription>
        </Alert>

        {erroDeEnvio && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>{mensagensDeErro[erroDeEnvio].titulo}</AlertTitle>
            <AlertDescription>{mensagensDeErro[erroDeEnvio].descricao}</AlertDescription>
          </Alert>
        )}
      </DialogBody>

      <DialogFooter>
        <Kbd className="max-sm:hidden">esc</Kbd>
        <div className="flex-1" />
        <DialogClose
          render={
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-md border-input bg-card px-4 text-label-sm"
              disabled={enviando}
            />
          }
        >
          Cancelar
        </DialogClose>
        <Button type="submit" className="h-9 rounded-md px-4 text-label-sm" disabled={enviando}>
          {enviando && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
          {enviando ? 'Salvando...' : 'Salvar alterações'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export const EditarUsuarioDialog = ({ open, onOpenChange, usuario, perfis, onSubmit }: EditarUsuarioDialogProps) => {
  if (!usuario) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <p className="font-mono text-mono-sm text-muted-foreground sm:whitespace-pre">
            {`PATCH /users/${usuario.id}  →  200 · requer users:update`}
          </p>
          <DialogTitle>Editar usuário</DialogTitle>
          <DialogDescription>
            Altere os dados de cadastro, o perfil de acesso e o status. A senha é trocada pelo próprio usuário.
          </DialogDescription>
        </DialogHeader>
        <EditarUsuarioForm
          key={usuario.id}
          usuario={usuario}
          perfis={perfis}
          onOpenChange={onOpenChange}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  )
}
