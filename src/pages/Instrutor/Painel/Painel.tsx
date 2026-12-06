import { useLocation, useNavigate, useOutletContext } from 'react-router'
import { BookOpen, CircleCheck, Eye, Plus } from 'lucide-react'
import { CoursePublicationNotice } from '@/components/CoursePublicationNotice/CoursePublicationNotice'
import { InstructorCoursesTable } from '@/components/InstructorCoursesTable/InstructorCoursesTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StateCard } from '@/components/StateCard/StateCard'
import { Button } from '@/components/ui/button'
import type {
  InstructorCourseContext,
  InstructorCoursesContext,
} from '@/components/InstructorCourseProvider/InstructorCourseProvider'

export function Painel() {
  const { courses } = useOutletContext<InstructorCoursesContext | InstructorCourseContext>()
  const location = useLocation()
  const navigate = useNavigate()
  const estatisticas = [
    { title: 'Meus cursos', value: courses.length, icon: BookOpen },
    { title: 'Publicados', value: courses.filter((course) => course.status === 'PUBLISHED').length, icon: CircleCheck },
    { title: 'Rascunhos', value: courses.filter((course) => course.status === 'DRAFT').length, icon: Eye },
  ]

  return (
    <>
      <PageHeader
        rota="// INSTRUTOR · PAINEL"
        titulo="Painel do instrutor"
        descricao="Seus cursos e o status de publicação de cada um."
        acao={
          <Button
            type="button"
            className="min-w-0 px-3 text-label-sm sm:px-5 sm:text-label-md"
            onClick={() => navigate('/instrutor/cursos/novo')}
          >
            <Plus aria-hidden="true" />
            Novo curso
          </Button>
        }
      />

      <section aria-label="Resumo dos cursos" className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {estatisticas.map((estatistica) => (
          <StateCard key={estatistica.title} {...estatistica} />
        ))}
      </section>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <InstructorCoursesTable
            courses={courses}
            onView={(curso) => navigate(`/instrutor/cursos/${encodeURIComponent(curso.id)}/editar`)}
            onEdit={(curso) => navigate(`/instrutor/cursos/${encodeURIComponent(curso.id)}/editar`)}
            onDelete={(curso) => navigate(`/instrutor/cursos/${encodeURIComponent(curso.id)}/excluir`, { state: { returnTo: location.pathname } })}
          />
        </div>
        <CoursePublicationNotice />
      </div>
    </>
  )
}
