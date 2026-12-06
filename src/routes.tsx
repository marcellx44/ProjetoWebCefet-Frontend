import { createBrowserRouter, Navigate } from 'react-router'

import { Landing } from './pages/Landing/Landing.tsx'
import { NotFound } from './pages/NotFound/NotFound.tsx'
import { Forbidden } from './pages/Forbidden/Forbidden.tsx'
import { AppLayout } from './layouts/AppLayout.tsx'

import { Perfis } from './pages/Admin/Perfis/Perfis.tsx'
import { PermissoesPerfil } from './pages/Admin/PermissoesPerfil/PermissoesPerfil.tsx'
import { Painel as AdminPainel } from './pages/Admin/Painel/Painel.tsx'
import { Usuarios } from './pages/Admin/Usuarios/Usuarios.tsx'
import { Categorias } from './pages/Admin/Categorias/Categorias.tsx'
import { CertificadosAdmin } from './pages/Admin/Certificados/Certificados.tsx'
import { Permissoes } from './pages/Admin/Permissoes/Permissoes.tsx'
import { Matriculas as AdminMatriculas } from './pages/Admin/Matriculas/Matriculas.tsx'
import { Login } from './pages/Login/Login.tsx'
import { Register } from './pages/Register/Register.tsx'
import { ForgotPassword } from './pages/ForgotPassword/ForgotPassword.tsx'
import { ResetPassword } from './pages/ResetPassword/ResetPassword.tsx'
import { Perfil } from './pages/Perfil/Perfil.tsx'

import { MeusCursos } from './pages/Instrutor/MeusCursos/MeusCursos.tsx'
import { Painel } from './pages/Instrutor/Painel/Painel.tsx'
import { CriarCurso } from './pages/Instrutor/CriarCurso/CriarCurso.tsx'
import { EditarCurso } from './pages/Instrutor/EditarCurso/EditarCurso.tsx'
import { ExcluirCurso } from './pages/Instrutor/ExcluirCurso/ExcluirCurso.tsx'
import { NovaAula } from './pages/Instrutor/NovaAula/NovaAula.tsx'
import { EditarAula } from './pages/Instrutor/EditarAula/EditarAula.tsx'
import { AvaliacoesCurso } from './pages/Instrutor/AvaliacoesCurso/AvaliacoesCurso.tsx'
import { PerguntasAvaliacao } from './pages/Instrutor/PerguntasAvaliacao/PerguntasAvaliacao.tsx'
import { Progresso } from './pages/Instrutor/Progresso/Progresso.tsx'
import { Alunos } from './pages/Instrutor/Alunos/Alunos.tsx'
import { AvaliacoesInstrutor } from './pages/Instrutor/Avaliacoes/Avaliacoes.tsx'
import { Tentativas } from './pages/Instrutor/Tentativas/Tentativas.tsx'
import { CursosAdmin } from './pages/Admin/Cursos/Cursos.tsx'
import { VisualizarAula } from './pages/Instrutor/VisualizarAula/VisualizarAula.tsx'

import {
  InstructorCourseProvider,
  InstructorCoursesProvider,
} from './components/InstructorCourseProvider/InstructorCourseProvider.tsx'

import Inicio from './pages/Aluno/Inicio/Inicio.tsx'
import Catalogo from './pages/Aluno/Cursos/Catalogo.tsx'
import CursoDetalhe from './pages/Aluno/Cursos/CursoDetalhe.tsx'
import Matriculas from './pages/Aluno/Matriculas/Matriculas.tsx'
import Aula from './pages/Aluno/Aula/Aula.tsx'
import Avaliacoes from './pages/Aluno/Avaliacoes/Avaliacoes.tsx'
import AvaliacaoDetalhe from './pages/Aluno/Avaliacoes/AvaliacaoDetalhe.tsx'
import Certificados from './pages/Aluno/Certificados/Certificados.tsx'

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
          { path: 'progresso', element: <Progresso /> },
          { path: 'alunos', element: <Alunos /> },
          { path: 'avaliacoes', element: <AvaliacoesInstrutor /> },
          { path: 'cursos/:courseId/avaliacoes/:assessmentId/tentativas', element: <Tentativas /> },
          { path: 'cursos/novo', element: <CriarCurso /> },
          {
            path: 'cursos/:id',
            element: <InstructorCourseProvider />,
            children: [
              { path: 'editar', element: <EditarCurso /> },
              { path: 'excluir', element: <ExcluirCurso /> },
              { path: 'aulas/:aulaId', element: <VisualizarAula /> },
              { path: 'aulas/nova', element: <NovaAula /> },
              { path: 'aulas/:aulaId/editar', element: <EditarAula /> },
              { path: 'avaliacoes', element: <AvaliacoesCurso /> },
              { path: 'avaliacoes/:assessmentId/perguntas', element: <PerguntasAvaliacao /> },
            ],
          },
        ],
      },
      {
        path: '/login',
        element: <Login />,
        handle: { layout: 'auth' },
      },
      {
        path: '/register',
        element: <Register />,
        handle: { layout: 'auth' }
      },
      {
        path: '/forgot-password',
        element: <ForgotPassword />,
        handle: { layout: 'auth' }
      },
      {
        path: '/reset-password',
        element: <ResetPassword />,
        handle: { layout: 'auth' }
      },
      {
        path: '/perfil',
        element: <Perfil />,
      },
      {
        path: '/aluno',
        element: <Navigate to="/aluno/inicio" replace />,
      },
      {
        path: '/admin',
        element: <AdminPainel />,
      },
      {
        path: '/admin/cursos',
        element: <InstructorCoursesProvider />,
        children: [
          { index: true, element: <CursosAdmin /> },
          {
            path: ':id',
            element: <InstructorCourseProvider />,
            children: [
              { path: 'editar', element: <EditarCurso basePath="/admin/cursos" /> },
              { path: 'excluir', element: <ExcluirCurso basePath="/admin/cursos" /> },
              { path: 'aulas/:aulaId', element: <VisualizarAula basePath="/admin/cursos" /> },
              { path: 'aulas/nova', element: <NovaAula basePath="/admin/cursos" /> },
              { path: 'aulas/:aulaId/editar', element: <EditarAula basePath="/admin/cursos" /> },
            ],
          },
        ],
      },
      {
        path: '/admin/perfis',
        element: <Perfis />,
      },
      {
        path: '/admin/perfis/:id',
        element: <PermissoesPerfil />,
      },
      {
        path: '/admin/usuarios',
        element: <Usuarios />,
      },
      {
        path: '/admin/categorias',
        element: <Categorias />,
      },
      {
        path: '/admin/permissoes',
        element: <Permissoes />,
      },
      {
        path: '/admin/matriculas',
        element: <AdminMatriculas />,
      },
      {
        path: '/admin/certificados',
        element: <CertificadosAdmin />,
      },
    ],
  },
  {
    path: '/aluno/inicio',
    element: <Inicio />,
  },
  {
    path: '/aluno/catalogo',
    element: <Catalogo />,
  },
  {
    path: '/aluno/matriculas',
    element: <Matriculas />,
  },
  {
    path: '/aluno/avaliacoes',
    element: <Avaliacoes />,
  },
  {
    path: '/aluno/certificados',
    element: <Certificados />,
  },
  {
    path: '/aluno/avaliacoes/:id',
    element: <AvaliacaoDetalhe />,
  },
  {
    path: '/aluno/cursos/:id/aulas/:aulaId',
    element: <Aula />,
  },
  {
    path: '/aluno/cursos/:id',
    element: <CursoDetalhe />,
  },
  {
    path: '/',
    element: <Landing />,
  },
  {
    path: '/403',
    element: <Forbidden />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
])
