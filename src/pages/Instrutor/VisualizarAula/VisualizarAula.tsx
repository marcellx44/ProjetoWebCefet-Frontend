import { useOutletContext, useParams } from 'react-router'
import { ArrowLeft, FileText, Play } from 'lucide-react'
import { Link } from 'react-router'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import type { CourseLesson } from '@/components/CourseLessonItem/CourseLessonItem'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Button } from '@/components/ui/button'
import { getYoutubeEmbedUrl } from '@/lib/youtube'

export function VisualizarAula({ basePath = '/instrutor/cursos' }: { basePath?: string }) {
  const { course } = useOutletContext<InstructorCourseContext>()
  const { aulaId } = useParams<{ aulaId: string }>()
  const module = course.modules.find((item) => item.lessons.some((lesson) => String(lesson.id) === aulaId))
  const lesson = module?.lessons.find((item) => String(item.id) === aulaId) as CourseLesson | undefined
  const backPath = `${basePath}/${encodeURIComponent(String(course.id))}/editar`

  if (!lesson || !module) {
    return (
      <div className="space-y-4 pb-8">
        <PageHeader rota="// CURSOS · AULAS" titulo="Aula não encontrada" descricao="Não encontramos essa aula neste curso." />
        <Button render={<Link to={backPath} />}><ArrowLeft aria-hidden="true" />Voltar ao curso</Button>
      </div>
    )
  }

  const embedUrl = lesson.type === 'VIDEO' ? getYoutubeEmbedUrl(lesson.content) : null

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <PageHeader
        rota={`// CURSO ${course.id} · MÓDULO ${module.order} · AULA ${lesson.order}`}
        titulo={lesson.title}
        descricao={`${course.title} · ${module.title} · ${lesson.type}`}
        acao={<Button variant="outline" render={<Link to={backPath} />}><ArrowLeft aria-hidden="true" />Voltar ao curso</Button>}
      />

      {lesson.type === 'VIDEO' ? (
        embedUrl ? (
          <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
            <iframe className="size-full border-0" src={embedUrl} title={lesson.title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          </div>
        ) : (
          <div className="grid aspect-video place-items-center rounded-lg bg-muted p-6 text-center text-body-md text-muted-foreground">
            <div className="space-y-2">
              <Play aria-hidden="true" className="mx-auto size-10" />
              <p className="m-0">Esta aula não tem uma URL válida do YouTube cadastrada.</p>
              <Button variant="outline" render={<Link to={`${basePath}/${encodeURIComponent(String(course.id))}/aulas/${encodeURIComponent(String(lesson.id))}/editar`} />}>Editar aula</Button>
            </div>
          </div>
        )
      ) : (
        <article className="min-h-48 rounded-lg border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2 text-label-md text-foreground"><FileText aria-hidden="true" />{lesson.type === 'QUIZ' ? 'Conteúdo do quiz' : 'Conteúdo da aula'}</div>
          <p className="m-0 whitespace-pre-wrap text-body-md leading-relaxed text-foreground">{lesson.content || 'Nenhum conteúdo cadastrado para esta aula.'}</p>
        </article>
      )}
    </div>
  )
}
