import { ChevronDown, Plus } from 'lucide-react'
import { CourseLessonItem, type CourseLesson } from '@/components/CourseLessonItem/CourseLessonItem'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'

export interface CourseModule {
  id: number | string
  title: string
  order: number
  status: 'ACTIVE' | 'INACTIVE'
  lessons: readonly CourseLesson[]
}

interface CourseModuleCardProps {
  courseId?: number | string
  module: CourseModule
  defaultOpen?: boolean
  onAddLesson?: (module: CourseModule) => void
  basePath?: string
  allowLessonPreview?: boolean
}

export function CourseModuleCard({ courseId, module, defaultOpen = true, onAddLesson, basePath = '/instrutor/cursos', allowLessonPreview = false }: CourseModuleCardProps) {
  const lessons = [...module.lessons].sort((first, second) => first.order - second.order)

  return (
    <article className="min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
      <Collapsible defaultOpen={defaultOpen}>
        <h3>
          <CollapsibleTrigger>
            <span className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-secondary font-mono text-mono-sm text-secondary-foreground">
                {String(module.order).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block wrap-break-word text-label-md text-foreground">{module.title}</span>
                <span className="block font-mono text-mono-label text-muted-foreground">
                  order {module.order} · {module.status}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 -rotate-90 text-muted-foreground transition-transform group-data-panel-open/collapsible-trigger:rotate-0 motion-reduce:transition-none"
              />
            </span>
          </CollapsibleTrigger>
        </h3>

        <CollapsibleContent>
          <Separator />
          {lessons.length > 0 ? (
            <ol aria-label={`Aulas do módulo ${module.title}`}>
              {lessons.map((lesson) => (
                <CourseLessonItem
                  key={lesson.id}
                  lesson={lesson}
                  editPath={courseId === undefined ? undefined
                    : `${basePath}/${encodeURIComponent(String(courseId))}/aulas/${encodeURIComponent(String(lesson.id))}/editar`}
                    viewPath={allowLessonPreview && courseId !== undefined
                      ? `${basePath}/${encodeURIComponent(String(courseId))}/aulas/${encodeURIComponent(String(lesson.id))}`
                      : undefined}
                />
              ))}
            </ol>
          ) : (
            <p className="px-4 py-4 text-body-sm text-muted-foreground">Nenhuma aula cadastrada neste módulo.</p>
          )}
          <Separator />
          <div className="px-4 py-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Nova aula no módulo ${module.title}`}
              disabled={!onAddLesson}
              onClick={() => onAddLesson?.(module)}
            >
              <Plus aria-hidden="true" />
              Nova aula
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </article>
  )
}
