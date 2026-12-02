import { Outlet, useLocation, useMatches } from 'react-router'
import { AppSidebar } from '@/components/Sidebar/AppSidebar'
import { Header } from '@/components/Header/Header'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { nomeDoPerfil, type Perfil } from '@/components/Sidebar/sidebarItems'

interface AppLayoutHandle {
  layout?: 'auth'
  perfil?: Perfil
  nome?: string
}

export const AppLayout = () => {
  const location = useLocation()
  const handles = useMatches().map((match) => match.handle as AppLayoutHandle | undefined)
  const isAuthPage = handles.some((handle) => handle?.layout === 'auth')
  const routeHandle = handles.findLast((handle) => handle?.perfil)
  const perfilDaRota: Perfil = location.pathname === '/aluno' || location.pathname.startsWith('/aluno/')
    ? 'aluno'
    : location.pathname.startsWith('/instrutor')
      ? 'instrutor'
      : 'admin'
  const perfil = routeHandle?.perfil ?? perfilDaRota
  const nome = routeHandle?.nome ?? (perfil === 'instrutor' ? 'Rafael Lima' : perfil === 'aluno' ? 'João Santos' : 'Maria Silva')
  const cargo = perfil === 'admin' ? 'Admin' : nomeDoPerfil[perfil]

  if (isAuthPage) return <Outlet />

  return (
    <SidebarProvider style={{ "--sidebar-width-icon": "4rem" } as React.CSSProperties}>
      <AppSidebar perfil={perfil} nome={nome} />
      <SidebarInset className="min-w-0">
        <Header rota={location.pathname} nome={nome} cargo={cargo} />
        {perfil === 'instrutor' ? (
          <div className="px-4 pt-3 md:hidden"><SidebarTrigger aria-label="Abrir menu" /></div>
        ) : <SidebarTrigger />}
        <div className={perfil === 'instrutor'
          ? 'flex min-w-0 flex-col gap-6 px-4 py-7 sm:px-8'
          : 'flex flex-col gap-6 px-8 pt-7'}>
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
