import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { LessonForm, type LessonFormValues } from '@/components/LessonForm/LessonForm'
import { ModuleForm, type ModuleFormValues } from '@/components/ModuleForm/ModuleForm'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export function NovaAula({ basePath = '/instrutor/cursos' }: { basePath?: string }) {
  const { course, createModule, createLesson } = useOutletContext<InstructorCourseContext>()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleFormRef = useRef<HTMLElement>(null)
  const coursePath = `${basePath}/${encodeURIComponent(String(course.id))}`
  const editorPath = `${coursePath}/editar`
  const selectedModule = course.modules.find((module) => String(module.id) === searchParams.get('moduleId'))
  const nextModuleOrder = course.modules.reduce((last, module) => Math.max(last, module.order), 0) + 1

  useEffect(() => {
    if (hash === '#novo-modulo') {
      moduleFormRef.current?.querySelector<HTMLInputElement>('input[name="title"]')?.focus()
    }
  }, [hash])

  function selectModule(moduleId: number | string | null) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (moduleId === null) next.delete('moduleId')
      else next.set('moduleId', String(moduleId))
      return next
    }, { replace: true })
  }

  async function handleCreateModule(values: ModuleFormValues) {
    const module = await createModule(values)
    selectModule(module.id)
  }

  async function handleCreateLesson(values: LessonFormValues) {
    await createLesson(values)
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
              <BreadcrumbPage>Nova aula</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · AULAS · NOVA"
          titulo="Nova aula"
          descricao="Adicione uma aula a um módulo. Sem ordem informada, ela entra no final."
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <LessonForm
            modules={course.modules}
            selectedModuleId={selectedModule?.id ?? null}
            onModuleChange={selectModule}
            onSubmit={handleCreateLesson}
            onCancel={() => navigate(editorPath)}
          />
        </div>

        <aside ref={moduleFormRef} id="novo-modulo" aria-label="Criar módulo" className="min-w-0">
          <ModuleForm
            courseId={course.id}
            defaultValues={{ order: nextModuleOrder }}
            onSubmit={handleCreateModule}
          />
        </aside>
      </div>
    </div>
  )
}
