import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { LessonForm, type LessonFormValues } from '@/components/LessonForm/LessonForm'
import { ModuleForm } from '@/components/ModuleForm/ModuleForm'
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

export function EditarAula({ basePath = '/instrutor/cursos' }: { basePath?: string }) {
  const { course, updateLesson, updateModule } = useOutletContext<InstructorCourseContext>()
  const { aulaId } = useParams<{ aulaId: string }>()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const editorPath = `${basePath}/${encodeURIComponent(String(course.id))}/editar`
  const lessonModule = course.modules.find((module) => module.lessons.some((lesson) => String(lesson.id) === aulaId))
  const lesson = lessonModule?.lessons.find((item) => String(item.id) === aulaId)

  if (!lesson || !lessonModule) {
    return (
      <div className="space-y-4 pb-8">
        <PageHeader
          rota="// INSTRUTOR · AULAS · EDITAR"
          titulo="Aula não encontrada"
          descricao="Não encontramos essa aula neste curso."
        />
        <Button render={<Link to={editorPath} />}>Voltar para Módulos e aulas</Button>
      </div>
    )
  }

  const moduleId = searchParams.get('moduleId')
  const selectedModule = moduleId === null ? lessonModule
    : course.modules.find((module) => String(module.id) === moduleId)
  const lessonId = lesson.id

  function selectModule(id: number | string | null) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (id === null) next.delete('moduleId')
      else next.set('moduleId', String(id))
      return next
    }, { replace: true })
  }

  async function handleSaveLesson(values: LessonFormValues) {
    await updateLesson(lessonId, values)
    navigate(editorPath)
  }

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <div className="space-y-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={editorPath} />}>{course.title}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={editorPath} />}>Módulos e aulas</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Editar aula</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · AULAS · EDITAR"
          titulo="Editar aula"
          descricao="Altere título, tipo, conteúdo e ordem da aula. Mudar a ordem reorganiza as demais aulas do módulo."
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <LessonForm
            key={lesson.id}
            mode="edit"
            lessonId={lesson.id}
            modules={course.modules}
            defaultValues={{ ...lesson, moduleId: lessonModule.id }}
            selectedModuleId={selectedModule?.id ?? null}
            onModuleChange={selectModule}
            onSubmit={handleSaveLesson}
            onCancel={() => navigate(editorPath)}
          />
        </div>

        <aside aria-label="Editar módulo" className="min-w-0">
          {selectedModule ? (
            <ModuleForm
              key={selectedModule.id}
              mode="edit"
              moduleId={selectedModule.id}
              courseId={course.id}
              defaultValues={selectedModule}
              onSubmit={(values) => updateModule(selectedModule.id, values)}
            />
          ) : (
            <p className="rounded-lg border border-border bg-card p-5 text-body-md text-muted-foreground">
              Selecione um módulo para editar seus dados.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
