import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  FileText,
  Play,
  Video,
} from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { getYoutubeEmbedUrl } from '../../../lib/youtube'
import { courseService } from '../../../services/courseService'
import { lessonService } from '../../../services/lessonService'
import { progressService } from '../../../services/progressService'
import type { Course, CourseModule, Enrollment } from '../../../types/course'
import type { Lesson } from '../../../types/lesson'
import type { Progress } from '../../../types/progress'

function Aula() {
  const { id, aulaId } = useParams()
  const navigate = useNavigate()
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const courseId = Number(id)
  const lessonId = Number(aulaId)
  const [course, setCourse] = useState<Course | null>(null)
  const [modules, setModules] = useState<CourseModule[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [progressRecords, setProgressRecords] = useState<Progress[]>([])
  const [enrollmentId, setEnrollmentId] = useState<number | null>(null)
  const [enrollmentStatus, setEnrollmentStatus] = useState<Enrollment['status'] | null>(null)
  const [completedLessons, setCompletedLessons] = useState<number[]>([])
  const [openModules, setOpenModules] = useState<number[]>([])
  const [savingProgress, setSavingProgress] = useState(false)
  const [progressError, setProgressError] = useState('')
  const [loadedRequest, setLoadedRequest] = useState('')
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const requestKey = `${accessToken ?? ''}:${courseId}:${lessonId}:${retry}`
  const loading = loadedRequest !== requestKey

  useEffect(() => {
    if (!accessToken) return
    if (!Number.isInteger(courseId) || courseId < 1 || !Number.isInteger(lessonId) || lessonId < 1) {
      setLoadedRequest(requestKey)
      return
    }

    let active = true
    Promise.all([
      courseService.getById(courseId, accessToken),
      courseService.listModules(courseId, accessToken),
      courseService.getOwnEnrollment(courseId, accessToken),
    ]).then(async ([courseData, moduleData, enrollmentData]) => {
      if (!enrollmentData || !['ACTIVE', 'COMPLETED'].includes(enrollmentData.status)) {
        throw new Error('Você precisa ter uma matrícula ativa para acessar esta aula.')
      }
      const [lessonPages, progressData] = await Promise.all([
        Promise.all(moduleData.map((module) =>
          lessonService.list(accessToken, { moduleId: module.id, page: 1, limit: 100 }),
        )),
        progressService.listByCourse(courseId, accessToken),
      ])
      const lessonData = lessonPages.flatMap(({ data }) => data)

      if (!active) return
      setCourse(courseData)
      setModules(moduleData)
      setLessons(lessonData)
      setProgressRecords(progressData)
      setEnrollmentId(enrollmentData.id)
      setEnrollmentStatus(enrollmentData.status)
      setCompletedLessons(progressData.filter((progress) => progress.completed).map((progress) => progress.lessonId))
      const currentLesson = lessonData.find((lesson) => lesson.id === lessonId)
      setOpenModules(currentLesson ? [currentLesson.moduleId] : [])
      setError('')
      setLoadedRequest(requestKey)
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar esta aula.'))
        setLoadedRequest(requestKey)
      }
    })

    return () => { active = false }
  }, [accessToken, courseId, lessonId, requestKey, retry])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  if (loading) {
    return <LayoutAluno caminho={`~/aluno/cursos/${id}/aulas/${aulaId}`}><p className="p-6 text-[13px] text-[#64748b]" role="status">Carregando aula…</p></LayoutAluno>
  }

  if (error) {
    return (
      <LayoutAluno caminho={`~/aluno/cursos/${id}/aulas/${aulaId}`}>
        <div className="p-6">
          <p className="text-destructive" role="alert">{error}</p>
          <button className="mr-4 text-primary underline" type="button" onClick={() => setRetry((count) => count + 1)}>Tentar novamente</button>
          <Link className="text-primary" to="/aluno/matriculas">Voltar aos meus cursos</Link>
        </div>
      </LayoutAluno>
    )
  }

  const currentLesson = lessons.find((lesson) => lesson.id === lessonId)
  if (!course || !currentLesson) {
    return (
      <LayoutAluno caminho={`~/aluno/cursos/${id}/aulas/${aulaId}`}>
        <div className="p-6">
          <p className="text-foreground">Aula não encontrada neste curso.</p>
          <Link className="text-primary" to={course ? `/aluno/cursos/${course.id}` : '/aluno/matriculas'}>Voltar ao curso</Link>
        </div>
      </LayoutAluno>
    )
  }

  const currentLessonId = currentLesson.id
  const moduleForLesson = modules.find((module) => module.id === currentLesson.moduleId)
  const currentIndex = lessons.findIndex((lesson) => lesson.id === currentLesson.id)
  const nextLesson = lessons[currentIndex + 1]
  const isCompleted = completedLessons.includes(currentLesson.id)
  const completedCount = lessons.filter((lesson) => completedLessons.includes(lesson.id)).length
  const progress = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0
  const videoEmbedUrl = currentLesson.type === 'VIDEO' ? getYoutubeEmbedUrl(currentLesson.content) : null

  function toggleModule(moduleId: number) {
    setOpenModules((open) => open.includes(moduleId)
      ? open.filter((value) => value !== moduleId)
      : [...open, moduleId])
  }

  function toggleCompleted() {
    if (!accessToken || !enrollmentId || savingProgress || enrollmentStatus === 'COMPLETED') return
    const existingProgress = progressRecords.find((progress) => progress.lessonId === currentLessonId)

    setSavingProgress(true)
    setProgressError('')
    const request = existingProgress
      ? progressService.update(existingProgress.id, { completed: !isCompleted }, accessToken)
      : progressService.create({ enrollmentId, lessonId: currentLessonId }, accessToken)

    request.then(async () => {
      const [updatedProgress, updatedEnrollment] = await Promise.all([
        progressService.listByCourse(courseId, accessToken),
        courseService.getOwnEnrollment(courseId, accessToken),
      ])
      setProgressRecords(updatedProgress)
      setEnrollmentStatus(updatedEnrollment?.status ?? null)
      setCompletedLessons(updatedProgress.filter((progress) => progress.completed).map((progress) => progress.lessonId))
    }).catch((requestError: unknown) => {
      setProgressError(getAuthErrorMessage(requestError, 'Não foi possível salvar o progresso desta aula.'))
    }).finally(() => setSavingProgress(false))
  }

  return (
    <LayoutAluno caminho={`~/aluno/cursos/${course.id}/aulas/${currentLesson.id}`}>
      <div className="grid min-h-[calc(100vh-46px)] grid-cols-[minmax(0,1fr)_240px] items-stretch gap-[17px] px-[22px] py-5 pr-[25px] max-[900px]:grid-cols-[minmax(0,1fr)_230px] max-[900px]:gap-3 max-[900px]:px-4 max-[680px]:grid-cols-1 max-[680px]:px-[14px] max-[680px]:pb-6 max-[680px]:pt-[18px]">
        <section className="min-w-0" aria-label="Conteúdo da aula">
          <nav className="mb-[13px] flex min-w-0 items-center gap-2 font-mono text-[9px] text-[#64748b] max-[420px]:gap-[5px] max-[420px]:text-[8px]" aria-label="Navegação estrutural">
            <Link className="truncate text-inherit no-underline hover:text-primary" to="/aluno/matriculas">~/meus-cursos</Link>
            <span>/</span>
            <Link className="truncate text-inherit no-underline hover:text-primary" to={`/aluno/cursos/${course.id}`}>{course.title.toLowerCase().replaceAll(' ', '-')}</Link>
            <span>/</span>
            <strong className="whitespace-nowrap font-medium text-primary">aula-{String(currentLesson.order).padStart(2, '0')}</strong>
          </nav>

          <div className="relative aspect-video w-full overflow-hidden rounded-md bg-[#0d2a42]" aria-label={`Player da aula ${currentLesson.title}`}>
            {currentLesson.type === 'VIDEO' && videoEmbedUrl ? (
              <iframe className="block size-full border-0" src={videoEmbedUrl} title={`Vídeo: ${currentLesson.title}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
            ) : currentLesson.type === 'VIDEO' ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-5 text-center text-xs text-chart-3">
                <Video aria-hidden="true" className="size-[34px]" />
                <span>Esta aula ainda não tem uma URL válida do YouTube cadastrada.</span>
              </div>
            ) : currentLesson.type === 'QUIZ' ? (
              <div className="flex h-full flex-col items-center justify-center gap-2.5 text-xs text-chart-3"><Play aria-hidden="true" className="size-[34px]" /><span>Quiz da aula</span></div>
            ) : (
              <div className="h-full overflow-y-auto bg-white p-5 text-sm leading-relaxed text-foreground"><FileText aria-hidden="true" className="mb-3 size-6 text-primary" /><p className="whitespace-pre-wrap">{currentLesson.content}</p></div>
            )}
          </div>

          <div className="mt-[15px] flex items-center justify-between gap-[14px] max-[900px]:items-start max-[900px]:flex-col max-[680px]:gap-3">
            <div>
              <h1 className="m-0 text-base font-semibold leading-[1.35] text-foreground">{currentLesson.order}. {currentLesson.title}</h1>
              <p className="mb-0 mt-[3px] text-[9px] text-[#64748b]">{moduleForLesson?.title} · {currentLesson.type === 'VIDEO' ? 'Vídeo' : currentLesson.type === 'QUIZ' ? 'Quiz' : 'Artigo'}</p>
            </div>
            <div className="flex shrink-0 gap-1.5 max-[680px]:w-full max-[420px]:flex-col max-[420px]:items-stretch">
              <button className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border px-3 text-[9px] text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-60 max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto ${isCompleted ? 'border-[#b9e6c8] bg-[#f0fbf4] text-success' : 'border-[#cbd5e1] bg-white'}`} type="button" disabled={savingProgress || enrollmentStatus === 'COMPLETED'} onClick={toggleCompleted}>
                <Check aria-hidden="true" />{savingProgress ? 'Salvando…' : isCompleted ? 'Concluída' : 'Marcar como concluída'}
              </button>
              <button className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[#19377f] bg-[#19377f] px-3 text-[9px] text-white hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-50 max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto" type="button" disabled={!nextLesson} onClick={() => nextLesson && navigate(`/aluno/cursos/${course.id}/aulas/${nextLesson.id}`)}>
                <ArrowRight aria-hidden="true" />Próxima aula
              </button>
            </div>
          </div>

          {progressError && <p className="mb-0 mt-2 text-[10px] text-destructive" role="alert">{progressError}</p>}
          <p className="mb-0 mt-4 font-mono text-[8px] text-[#64748b]">Progresso salvo para esta conta.</p>
        </section>

        <aside className="flex min-h-[calc(100vh-86px)] min-w-0 flex-col overflow-hidden rounded-md border border-border bg-white max-[680px]:min-h-0" aria-label="Conteúdo do curso">
          <header className="border-b border-border px-[11px] pb-3 pt-[13px]">
            <strong className="block truncate text-[10px] font-medium text-foreground">{course.title}</strong>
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
                        const isCurrent = lesson.id === currentLesson.id
                        const isLessonCompleted = completedLessons.includes(lesson.id)
                        const LessonIcon = lesson.type === 'VIDEO' ? Video : lesson.type === 'QUIZ' ? Play : FileText
                        return (
                          <button className={`flex min-h-10 w-full cursor-pointer items-center gap-2 border-0 px-[9px] py-1.5 text-left text-inherit hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#589edb] ${isCurrent ? 'bg-[#edf4ff]' : 'bg-white'}`} type="button" key={lesson.id} aria-current={isCurrent ? 'page' : undefined} onClick={() => navigate(`/aluno/cursos/${course.id}/aulas/${lesson.id}`)}>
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
      </div>
    </LayoutAluno>
  )
}

export default Aula
