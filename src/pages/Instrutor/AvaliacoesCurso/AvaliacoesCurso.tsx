import { Link, useOutletContext } from 'react-router'
import { CourseAssessments } from '@/components/CourseAssessments/CourseAssessments'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export function AvaliacoesCurso() {
  const { course, updateAssessment } = useOutletContext<InstructorCourseContext>()
  const editorPath = `/instrutor/cursos/${encodeURIComponent(String(course.id))}/editar`

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <div className="space-y-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/instrutor/cursos" />}>Meus cursos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={editorPath} />}>{course.title}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Avaliações</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · AVALIAÇÕES"
          titulo={`Avaliações · ${course.title}`}
          descricao="Avaliações de módulo (MODULE) e avaliação final (FINAL) do curso."
        />
      </div>

      <CourseAssessments
        courseId={course.id}
        modules={course.modules}
        assessments={course.assessments}
        onSave={updateAssessment}
      />
    </div>
  )
}
