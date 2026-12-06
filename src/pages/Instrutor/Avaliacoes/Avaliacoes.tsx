import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Check } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { assessmentService } from '@/services/assessmentService'
import { courseService } from '@/services/courseService'
import type { Assessment, AssessmentType, CreateAssessmentPayload } from '@/types/assessment'
import type { Course, CourseModule as ApiCourseModule } from '@/types/course'

export function AvaliacoesInstrutor() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState<number | null>(null)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [modules, setModules] = useState<ApiCourseModule[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [title, setTitle] = useState('Módulo 03 · Regras de negócio')
  const [type, setType] = useState<AssessmentType>('MODULE')
  const [moduleId, setModuleId] = useState('')
  const [minimumGrade, setMinimumGrade] = useState('60')
  const [maxAttempts, setMaxAttempts] = useState('3')

  useEffect(() => {
    if (!accessToken) return
    let active = true

    courseService.list(accessToken, { page: 1, limit: 100 }).then((courseList) => {
      if (!active) return
      setCourses(courseList)
      setCourseId((current) => courseList.some((course) => course.id === current) ? current : courseList[0]?.id ?? null)
      setError('')
      if (courseList.length === 0) setLoading(false)
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar seus cursos.'))
        setCourses([])
        setLoading(false)
      }
    })

    return () => { active = false }
  }, [accessToken, retry])

  useEffect(() => {
    if (!accessToken || courseId === null) return
    let active = true
    setLoading(true)

    Promise.all([
      assessmentService.listByCourse(courseId, accessToken),
      courseService.listModules(courseId, accessToken),
    ]).then(([courseAssessments, courseModules]) => {
      if (!active) return
      setAssessments(courseAssessments)
      setModules(courseModules)
      setModuleId((current) => courseModules.some((module) => String(module.id) === current)
        ? current
        : String(courseModules[0]?.id ?? ''))
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar as avaliações do curso.'))
        setAssessments([])
        setModules([])
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, courseId, retry])

  async function criarAvaliacao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!accessToken || courseId === null || !title.trim() || saving) return

    const payload: CreateAssessmentPayload = {
      courseId,
      title: title.trim(),
      type,
      minScoreToPass: Math.min(100, Math.max(0, Number(minimumGrade))),
      maxAttempts: Math.max(1, Number(maxAttempts)),
      ...(type === 'MODULE' ? { moduleId: Number(moduleId) } : {}),
    }

    setSaving(true)
    setError('')
    try {
      const createdAssessment = await assessmentService.create(payload, accessToken)
      setAssessments((current) => [...current, createdAssessment])
      setTitle('')
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Não foi possível criar a avaliação.'))
    } finally {
      setSaving(false)
    }
  }

  const course = courses.find((item) => item.id === courseId)
  const nomeCurso = course?.title ?? 'Avaliações'

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'INSTRUCTOR') return <Navigate to="/403" replace />

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>{nomeCurso}</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Avaliações</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · AVALIAÇÕES"
        titulo={`Avaliações · ${nomeCurso}`}
        descricao="Avaliações de módulo (MODULE) e avaliação final (FINAL) do curso."
      />

      {courses.length > 1 && (
        <div className="max-w-sm space-y-1.5">
          <label htmlFor="assessment-course" className="text-label-sm">Curso</label>
          <Select<number> value={courseId ?? undefined} onValueChange={(value) => { if (value !== null) setCourseId(value) }}>
            <SelectTrigger id="assessment-course" className="bg-card"><SelectValue placeholder="Selecione um curso" /></SelectTrigger>
            <SelectContent>{courses.map((item) => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      )}

      {error && assessments.length > 0 && <p role="alert" className="text-body-sm text-destructive">{error}</p>}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
        <section aria-label={`Avaliações de ${nomeCurso}`} className="min-w-0">
          <p className="mb-2 font-mono text-mono-label text-muted-foreground">GET /assessments?courseId={courseId ?? '…'}</p>
          {loading ? <p role="status" className="py-5 text-center text-body-sm text-muted-foreground">Carregando avaliações…</p>
            : error && assessments.length === 0 ? <div className="space-y-2 py-5 text-center" role="alert"><p className="text-body-sm text-destructive">{error}</p><button type="button" className="text-body-sm text-primary underline" onClick={() => { setLoading(true); setRetry((current) => current + 1) }}>Tentar novamente</button></div>
              : null}
          <div className="overflow-hidden rounded-md border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-body-sm">
                <thead className="bg-muted font-mono text-mono-label text-muted-foreground">
                  <tr>
                    <th scope="col" className="h-8 px-3 font-medium">TÍTULO</th>
                    <th scope="col" className="h-8 px-3 font-medium">TIPO</th>
                    <th scope="col" className="h-8 px-3 font-medium">MÓDULO</th>
                    <th scope="col" className="h-8 px-3 font-medium">NOTA MÍNIMA</th>
                    <th scope="col" className="h-8 px-3 font-medium">MÁX. TENTATIVAS</th>
                  </tr>
                </thead>
                <tbody>
                  {!loading && assessments.map((assessment) => (
                    <tr key={assessment.id} className="border-t border-border text-foreground last:[&>td]:border-b-0">
                      <td className="h-[51px] whitespace-nowrap px-3">{assessment.title}</td>
                      <td className="h-[51px] px-3">
                        <span className={assessment.type === 'FINAL'
                          ? 'inline-flex items-center gap-1 rounded bg-highlight-subtle px-2 py-0.5 font-mono text-mono-label text-highlight-text'
                          : 'inline-flex rounded border border-border px-2 py-0.5 font-mono text-mono-label text-muted-foreground'}>
                          {assessment.type === 'FINAL' && <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />}
                          {assessment.type}
                        </span>
                      </td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.moduleId === null ? '—' : modules.find((item) => item.id === assessment.moduleId)?.title ?? assessment.moduleId}</td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.minScoreToPass}</td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.maxAttempts}</td>
                    </tr>
                  ))}
                  {!loading && !error && assessments.length === 0 && (
                    <tr><td colSpan={5} className="h-16 px-3 text-center text-muted-foreground">Nenhuma avaliação cadastrada.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <form onSubmit={criarAvaliacao} className="min-w-0 space-y-3 rounded-md border border-border bg-card p-4">
          <p className="pb-0.5 font-mono text-mono-label text-muted-foreground">// NOVA AVALIAÇÃO</p>

          <div className="space-y-1.5">
            <label htmlFor="assessment-title" className="text-label-sm">Título</label>
            <Input id="assessment-title" required value={title} onChange={(event) => setTitle(event.target.value)} className="h-[35px] rounded-md border-input bg-card px-3 text-body-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="assessment-type" className="text-label-sm">Tipo</label>
            <Select<AssessmentType> value={type} onValueChange={(value) => setType(value ?? 'MODULE')}>
              <SelectTrigger id="assessment-type" className="h-[35px] bg-card px-3 text-body-sm">
                <SelectValue>{(value) => value}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MODULE">MODULE</SelectItem>
                <SelectItem value="FINAL">FINAL</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-body-sm text-muted-foreground">MODULE exige módulo · FINAL não</p>
          </div>

          {type === 'MODULE' && (
            <div className="space-y-1.5">
              <label htmlFor="assessment-module" className="text-label-sm">Módulo</label>
              <Select value={moduleId} onValueChange={(value) => setModuleId(value ?? '')}>
                <SelectTrigger id="assessment-module" className="h-[35px] bg-card px-3 text-body-sm">
                  <SelectValue>{(value) => modules.find((item) => String(item.id) === value)?.title ?? value}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {modules.map((item) => <SelectItem key={item.id} value={String(item.id)}>{String(item.order).padStart(2, '0')} · {item.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label htmlFor="minimum-grade" className="text-label-sm">Nota mínima</label>
              <Input id="minimum-grade" type="number" min="0" max="100" required value={minimumGrade} onChange={(event) => setMinimumGrade(event.target.value)} className="h-[35px] rounded-md bg-card px-3 text-body-sm" />
              <p className="text-body-sm text-muted-foreground">0 a 100</p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="max-attempts" className="text-label-sm">Máx. tentativas</label>
              <Input id="max-attempts" type="number" min="1" required value={maxAttempts} onChange={(event) => setMaxAttempts(event.target.value)} className="h-[35px] rounded-md bg-card px-3 text-body-sm" />
              <p className="text-body-sm text-muted-foreground">Padrão: 3</p>
            </div>
          </div>

          <Button type="submit" disabled={saving || loading || courseId === null || (type === 'MODULE' && modules.length === 0)} className="h-[35px] w-full min-w-0 gap-2 rounded-md px-3 text-label-sm">
            <Check aria-hidden="true" className="size-4" />
            {saving ? 'Salvando…' : 'Criar avaliação'}
          </Button>
          <p className="font-mono text-mono-label text-muted-foreground">POST /assessments</p>
        </form>
      </div>
    </div>
  )
}
