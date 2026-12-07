import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { CircleAlert } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { mapInstructorAssessmentAttempts } from '@/data/assessmentAttemptMapper'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { assessmentService } from '@/services/assessmentService'
import { courseService } from '@/services/courseService'
import type { Assessment, InstructorAssessmentAttempt } from '@/types/assessment'
import type { Course } from '@/types/course'

function iniciais(nome: string) {
  const partes = nome.split(/\s+/)
  return `${partes[0]?.[0] ?? ''}${partes.at(-1)?.[0] ?? ''}`.toUpperCase()
}

function formatarData(data: string) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(data))
}

export function Tentativas() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const navigate = useNavigate()
  const { courseId = '', assessmentId = '' } = useParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [attempts, setAttempts] = useState<InstructorAssessmentAttempt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) return
    const token = accessToken
    let active = true

    async function loadAttempts() {
      setLoading(true)
      setError('')
      try {
        const assessmentIdNumber = Number(assessmentId)
        const courseIdNumber = Number(courseId)
        const [courseData, assessmentData, attemptData] = await Promise.all([
          courseService.getById(courseIdNumber, token),
          assessmentService.getById(assessmentIdNumber, token),
          assessmentService.listAttempts(assessmentIdNumber, token),
        ])
        const students = attemptData.length === 0
          ? []
          : await courseService.listStudents(courseIdNumber, token)
        if (!active) return
        setCourse(courseData)
        setAssessment(assessmentData)
        setAttempts(mapInstructorAssessmentAttempts(attemptData, students, assessmentData.maxAttempts))
      } catch (requestError) {
        if (!active) return
        const status = isAxiosError(requestError) ? requestError.response?.status : undefined
        if (status === 401) navigate('/login', { replace: true })
        else if (status === 403) navigate('/403', { replace: true })
        else setError(getAuthErrorMessage(requestError, 'Não foi possível carregar as tentativas.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAttempts()
    return () => {
      active = false
    }
  }, [accessToken, assessmentId, courseId, navigate])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'INSTRUCTOR') return <Navigate to="/403" replace />

  const tituloAvaliacao = assessment?.title ?? `Avaliação ${assessmentId}`
  const notaMinima = assessment?.minScoreToPass
  const maxTentativas = assessment?.maxAttempts
  const nomeCurso = course?.title ?? `Curso ${courseId}`
  const coursePath = `/instrutor/cursos/${encodeURIComponent(courseId)}/avaliacoes`

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <Link to={coursePath} className="hover:text-foreground">{nomeCurso}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Tentativas</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · AVALIAÇÕES · TENTATIVAS"
        titulo={`Tentativas · ${tituloAvaliacao}`}
        descricao={`${nomeCurso}${notaMinima === undefined ? '' : ` · nota mínima ${notaMinima}`}${maxTentativas === undefined ? '' : ` · máximo de ${maxTentativas} tentativas por aluno.`}`}
      />

      <section aria-label={`Tentativas de ${tituloAvaliacao}`} className="min-w-0">
        <p className="mb-4 font-mono text-mono-label text-muted-foreground">GET /assessments/{assessmentId}/attempts&nbsp; → &nbsp;tentativas de todos os alunos matriculados</p>
        {loading ? <p role="status" className="py-5 text-center text-body-sm text-muted-foreground">Carregando tentativas…</p>
          : error ? <p role="alert" className="py-5 text-center text-body-sm text-destructive">{error}</p>
            : (
              <Table aria-label={`Tentativas da avaliação ${tituloAvaliacao}`} className="text-body-sm">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="h-8 px-3">Aluno</TableHead>
                    <TableHead className="h-8 px-3">Resultado</TableHead>
                    <TableHead className="h-8 px-3">Melhor nota</TableHead>
                    <TableHead className="h-8 px-3">Tentativas</TableHead>
                    <TableHead className="h-8 px-3">Última tentativa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attempts.map((attempt) => (
                    <TableRow key={attempt.id}>
                      <TableCell className="h-[53px] px-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7 rounded-md after:hidden">
                            <AvatarFallback className="rounded-md bg-chart-3 text-label-sm text-accent-foreground">{iniciais(attempt.name)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-label-sm text-foreground">{attempt.name}</p>
                            {attempt.email && <p className="font-mono text-mono-sm text-muted-foreground">{attempt.email}</p>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="h-[53px] px-3">
                        <Badge variant={attempt.status === 'APROVADO' ? 'success' : attempt.status === 'REPROVADO' ? 'destructive' : 'warning'}>
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{attempt.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{attempt.score} / 100</TableCell>
                      <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{attempt.attemptNumber} de {maxTentativas}</TableCell>
                      <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{formatarData(attempt.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                  {attempts.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="h-16 text-center text-muted-foreground">Nenhuma tentativa registrada.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            )}
      </section>

      {notaMinima !== undefined && maxTentativas !== undefined && (
        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-foreground" />
          <div>
            <p className="text-label-sm text-foreground">Regra de aprovação</p>
            <p className="text-body-sm text-muted-foreground">Aprovado com nota ≥ {notaMinima}. Ao esgotar as {maxTentativas} tentativas sem aprovação, o aluno não pode tentar de novo.</p>
          </div>
        </div>
      )}
    </div>
  )
}
