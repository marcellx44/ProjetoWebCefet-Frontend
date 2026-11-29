import { createBrowserRouter, Navigate } from 'react-router'
import { Landing } from './pages/Landing/Landing.tsx'
import { NotFound } from './pages/NotFound/NotFound.tsx'
import { AppLayout } from './layouts/AppLayout.tsx'
import { Perfis } from './pages/Admin/Perfis/Perfis.tsx'
import { Login } from './pages/Login/Login.tsx'
import { MeusCursos } from './pages/Instrutor/MeusCursos/MeusCursos.tsx'
import { Painel } from './pages/Instrutor/Painel/Painel.tsx'
import { CriarCurso } from './pages/Instrutor/CriarCurso/CriarCurso.tsx'
import { EditarCurso } from './pages/Instrutor/EditarCurso/EditarCurso.tsx'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/instrutor',
        handle: { perfil: 'instrutor', nome: 'Rafael Lima' },
        children: [
          { index: true, element: <Navigate to="painel" replace /> },
          { path: 'painel', element: <Painel /> },
          { path: 'cursos', element: <MeusCursos /> },
          { path: 'cursos/novo', element: <CriarCurso /> },
          { path: 'cursos/:id/editar', element: <EditarCurso /> },
        ],
      },
      {
        path: '/login',
        element: <Login />,
        handle: { layout: 'auth' }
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
