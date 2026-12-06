import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import AulaNavegacao from './AulaNavegacao'
import AulaPlayer from './AulaPlayer'
import { getAuthErrorMessage } from '@/lib/authError'
import { courseService } from '@/services/courseService'
import { lessonService } from '@/services/lessonService'
import { progressService } from '@/services/progressService'
import type { Course, CourseModule, Enrollment } from '@/types/course'
import type { Lesson } from '@/types/lesson'
import type { Progress } from '@/types/progress'

interface AulaCursoProps {
  courseId: number
  lessonId: number
  accessToken: string
  onSelectLesson: (lessonId: number) => void
}

export default function AulaCurso({ courseId, lessonId, accessToken, onSelectLesson }: AulaCursoProps) {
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

  const validIds = Number.isInteger(courseId) && courseId > 0 && Number.isInteger(lessonId) && lessonId > 0
  const requestKey = `${accessToken}:${courseId}:${lessonId}:${retry}`
  const loading = validIds && loadedRequest !== requestKey

  useEffect(() => {
    if (!validIds) return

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
  }, [accessToken, courseId, lessonId, requestKey, validIds])

  if (loading) {
    return <p className="p-6 text-[13px] text-[#64748b]" role="status">Carregando aula…</p>
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-destructive" role="alert">{error}</p>
        <button className="mr-4 text-primary underline" type="button" onClick={() => setRetry((count) => count + 1)}>Tentar novamente</button>
        <Link className="text-primary" to="/aluno/matriculas">Voltar aos meus cursos</Link>
      </div>
    )
  }

  const currentLesson = lessons.find((lesson) => lesson.id === lessonId)
  if (!course || !currentLesson) {
    return (
      <div className="p-6">
        <p className="text-foreground">Aula não encontrada neste curso.</p>
        <Link className="text-primary" to={course ? `/aluno/cursos/${course.id}` : '/aluno/matriculas'}>Voltar ao curso</Link>
      </div>
    )
  }

  const currentLessonId = currentLesson.id
  const moduleForLesson = modules.find((module) => module.id === currentLesson.moduleId)
  const currentIndex = lessons.findIndex((lesson) => lesson.id === currentLesson.id)
  const nextLesson = lessons[currentIndex + 1]
  const isCompleted = completedLessons.includes(currentLesson.id)
  const completedCount = lessons.filter((lesson) => completedLessons.includes(lesson.id)).length
  const progress = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0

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
    <div className="grid min-h-[calc(100vh-46px)] grid-cols-[minmax(0,1fr)_240px] items-stretch gap-[17px] px-[22px] py-5 pr-[25px] max-[900px]:grid-cols-[minmax(0,1fr)_230px] max-[900px]:gap-3 max-[900px]:px-4 max-[680px]:grid-cols-1 max-[680px]:px-[14px] max-[680px]:pb-6 max-[680px]:pt-[18px]">
      <section className="min-w-0" aria-label="Conteúdo da aula">
        <nav className="mb-[13px] flex min-w-0 items-center gap-2 font-mono text-[9px] text-[#64748b] max-[420px]:gap-[5px] max-[420px]:text-[8px]" aria-label="Navegação estrutural">
          <Link className="truncate text-inherit no-underline hover:text-primary" to="/aluno/matriculas">~/meus-cursos</Link>
          <span>/</span>
          <Link className="truncate text-inherit no-underline hover:text-primary" to={`/aluno/cursos/${course.id}`}>{course.title.toLowerCase().replaceAll(' ', '-')}</Link>
          <span>/</span>
          <strong className="whitespace-nowrap font-medium text-primary">aula-{String(currentLesson.order).padStart(2, '0')}</strong>
        </nav>

        <AulaPlayer lesson={currentLesson} />

        <div className="mt-[15px] flex items-center justify-between gap-[14px] max-[900px]:items-start max-[900px]:flex-col max-[680px]:gap-3">
          <div>
            <h1 className="m-0 text-base font-semibold leading-[1.35] text-foreground">{currentLesson.order}. {currentLesson.title}</h1>
            <p className="mb-0 mt-[3px] text-[9px] text-[#64748b]">{moduleForLesson?.title} · {currentLesson.type === 'VIDEO' ? 'Vídeo' : currentLesson.type === 'QUIZ' ? 'Quiz' : 'Artigo'}</p>
          </div>
          <div className="flex shrink-0 gap-1.5 max-[680px]:w-full max-[420px]:flex-col max-[420px]:items-stretch">
            <button className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border px-3 text-[9px] text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-60 max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto ${isCompleted ? 'border-[#b9e6c8] bg-[#f0fbf4] text-success' : 'border-[#cbd5e1] bg-white'}`} type="button" disabled={savingProgress || enrollmentStatus === 'COMPLETED'} onClick={toggleCompleted}>
              <Check aria-hidden="true" />{savingProgress ? 'Salvando…' : isCompleted ? 'Concluída' : 'Marcar como concluída'}
            </button>
            <button className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[#19377f] bg-[#19377f] px-3 text-[9px] text-white hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-50 max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto" type="button" disabled={!nextLesson} onClick={() => nextLesson && onSelectLesson(nextLesson.id)}>
              <ArrowRight aria-hidden="true" />Próxima aula
            </button>
          </div>
        </div>

        {progressError && <p className="mb-0 mt-2 text-[10px] text-destructive" role="alert">{progressError}</p>}
        <p className="mb-0 mt-4 font-mono text-[8px] text-[#64748b]">Progresso salvo para esta conta.</p>
      </section>

      <AulaNavegacao
        courseTitle={course.title}
        modules={modules}
        lessons={lessons}
        currentLessonId={currentLesson.id}
        completedLessons={completedLessons}
        openModules={openModules}
        progress={progress}
        toggleModule={toggleModule}
        onSelectLesson={onSelectLesson}
      />
    </div>
  )
}
