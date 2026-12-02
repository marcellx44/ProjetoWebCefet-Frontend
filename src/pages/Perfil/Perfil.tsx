import { useState, type SubmitEvent } from 'react'
import { Check, LockKeyhole } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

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
  return <ConteudoPerfil usuario={{ id: 1, name: 'Maria Silva', email: 'maria.silva@cefet.br', roleName: 'Administrador' }} />
}


//log do daniel mota: Tirar essas funções de perfil quando autorização for feita
// a estrura de /perfil vai usar o usuario auntenticado e nao uma rota de cargo pra testar
//isso foi feito apenas para facilitar a desenvolvimento da tela
export function PerfilAluno() {
  return <ConteudoPerfil usuario={{ id: 2, name: 'João Santos', email: 'joao.santos@cefet.br', roleName: 'Aluno' }} />
}

export function PerfilInstrutor() {
  return <ConteudoPerfil usuario={{ id: 3, name: 'Rafael Lima', email: 'rafael.lima@cefet.br', roleName: 'Instrutor' }} />
}

export function ConteudoPerfil({ usuario }: { usuario: DadosPerfil }) {
  const [mensagemPerfil, setMensagemPerfil] = useState('')
  const [mensagemSenha, setMensagemSenha] = useState('')

  function salvarPerfil(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setMensagemPerfil('A atualização ainda não está conectada ao serviço de usuários. Nenhum dado foi enviado.')
  }

  function atualizarSenha(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setMensagemSenha('A alteração de senha ainda não está conectada ao serviço de autenticação. Nenhum dado foi enviado.')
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
              <AvatarFallback className="rounded-md bg-transparent text-label-md text-sidebar">{iniciais(usuario.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h2 id="perfil-nome" className="font-heading text-h4">{usuario.name}</h2>
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-mono-label text-muted-foreground">{usuario.roleName.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <form className="mt-4 space-y-3" onSubmit={salvarPerfil}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="perfil-nome-input" className="text-label-sm">Nome</label>
              <Input id="perfil-nome-input" name="name" defaultValue={usuario.name} autoComplete="name" className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="perfil-email-input" className="text-label-sm">E-mail</label>
              <Input id="perfil-email-input" name="email" type="email" defaultValue={usuario.email} autoComplete="email" className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-mono-label text-muted-foreground">PATCH /users/{usuario.id} {'{ name, email }'}</span>
              <Button type="submit" size="sm" className="h-8 rounded-md bg-[#19377f] px-4 text-label-sm hover:bg-primary">
                <Check aria-hidden="true" /> Salvar
              </Button>
            </div>
            <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{mensagemPerfil}</p>
          </form>
        </section>

        <section className="rounded-md border border-border bg-card p-5" aria-labelledby="senha-titulo">
          <p className="font-mono text-mono-label text-muted-foreground">// ALTERAR SENHA</p>
          <h2 id="senha-titulo" className="sr-only">Alterar senha</h2>
          <form className="mt-3 space-y-3" onSubmit={atualizarSenha}>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="senha-atual" className="text-label-sm">Senha atual</label>
              <Input id="senha-atual" name="currentPassword" type="password" autoComplete="current-password" placeholder="••••••••••" required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="senha-nova" className="text-label-sm">Nova senha</label>
              <Input id="senha-nova" name="newPassword" type="password" autoComplete="new-password" minLength={8} placeholder="••••••••••" required className="h-9 rounded-md border-border bg-card px-3 text-body-sm" />
              <span className="text-label-sm text-muted-foreground">Mínimo de 8 caracteres</span>
            </div>
            <Button type="submit" className="h-9 w-full rounded-md bg-[#19377f] text-label-sm hover:bg-primary">
              <LockKeyhole aria-hidden="true" /> Atualizar senha
            </Button>
            <p className="font-mono text-mono-label text-muted-foreground">PATCH /users/{usuario.id}/password</p>
            <p role="status" className="text-body-sm text-muted-foreground empty:hidden">{mensagemSenha}</p>
          </form>
        </section>
      </div>
    </section>
  )
}
