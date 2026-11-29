import type { ReactNode } from 'react'
import { AppSidebar } from '../Sidebar/AppSidebar'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { SidebarProvider } from '../ui/sidebar'
import './LayoutAluno.css'

type IdentidadeUsuario = {
  nome: string
  iniciais: string
  funcao: string
}

type LayoutAlunoProps = {
  caminho: string
  children: ReactNode
  className?: string
  usuario?: IdentidadeUsuario
}

const usuarioPadrao: IdentidadeUsuario = {
  nome: 'Ana Souza',
  iniciais: 'AS',
  funcao: 'Aluna',
}

function LayoutAluno({ caminho, children, className = '', usuario = usuarioPadrao }: LayoutAlunoProps) {
  return (
    <SidebarProvider>
      <div className="layout-aluno">
        <AppSidebar />
        <main className={`conteudo-aluno ${className}`}>
          <header className="layout-aluno__topbar">
            <span>{caminho}</span>
            <div className="layout-aluno__usuario">
              <Avatar className="layout-aluno__avatar after:hidden">
                <AvatarFallback className="layout-aluno__iniciais">{usuario.iniciais}</AvatarFallback>
              </Avatar>
              <div className="layout-aluno__usuario-texto">
                <strong>{usuario.nome}</strong>
                <span>{usuario.funcao}</span>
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
