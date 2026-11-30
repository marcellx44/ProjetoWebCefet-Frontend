import { createBrowserRouter } from 'react-router'
import Inicio from './pages/aluno/Inicio.tsx'
import Catalogo from './pages/aluno/Catalogo.tsx'
import CursoDetalhe from './pages/aluno/CursoDetalhe.tsx'
import Matriculas from './pages/aluno/Matriculas.tsx'
import Aula from './pages/aluno/Aula.tsx'
import Avaliacoes from './pages/aluno/Avaliacoes.tsx'
import AvaliacaoDetalhe from './pages/aluno/AvaliacaoDetalhe.tsx'
import App from './App.tsx'

export const router = createBrowserRouter([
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
    element: <App />,
  },

])
