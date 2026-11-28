import { createBrowserRouter, Navigate } from 'react-router'
import { Landing } from './pages/Landing/Landing.tsx'
import { NotFound } from './pages/NotFound/NotFound.tsx'
import { AppLayout } from './layouts/AppLayout.tsx'
import { Perfis } from './pages/Admin/Perfis/Perfis.tsx'
import { Painel as AdminPainel } from './pages/Admin/Painel/Painel.tsx'
import { Login } from './pages/Login/Login.tsx'
import { MeusCursos } from './pages/Instrutor/MeusCursos/MeusCursos.tsx'
import { Painel as InstrutorPainel } from './pages/Instrutor/Painel/Painel.tsx'
import { CriarCurso } from './pages/Instrutor/CriarCurso/CriarCurso.tsx'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/instrutor',
        handle: { perfil: 'instrutor', nome: 'Rafael Lima' },
        children: [
          { index: true, element: <Navigate to="painel" replace /> },
          { path: 'painel', element: <InstrutorPainel /> },
          { path: 'cursos', element: <MeusCursos /> },
          { path: 'cursos/novo', element: <CriarCurso /> },
        ],
      },
      {
        path: '/login',
        element: <Login />,
        handle: { layout: 'auth' }
      },
      {
        path: '/admin',
        element: <AdminPainel />
      },
      {
        path: '/admin/perfis',
        element: <Perfis />
      },
    ],
  },
  {
    path: '/',
    element: <Landing />
  },
  {
    path: '*',
    element: <NotFound />
  }
])
