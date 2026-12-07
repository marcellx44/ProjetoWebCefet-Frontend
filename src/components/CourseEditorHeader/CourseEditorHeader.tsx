import { Link } from 'react-router'
import { Check } from 'lucide-react'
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
import { Button } from '@/components/ui/button'

interface CourseEditorHeaderProps {
  course: Pick<InstructorCourseContext['course'], 'id' | 'title' | 'category' | 'level' | 'status'>
  onSave: () => void
  basePath?: string
}

export function CourseEditorHeader({ course, onSave, basePath = '/instrutor/cursos' }: CourseEditorHeaderProps) {
  const editorPath = `${basePath}/${encodeURIComponent(String(course.id))}/editar`
  const statusLabel = course.status === 'PUBLISHED' ? 'publicado' : 'rascunho'

  return (
    <div className="space-y-2">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to={basePath} />}>Meus cursos</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to={editorPath} />}>{course.title}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Editar</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageHeader
        rota={`// INSTRUTOR · CURSOS · ${course.id}`}
        titulo={course.title}
        descricao={`${course.category} · ${course.level} · ${statusLabel}.`}
        acao={(
          <Button type="button" size="lg" onClick={onSave}>
            <Check aria-hidden="true" />
            Editar detalhes
          </Button>
        )}
      />
    </div>
  )
}
