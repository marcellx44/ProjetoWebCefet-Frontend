import type { ReactNode } from 'react'
import { AppSidebar } from '../Sidebar/AppSidebar'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { SidebarProvider, SidebarTrigger } from '../ui/sidebar'
import { obterUsuarioAtual, type Usuario } from '../../data/usuarioAtual'

type LayoutAlunoProps = {
  caminho: string
  children: ReactNode
  className?: string
  usuario?: Usuario
  menuMobile?: boolean
}

function LayoutAluno({ caminho, children, className = '', usuario = obterUsuarioAtual(), menuMobile = false }: LayoutAlunoProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar perfil="aluno" nome={usuario.nome} />
        <main className={`min-w-0 flex-1 bg-background ${className}`}>
          <header className="flex min-h-12 items-center justify-between border-b border-border bg-card px-[22px] py-1.5 font-mono text-mono-label text-muted-foreground max-[560px]:px-[14px]">
            <div className="flex min-w-0 items-center gap-2">
              {menuMobile && <SidebarTrigger className="shrink-0 md:hidden" aria-label="Abrir menu" />}
              <span className="truncate">{caminho}</span>
            </div>
            <div className="flex min-w-0 items-center gap-2 font-sans text-foreground">
              <Avatar className="size-9 shrink-0 rounded-[5px] bg-chart-3 text-sidebar after:hidden">
                <AvatarFallback className="size-full rounded-[5px] bg-transparent p-0 text-mono-label leading-none text-inherit">
                  {usuario.iniciais}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col gap-0.5 text-label-sm leading-tight">
                <strong className="truncate font-medium text-foreground">{usuario.nome}</strong>
                <span className="text-mono-label text-muted-foreground">{usuario.funcao}</span>
              </div>
            </div>
          </header>
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}

export default LayoutAluno
