import { Link, useNavigate, useOutletContext } from 'react-router'
import { CourseForm } from '@/components/CourseForm/CourseForm'
import type { InstructorCoursesContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export function CriarCurso() {
  const navigate = useNavigate()
  const { categories, createCourse } = useOutletContext<InstructorCoursesContext>()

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
              <BreadcrumbLink render={<Link to="/instrutor/cursos" />}>Cursos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Novo</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · CURSOS · NOVO"
          titulo="Criar curso"
          descricao="O curso é criado como rascunho e você fica como instrutor."
        />
      </div>

      <CourseForm
        categories={categories.map((category) => ({ ...category, isActive: category.status === 'ACTIVE' }))}
        onCancel={() => navigate('/instrutor/cursos')}
        onSubmit={async (values) => {
          const course = await createCourse(values)
          navigate(`/instrutor/cursos/${course.id}/editar`)
        }}
      />

    </div>
  )
}
