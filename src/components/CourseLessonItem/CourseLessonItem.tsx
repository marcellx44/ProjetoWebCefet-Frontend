import { FileText, Video } from 'lucide-react'

export interface CourseLesson {
  id: number | string
  title: string
  order: number
  type: 'VIDEO' | 'ARTICLE'
}

interface CourseLessonItemProps {
  lesson: CourseLesson
}

export function CourseLessonItem({ lesson }: CourseLessonItemProps) {
  const Icon = lesson.type === 'VIDEO' ? Video : FileText
  const typeLabel = lesson.type === 'VIDEO' ? 'Vídeo' : 'Artigo'

  return (
    <li value={lesson.order} className="flex items-start gap-3 px-4 py-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="wrap-break-word text-body-md text-foreground">{lesson.order}. {lesson.title}</p>
        <p className="font-mono text-mono-label text-muted-foreground">{typeLabel}</p>
      </div>
    </li>
  )
}
