import { createBrowserRouter, Navigate } from 'react-router'
import { Landing } from './pages/Landing/Landing.tsx'
import { NotFound } from './pages/NotFound/NotFound.tsx'
import { AppLayout } from './layouts/AppLayout.tsx'
import { Perfis } from './pages/Admin/Perfis/Perfis.tsx'
import { Painel as AdminPainel } from './pages/Admin/Painel/Painel.tsx'
import { Usuarios } from './pages/Admin/Usuarios/Usuarios.tsx'
import { Categorias } from './pages/Admin/Categorias/Categorias.tsx'
import { Login } from './pages/Login/Login.tsx'
import { MeusCursos } from './pages/Instrutor/MeusCursos/MeusCursos.tsx'
import { Painel } from './pages/Instrutor/Painel/Painel.tsx'
import { CriarCurso } from './pages/Instrutor/CriarCurso/CriarCurso.tsx'
import { EditarCurso } from './pages/Instrutor/EditarCurso/EditarCurso.tsx'
import { NovaAula } from './pages/Instrutor/NovaAula/NovaAula.tsx'
import { InstructorCourseProvider, InstructorCoursesProvider } from './components/InstructorCourseProvider/InstructorCourseProvider.tsx'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/instrutor',
        element: <InstructorCoursesProvider />,
        handle: { perfil: 'instrutor', nome: 'Rafael Lima' },
        children: [
          { index: true, element: <Navigate to="painel" replace /> },
          { path: 'painel', element: <Painel /> },
          { path: 'cursos', element: <MeusCursos /> },
          { path: 'cursos/novo', element: <CriarCurso /> },
          {
            path: 'cursos/:id',
            element: <InstructorCourseProvider />,
            children: [
              { path: 'editar', element: <EditarCurso /> },
              { path: 'aulas/nova', element: <NovaAula /> },
            ],
          },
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
      {
        path: '/admin/usuarios',
        element: <Usuarios />
      },
      {
        path: '/admin/categorias',
        element: <Categorias />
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
