import { useState, type FormEvent } from 'react'
import { Check, LockKeyhole } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Navigate } from 'react-router'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession, saveAuthSession } from '@/lib/authSession'
import { userService } from '@/services/userService'

export interface DadosPerfil {
  id: number
  name: string
  email: string
  roleName: string
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/)
  return `${partes[0]?.[0] ?? ''}${partes.length > 1 ? partes.at(-1)?.[0] ?? '' : ''}`.toUpperCase()
}

export function Perfil() {
  const session = getAuthSession()
  if (!session) return <Navigate to="/login" replace />
  const tokens = session.tokens
  const authUser = session.user

  const roleName = {
    ADMIN: 'Administrador',
    INSTRUCTOR: 'Instrutor',
    STUDENT: 'Aluno',
  }[authUser.profile.role]

  function atualizarSessao(name: string, email: string) {
    saveAuthSession(tokens, { ...authUser, name, email })
  }

  return <ConteudoPerfil
    usuario={{ id: authUser.id, name: authUser.name, email: authUser.email, roleName }}
    accessToken={tokens.accessToken}
    onProfileUpdated={atualizarSessao}
  />
}

export function ConteudoPerfil({
  usuario,
  accessToken,
  onProfileUpdated,
}: {
  usuario: DadosPerfil
  accessToken: string
  onProfileUpdated: (name: string, email: string) => void
}) {
  const [name, setName] = useState(usuario.name)
  const [email, setEmail] = useState(usuario.email)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  async function salvarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileError('')
    setProfileMessage('')
    try {
      const updatedUser = await userService.updateOwnProfile(
        usuario.id,
        { name: name.trim(), email: email.trim() },
        accessToken,
      )
      setName(updatedUser.name)
      setEmail(updatedUser.email)
      onProfileUpdated(updatedUser.name, updatedUser.email)
      setProfileMessage('Perfil atualizado com sucesso.')
    } catch (error: unknown) {
      setProfileError(getAuthErrorMessage(error, 'Não foi possível atualizar o perfil.'))
    } finally {
      setSavingProfile(false)
    }
  }

  async function atualizarSenha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingPassword(true)
    setPasswordError('')
    setPasswordMessage('')
    try {
      const response = await userService.updateOwnPassword(
        usuario.id,
        { currentPassword, newPassword },
        accessToken,
      )
      setCurrentPassword('')
      setNewPassword('')
      setPasswordMessage(response.message)
    } catch (error: unknown) {
      setPasswordError(getAuthErrorMessage(error, 'Não foi possível atualizar a senha.'))
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <section className="min-w-0 bg-background px-6 pb-7 pt-5 text-foreground max-[560px]:px-4">
      <header>
        <p className="font-mono text-mono-label text-muted-foreground">// CONTA · PERFIL</p>
        <h1 className="mt-1 font-heading text-h1">Perfil</h1>
        <p className="mt-2 text-body-sm text-muted-foreground">Seus dados de acesso. O perfil (papel) só pode ser alterado por um administrador.</p>
      </header>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 border-t border-border pt-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(260px,0.9fr)]">
        <section className="rounded-md border border-border bg-card p-5" aria-labelledby="perfil-nome">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <Avatar className="size-12 rounded-md bg-chart-3 after:hidden">
              <AvatarFallback className="rounded-md bg-transparent text-label-md text-sidebar">{iniciais(name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h2 id="perfil-nome" className="font-heading text-h4">{name}</h2>
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-mono-label text-muted-foreground">{usuario.roleName.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <form className="mt-4 space-y-3" onSubmit={salvarPerfil}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="perfil-nome-input" className="text-label-sm">Nome</label>
              <Input id="perfil-nome-input" name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={150} required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="perfil-email-input" className="text-label-sm">E-mail</label>
              <Input id="perfil-email-input" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={200} required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-mono-label text-muted-foreground">PATCH /users/{usuario.id} {'{ name, email }'}</span>
              <Button type="submit" size="sm" disabled={savingProfile} className="h-8 rounded-md bg-[#19377f] px-4 text-label-sm hover:bg-primary">
                <Check aria-hidden="true" />{savingProfile ? 'Salvando…' : 'Salvar'}
              </Button>
            </div>
            {profileError && <p role="alert" className="text-body-sm text-destructive">{profileError}</p>}
            {profileMessage && <p role="status" className="text-body-sm text-success">{profileMessage}</p>}
          </form>
        </section>

        <section className="rounded-md border border-border bg-card p-5" aria-labelledby="senha-titulo">
          <p className="font-mono text-mono-label text-muted-foreground">// ALTERAR SENHA</p>
          <h2 id="senha-titulo" className="sr-only">Alterar senha</h2>
          <form className="mt-3 space-y-3" onSubmit={atualizarSenha}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="senha-atual" className="text-label-sm">Senha atual</label>
              <Input id="senha-atual" name="currentPassword" type="password" autoComplete="current-password" placeholder="••••••••••" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="senha-nova" className="text-label-sm">Nova senha</label>
              <Input id="senha-nova" name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} placeholder="••••••••••" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
              <span className="text-label-sm text-muted-foreground">Mínimo de 8 caracteres</span>
            </div>
            <Button type="submit" disabled={savingPassword} className="h-9 w-full rounded-md bg-[#19377f] text-label-sm hover:bg-primary">
              <LockKeyhole aria-hidden="true" />{savingPassword ? 'Atualizando…' : 'Atualizar senha'}
            </Button>
            <p className="font-mono text-mono-label text-muted-foreground">PATCH /users/{usuario.id}/password</p>
            {passwordError && <p role="alert" className="text-body-sm text-destructive">{passwordError}</p>}
            {passwordMessage && <p role="status" className="text-body-sm text-success">{passwordMessage}</p>}
          </form>
        </section>
      </div>
    </section>
  )
}
