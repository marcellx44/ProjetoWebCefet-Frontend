import { CheckCircle2, ChevronDown, Circle, FileText, Play, Video } from 'lucide-react'
import type { CourseModule } from '@/types/course'
import type { Lesson } from '@/types/lesson'

interface AulaNavegacaoProps {
  courseTitle: string
  modules: CourseModule[]
  lessons: Lesson[]
  currentLessonId: number
  completedLessons: number[]
  openModules: number[]
  progress: number
  toggleModule: (moduleId: number) => void
  onSelectLesson: (lessonId: number) => void
}

export default function AulaNavegacao({
  courseTitle, modules, lessons, currentLessonId, completedLessons, openModules, progress, toggleModule, onSelectLesson,
}: AulaNavegacaoProps) {
  return (
    <aside className="flex min-h-[calc(100vh-86px)] min-w-0 flex-col overflow-hidden rounded-md border border-border bg-white max-[680px]:min-h-0" aria-label="Conteúdo do curso">
      <header className="border-b border-border px-[11px] pb-3 pt-[13px]">
        <strong className="block truncate text-[10px] font-medium text-foreground">{courseTitle}</strong>
        <div className="mt-[11px] flex items-center gap-2 font-mono text-[8px] text-[#64748b]">
          <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-[inherit] bg-chart-2" style={{ width: `${progress}%` }} /></div>
          <span>{progress}%</span>
        </div>
      </header>

      <div className="pb-2.5">
        {modules.map((module) => {
          const moduleLessons = lessons.filter((lesson) => lesson.moduleId === module.id)
          const isOpen = openModules.includes(module.id)
          return (
            <section key={module.id}>
              <button className="flex min-h-[47px] w-full cursor-pointer items-center gap-[9px] border-0 border-b border-border bg-white px-[11px] py-[7px] text-left text-inherit focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#589edb]" type="button" aria-expanded={isOpen} onClick={() => toggleModule(module.id)}>
                <span className="grid size-[23px] shrink-0 place-items-center rounded bg-secondary font-mono text-[9px] text-primary">{String(module.order).padStart(2, '0')}</span>
                <span className="grid min-w-0 flex-1 gap-0.5"><strong className="truncate text-[10px] font-medium text-foreground">{module.title}</strong><small className="font-mono text-[8px] text-[#64748b]">{module.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}</small></span>
                <ChevronDown className={`size-[13px] text-[#64748b] transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {isOpen && (
                <div className="grid">
                  {moduleLessons.map((lesson) => {
                    const isCurrent = lesson.id === currentLessonId
                    const isLessonCompleted = completedLessons.includes(lesson.id)
                    const LessonIcon = lesson.type === 'VIDEO' ? Video : lesson.type === 'QUIZ' ? Play : FileText
                    return (
                      <button className={`flex min-h-10 w-full cursor-pointer items-center gap-2 border-0 px-[9px] py-1.5 text-left text-inherit hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#589edb] ${isCurrent ? 'bg-[#edf4ff]' : 'bg-white'}`} type="button" key={lesson.id} aria-current={isCurrent ? 'page' : undefined} onClick={() => onSelectLesson(lesson.id)}>
                        <span className={`grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3 ${isLessonCompleted ? 'bg-[#00a65a] text-white' : isCurrent ? 'bg-[#19377f] text-white' : 'bg-muted text-[#64748b]'}`}>
                          {isLessonCompleted ? <CheckCircle2 aria-hidden="true" /> : isCurrent ? <Play aria-hidden="true" /> : <Circle aria-hidden="true" />}
                        </span>
                        <span className="grid min-w-0 gap-0.5"><strong className={`truncate text-[9px] ${isCurrent ? 'font-medium text-foreground' : 'font-normal text-[#526783]'}`}>{lesson.order}. {lesson.title}</strong><small className="flex items-center gap-1 text-[8px] text-[#64748b] [&_svg]:size-[10px]"><LessonIcon aria-hidden="true" />{lesson.type === 'VIDEO' ? 'Vídeo' : lesson.type === 'QUIZ' ? 'Quiz' : 'Artigo'}</small></span>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </aside>
  )
}
