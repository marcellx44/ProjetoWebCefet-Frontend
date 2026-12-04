import { useId } from 'react'
import { Plus } from 'lucide-react'
import { CourseModuleCard, type CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import { Button } from '@/components/ui/button'

interface CourseModulesProps {
  courseId: number | string
  modules: readonly CourseModule[]
  onAddModule?: () => void
  onAddLesson?: (module: CourseModule) => void
  basePath?: string
  allowLessonPreview?: boolean
}

export function CourseModules({ courseId, modules, onAddModule, onAddLesson, basePath = '/instrutor/cursos', allowLessonPreview = false }: CourseModulesProps) {
  const titleId = useId()
  const sortedModules = [...modules].sort((first, second) => first.order - second.order)

  return (
    <section aria-labelledby={titleId} className="min-w-0 space-y-4">
      <h2 id={titleId} className="sr-only">Módulos e aulas</h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 break-all font-mono text-mono-label text-muted-foreground">
          GET /courses/{encodeURIComponent(String(courseId))}/modules
        </p>
        <Button type="button" variant="outline" size="sm" disabled={!onAddModule} onClick={onAddModule}>
          <Plus aria-hidden="true" />
          Novo módulo
        </Button>
      </div>

      {sortedModules.length > 0 ? (
        <div className="space-y-4">
          {sortedModules.map((module) => (
            <CourseModuleCard key={module.id} courseId={courseId} module={module} onAddLesson={onAddLesson} basePath={basePath} allowLessonPreview={allowLessonPreview} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-border bg-card px-4 py-8 text-center text-body-md text-muted-foreground">
          Nenhum módulo cadastrado neste curso.
        </p>
      )}
    </section>
  )
}
