import { ClipboardList, FileText, Video, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

export type CourseLessonType = 'VIDEO' | 'ARTICLE' | 'QUIZ'

export interface CourseLesson {
  id: number | string
  title: string
  content: string
  order: number
  type: CourseLessonType
}

interface CourseLessonItemProps {
  lesson: CourseLesson
  editPath?: string
}

const lessonTypes: Record<CourseLessonType, { icon: LucideIcon; label: string }> = {
  VIDEO: { icon: Video, label: 'Vídeo' },
  ARTICLE: { icon: FileText, label: 'Artigo' },
  QUIZ: { icon: ClipboardList, label: 'Quiz' },
}

export function CourseLessonItem({ lesson, editPath }: CourseLessonItemProps) {
  const { icon: Icon, label: typeLabel } = lessonTypes[lesson.type]

  const content = (
    <>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="wrap-break-word text-body-md text-foreground">{lesson.order}. {lesson.title}</p>
        <p className="font-mono text-mono-label text-muted-foreground">{typeLabel}</p>
      </div>
    </>
  )

  return (
    <li value={lesson.order}>
      {editPath ? (
        <Link
          to={editPath}
          aria-label={`Editar aula: ${lesson.title}`}
          className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {content}
        </Link>
      ) : (
        <div className="flex items-start gap-3 px-4 py-3">{content}</div>
      )}
    </li>
  )
}
