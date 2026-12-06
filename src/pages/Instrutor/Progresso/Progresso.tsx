import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { courseService } from '@/services/courseService'
import { lessonService } from '@/services/lessonService'
import { progressService } from '@/services/progressService'
import type { Course, CourseModule, Enrollment } from '@/types/course'
import type { Lesson } from '@/types/lesson'
import type { Progress } from '@/types/progress'

export function Progresso() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState<number | null>(null)
  const [modules, setModules] = useState<CourseModule[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [progressRecords, setProgressRecords] = useState<Progress[]>([])
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) return
    let active = true

    courseService.list(accessToken, { page: 1, limit: 100 })
      .then((data) => {
        if (!active) return
        setCourses(data)
        setCourseId((current) => current ?? data[0]?.id ?? null)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getAuthErrorMessage(requestError, 'Não foi possível carregar seus cursos.'))
      })
      .finally(() => {
        if (active) setLoadingCourses(false)
      })

    return () => { active = false }
  }, [accessToken])

  useEffect(() => {
    if (!accessToken || courseId === null) return
    let active = true
    setLoadingProgress(true)

    Promise.all([
      courseService.listModules(courseId, accessToken),
      courseService.listOwnEnrollments(accessToken, { courseId, page: 1, limit: 100 }),
      progressService.listByCourse(courseId, accessToken),
    ]).then(async ([courseModules, courseEnrollments, courseProgress]) => {
      const lessonsByModule = await Promise.all(courseModules.map((module) => (
        lessonService.list(accessToken, { moduleId: module.id, page: 1, limit: 100 })
      )))
      if (!active) return

      setModules(courseModules)
      setLessons(lessonsByModule.flatMap(({ data }) => data))
      setEnrollments(courseEnrollments.filter(({ status }) => status === 'ACTIVE' || status === 'COMPLETED'))
      setProgressRecords(courseProgress)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar o progresso do curso.'))
        setModules([])
        setLessons([])
        setEnrollments([])
        setProgressRecords([])
      }
    }).finally(() => {
      if (active) setLoadingProgress(false)
    })

    return () => { active = false }
  }, [accessToken, courseId])

  const selectedCourse = courses.find((course) => course.id === courseId)
  const orderedLessons = useMemo(() => {
    const moduleOrder = new Map(modules.map(({ id, order }) => [id, order]))
    return [...lessons].sort((left, right) => (
      (moduleOrder.get(left.moduleId) ?? 0) - (moduleOrder.get(right.moduleId) ?? 0)
      || left.order - right.order
    ))
  }, [lessons, modules])
  const completedProgress = useMemo(() => new Set(
    progressRecords.filter(({ completed }) => completed).map(({ enrollmentId, lessonId }) => `${enrollmentId}:${lessonId}`),
  ), [progressRecords])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'INSTRUCTOR') return <Navigate to="/403" replace />

  const loading = loadingCourses || loadingProgress

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>{selectedCourse?.title ?? 'Progresso'}</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Progresso</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · PROGRESSO"
        titulo={`Progresso${selectedCourse ? ` · ${selectedCourse.title}` : ''}`}
        descricao="Aulas concluídas por aluno neste curso."
      />

      {!loadingCourses && courses.length > 0 && (
        <div className="max-w-sm space-y-1.5">
          <label htmlFor="progress-course" className="text-label-sm">Curso</label>
          <Select<number> value={courseId ?? undefined} onValueChange={(value) => { if (value !== null) setCourseId(value) }}>
            <SelectTrigger id="progress-course" aria-label="Curso" className="bg-card">
              <SelectValue placeholder="Selecione um curso" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <section aria-label="Progresso dos alunos no curso" className="min-w-0 rounded-lg border border-border bg-card p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-0.5">
          <p className="font-mono text-mono-label text-muted-foreground">// AULAS × ALUNOS</p>
          <p className="font-mono text-mono-label text-muted-foreground">
            {courseId ? `GET /progress?courseId=${courseId}` : 'GET /progress'}
          </p>
        </div>

        {loading ? <p className="my-7 text-center text-body-sm text-muted-foreground" role="status">Carregando progresso…</p>
          : error ? <p className="my-7 text-center text-body-sm text-destructive" role="alert">{error}</p>
            : courses.length === 0 ? <p className="my-7 text-center text-body-sm text-muted-foreground">Nenhum curso encontrado.</p>
              : enrollments.length === 0 ? <p className="my-7 text-center text-body-sm text-muted-foreground">Nenhum aluno matriculado neste curso.</p>
                : orderedLessons.length === 0 ? <p className="my-7 text-center text-body-sm text-muted-foreground">Este curso ainda não possui aulas.</p>
                  : (
                    <div className="-mx-1 overflow-x-auto px-1 pb-1">
                      <table className="border-separate border-spacing-x-1 border-spacing-y-1 text-left">
                        <thead>
                          <tr>
                            <th scope="col" className="w-36 min-w-36" />
                            {orderedLessons.map((lesson, index) => {
                              const code = `A${String(index + 1).padStart(2, '0')}`
                              return (
                                <th key={lesson.id} scope="col" title={lesson.title} className="w-[42px] text-center font-mono text-mono-label font-medium text-muted-foreground">
                                  {code}
                                </th>
                              )
                            })}
                          </tr>
                        </thead>
                        <tbody>
                          {enrollments.map((enrollment) => {
                            const student = `Aluno #${enrollment.userId}`
                            return (
                              <tr key={enrollment.id}>
                                <th scope="row" className="whitespace-nowrap pr-2 text-label-sm font-normal text-foreground">
                                  {student}
                                </th>
                                {orderedLessons.map((lesson, index) => {
                                  const completed = completedProgress.has(`${enrollment.id}:${lesson.id}`)
                                  const code = `A${String(index + 1).padStart(2, '0')}`
                                  return (
                                    <td key={lesson.id}>
                                      <span
                                        role="img"
                                        aria-label={`${student}, ${code} ${lesson.title}: ${completed ? 'concluída' : 'não concluída'}`}
                                        title={`${student} · ${lesson.title}`}
                                        className={`block h-5 w-[42px] rounded-[3px] border ${completed ? 'border-primary bg-primary' : 'border-border bg-muted'}`}
                                      />
                                    </td>
                                  )
                                })}
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

        <div aria-label="Legenda de conclusão" className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-mono-label text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-primary" />
            completed: true
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-[2px] border border-border bg-muted" />
            completed: false
          </span>
        </div>
      </section>
    </div>
  )
}
