import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut } from "lucide-react"
import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from "react-router"
import { authService } from '@/services/authService'
import { clearAuthSession, getAuthSession } from '@/lib/authSession'
import logo from '@/assets/Logo.png'
import { menuPorPerfil, nomeDoPerfil, type Perfil } from "./sidebarItems"

type AppSidebarProps = {
  perfil: Perfil
  nome: string
}

function obterIniciais(nome: string) {
  const partes = nome.trim().split(/\s+/)
  return `${partes[0]?.[0] ?? ''}${partes.length > 1 ? partes.at(-1)?.[0] ?? '' : ''}`.toUpperCase()
}

export const AppSidebar = ({ perfil, nome }: AppSidebarProps) => {
  const grupos = menuPorPerfil[perfil]
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const { pathname } = useLocation()
  const courseId = pathname.match(/^\/instrutor\/cursos\/([^/]+)\//)?.[1]
  const isCourseAssessments = /^\/instrutor\/cursos\/[^/]+\/avaliacoes\/?$/.test(pathname)

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    let logoutWarning = ''

    try {
      const session = getAuthSession()
      if (session) {
        await authService.logout({ refreshToken: session.tokens.refreshToken }, session.tokens.accessToken)
      }
    } catch {
      logoutWarning = 'Você saiu neste navegador, mas não foi possível revogar o token no servidor.'
    } finally {
      clearAuthSession()
      navigate('/login', { replace: true, state: { logoutWarning } })
    }
  }

  return (
    <Sidebar collapsible="icon" className="px-4 py-6 bg-sidebar group-data-[collapsible=icon]:px-2">
      <SidebarHeader className="group-data-[collapsible=icon]:items-center">
        <img
          src={logo}
          alt="CursosCefet"
          className="h-8 w-fit group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:object-cover group-data-[collapsible=icon]:object-left"
        />
      </SidebarHeader>
      <SidebarContent>
        {grupos.map((grupo) => (
          <SidebarGroup key={grupo.titulo}>
            <SidebarGroupLabel className="font-mono text-overline text-chart-3 opacity-70">
              {grupo.titulo}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {grupo.itens.map((item) => {
                  const url = item.url === '/instrutor/avaliacoes' && courseId
                    ? `/instrutor/cursos/${courseId}/avaliacoes`
                    : item.url
                  const isStudentAssessment = item.url === '/aluno/avaliacoes'
                    && pathname.startsWith('/aluno/avaliacoes/')

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        render={<NavLink to={url} end />}
                        isActive={pathname === url || isStudentAssessment || (
                          item.url === '/aluno/matriculas' && pathname.startsWith('/aluno/cursos/')
                        ) || (
                          item.url === '/instrutor/cursos' && pathname.startsWith('/instrutor/cursos/') && !isCourseAssessments
                        ) || (
                          item.url === '/admin/cursos' && pathname.startsWith('/admin/cursos/')
                        )}
                        tooltip={item.nome}
                        className={`h-10 gap-3 px-3 text-body-md text-chart-3 [&_svg]:size-5 hover:[&_svg]:text-highlight data-active:[&_svg]:text-highlight group-data-[collapsible=icon]:p-1.5! ${isStudentAssessment ? 'data-active:bg-[#192f73] data-active:shadow-[inset_3px_0_#ffbd3a]' : ''}`}
                      >
                        <item.icone />
                        <span>{item.nome}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="flex-row items-center gap-2.5 border-t border-primary px-2 py-3">
        <Avatar size="lg" className="rounded-lg after:hidden group-data-[collapsible=icon]:size-8!">
          <AvatarFallback className="rounded-lg bg-chart-3 text-label-md text-accent-foreground group-data-[collapsible=icon]:text-label-sm">
            {obterIniciais(nome)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
          <span className="truncate text-label-md text-sidebar-foreground">{nome}</span>
          <span className="truncate text-body-sm text-chart-3">{nomeDoPerfil[perfil]}</span>
        </div>
        <button
          type="button"
          aria-label={isLoggingOut ? 'Saindo...' : 'Sair'}
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="cursor-pointer text-chart-3 hover:text-highlight group-data-[collapsible=icon]:hidden"
        >
          <LogOut className="size-5" />
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}
