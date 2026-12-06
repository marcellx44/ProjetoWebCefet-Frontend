import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { AlertCircle, ChevronDown, ChevronRight } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { getAuthSession } from '../../../lib/authSession'
import { getAuthErrorMessage } from '../../../lib/authError'
import { courseService } from '../../../services/courseService'
import { lessonService } from '../../../services/lessonService'
import { getYoutubeVideoId } from '../../../lib/youtube'
import type { Course, CourseCategory, CourseModule, Enrollment } from '../../../types/course'
import type { Lesson } from '../../../types/lesson'

function CursoDetalhe() {
  const { id } = useParams()
  const courseId = Number(id)
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [course, setCourse] = useState<Course | null>(null)
  const [category, setCategory] = useState<CourseCategory | null>(null)
  const [modules, setModules] = useState<CourseModule[]>([])
  const [lessonsByModule, setLessonsByModule] = useState<Record<number, Lesson[]>>({})
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [loadedRequest, setLoadedRequest] = useState('')
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const requestKey = `${accessToken ?? ''}:${courseId}:${retry}`
  const loading = loadedRequest !== requestKey

  useEffect(() => {
    if (!accessToken || !Number.isInteger(courseId) || courseId < 1) return
    let active = true
    Promise.all([
      courseService.getById(courseId, accessToken),
      courseService.listModules(courseId, accessToken),
      courseService.listCategories(accessToken),
      courseService.getOwnEnrollment(courseId, accessToken),
    ]).then(async ([courseData, moduleData, categoryData, enrollmentData]) => {
      const canWatch = enrollmentData?.status === 'ACTIVE' || enrollmentData?.status === 'COMPLETED'
      const lessonEntries = canWatch
        ? await Promise.all(moduleData.map(async (module) => {
          const lessonData = await lessonService.list(accessToken, { moduleId: module.id, page: 1, limit: 100 })
          return [module.id, lessonData.data.filter((lesson) => lesson.type === 'VIDEO' && getYoutubeVideoId(lesson.content))] as const
        }))
        : []
      if (!active) return
      setCourse(courseData)
      setModules(moduleData)
      setLessonsByModule(Object.fromEntries(lessonEntries))
      setCategory(categoryData.find(({ id: categoryId }) => categoryId === courseData.categoryId) ?? null)
      setEnrollment(enrollmentData)
      setError('')
      setLoadedRequest(requestKey)
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar os dados deste curso.'))
        setLoadedRequest(requestKey)
      }
    })
    return () => { active = false }
  }, [accessToken, courseId, requestKey, retry])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  if (loading && Number.isInteger(courseId) && courseId > 0) {
    return <LayoutAluno caminho={`~/aluno/cursos/${id}`}><p className="px-[22px] py-5 text-[13px] text-[#64748b]" role="status">Carregando curso…</p></LayoutAluno>
  }
  if (error || !course) {
    return <LayoutAluno caminho={`~/aluno/cursos/${id}`}><div className="px-[22px] py-5"><p className="text-destructive" role="alert">{error || (Number.isInteger(courseId) && courseId > 0 ? 'Curso não encontrado.' : 'Identificador de curso inválido.')}</p><button className="mr-4 text-primary underline" type="button" onClick={() => setRetry((count) => count + 1)}>Tentar novamente</button><Link className="text-primary" to="/aluno/catalogo">Voltar ao catálogo</Link></div></LayoutAluno>
  }

  const categoryName = category?.name ?? `Categoria ${course.categoryId}`
  const levelName = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' }[course.level]
  const statusName = enrollment?.status === 'ACTIVE' ? 'Ativa' : enrollment?.status === 'COMPLETED' ? 'Concluída' : enrollment?.status === 'CANCELLED' ? 'Cancelada' : null

  return (
    <LayoutAluno caminho={`~/aluno/cursos/${course.id}`}>
      <div className="px-[22px] pb-[30px] pt-5 max-[760px]:px-[14px] max-[760px]:pb-6 max-[760px]:pt-[18px]">
        <nav className="mb-2.5 flex min-w-0 items-center gap-[7px] text-[10px] text-[#64748b] [&_a]:text-inherit [&_a]:no-underline [&_a:hover]:text-primary [&_a:hover]:underline [&_svg]:size-3 [&_strong]:font-medium [&_strong]:text-foreground" aria-label="Navegação estrutural">
          <Link to="/aluno/catalogo">Catálogo</Link><ChevronRight aria-hidden="true" /><span>{categoryName}</span><ChevronRight aria-hidden="true" /><strong className="truncate">{course.title}</strong>
        </nav>

        <header>
          <p className="mb-1 font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// CURSO · {course.id}</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">{course.title}</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">{course.description}</span>
        </header>

        <Separator className="mb-[14px] mt-[17px]" />
        <div className="mb-[17px] flex flex-wrap gap-1.5 [&>span]:rounded-[3px] [&>span]:border [&>span]:border-border [&>span]:px-[7px] [&>span]:py-[3px] [&>span]:font-mono [&>span]:text-[8px] [&>span]:uppercase [&>span]:leading-[1.2] [&>span]:text-[#64748b] [&>span:first-child]:border-transparent [&>span:first-child]:bg-secondary [&>span:first-child]:text-primary [&>span:last-child]:border-transparent [&>span:last-child]:bg-success-subtle [&>span:last-child]:text-success">
          <span>{categoryName}</span><span>{levelName}</span><span>● PUBLICADO</span>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 min-[761px]:grid-cols-[minmax(0,1fr)_250px]">
          <section aria-labelledby="modulos-titulo">
            <div className="mb-[9px] flex items-center justify-between gap-3 max-[760px]:items-start max-[760px]:flex-col"><h2 className="m-0 text-xs font-medium text-foreground" id="modulos-titulo">Conteúdo do curso</h2><code className="font-mono text-[8px] text-[#64748b]">GET /courses/{course.id}/modules</code></div>
            {modules.length ? <div className="grid gap-2">{modules.map((module) => (
              <details className="group overflow-hidden rounded-md border border-[#d3deea] bg-white" key={module.id}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-[9px] px-2.5 py-[7px] marker:hidden">
                  <span className="grid size-[23px] shrink-0 place-items-center rounded bg-secondary font-mono text-[9px] text-primary">{String(module.order).padStart(2, '0')}</span>
                  <span className="grid min-w-0 flex-1 gap-0.5"><strong className="text-[10px] font-medium text-foreground">{module.title}</strong><small className="font-mono text-[8px] text-[#64748b]">{module.status === 'ACTIVE' ? 'módulo ativo' : 'módulo inativo'}</small></span>
                  <ChevronDown className="size-[13px] text-[#64748b] transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                {(module.description || (lessonsByModule[module.id]?.length ?? 0) > 0) && (
                  <div className="grid gap-3 border-t border-border px-[42px] py-3">
                    {module.description && <p className="m-0 text-[10px] text-[#64748b]">{module.description}</p>}
                    {lessonsByModule[module.id]?.map((lesson) => (
                      <Link
                        className="inline-flex h-8 w-fit items-center justify-center gap-1.5 rounded-[5px] bg-[#19377f] px-3 text-[10px] font-medium text-white no-underline hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb]"
                        key={lesson.id}
                        to={`/aluno/cursos/${course.id}/aulas/${lesson.id}`}
                      >
                        Assistir vídeo: {lesson.title}
                      </Link>
                    ))}
                  </div>
                )}
              </details>
            ))}</div> : <p className="text-[10px] text-[#64748b]">Este curso ainda não possui módulos disponíveis.</p>}
            <p className="mb-0 mt-2.5 font-mono text-[8px] leading-[1.5] text-[#64748b]">As aulas e o progresso aparecem conforme sua matrícula e as permissões da conta.</p>
          </section>

          <aside className="rounded-md border border-border bg-white p-[14px]" aria-label="Informações da matrícula">
            <h2 className="mb-2.5 mt-0 font-mono text-[9px] font-medium tracking-[0.04em] text-[#526783]">// SUA MATRÍCULA</h2>
            <div className="flex items-start gap-2 rounded-[5px] border border-border p-[9px]">
              <AlertCircle className="size-[14px] shrink-0 text-foreground" aria-hidden="true" />
              <div><strong className="text-[9px] font-medium text-foreground">{statusName ? `Matrícula ${statusName.toLowerCase()}` : 'Você ainda não está matriculado'}</strong><p className="mb-0 mt-1 text-[9px] leading-[1.45] text-[#64748b]">{enrollment?.status === 'ACTIVE' ? 'Continue o curso para atualizar seu progresso.' : enrollment?.status === 'COMPLETED' ? 'Você concluiu este curso.' : enrollment?.status === 'CANCELLED' ? 'Sua matrícula está cancelada.' : 'A matrícula é feita por um instrutor ou administrador do curso.'}</p></div>
            </div>
            <dl className="my-2 mb-2.5">
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">categoria</dt><dd className="m-0 text-foreground">{categoryName}</dd></div>
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">nível</dt><dd className="m-0 text-foreground">{levelName.toUpperCase()}</dd></div>
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">status</dt><dd className="m-0 text-foreground">{course.isPublished ? 'publicado' : 'não publicado'}</dd></div>
              {enrollment && <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">progresso</dt><dd className="m-0 text-foreground">{enrollment.progress}%</dd></div>}
            </dl>
            <code className="font-mono text-[8px] text-[#64748b]">GET /courses/{course.id}</code>
          </aside>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default CursoDetalhe
