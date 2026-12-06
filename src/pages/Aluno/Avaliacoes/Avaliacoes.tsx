import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { Eye } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { assessmentService } from '../../../services/assessmentService'
import { courseService } from '../../../services/courseService'
import type { Assessment, AssessmentAttempt } from '../../../types/assessment'
import type { Course } from '../../../types/course'

interface AssessmentRow extends Assessment {
  courseTitle: string
  attempts: AssessmentAttempt[]
}

function Avaliacoes() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [assessments, setAssessments] = useState<AssessmentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    let active = true

    Promise.all([
      courseService.listOwnEnrollments(accessToken, { status: 'ACTIVE' }),
      courseService.list(accessToken, { page: 1, limit: 100 }),
    ]).then(async ([enrollments, courses]) => {
      const courseIds = [...new Set(enrollments.map(({ courseId }) => courseId))]
      const assessmentGroups = await Promise.all(courseIds.map(async (courseId) => ({
        courseId,
        assessments: await assessmentService.listByCourse(courseId, accessToken),
      })))
      const allAssessments = assessmentGroups.flatMap(({ courseId, assessments: courseAssessments }) =>
        courseAssessments.map((assessment) => ({ ...assessment, courseId })),
      )
      const attempts = await Promise.all(allAssessments.map(async (assessment) => ({
        assessmentId: Number(assessment.id),
        attempts: await assessmentService.listAttempts(Number(assessment.id), accessToken),
      })))
      const attemptsByAssessment = new Map<number, AssessmentAttempt[]>(attempts.map(({ assessmentId, attempts: records }) => [assessmentId, records]))
      const coursesById = new Map<number, Course>(courses.map((course) => [course.id, course]))
      const rows: AssessmentRow[] = allAssessments.map((assessment) => ({
        ...assessment,
        courseTitle: coursesById.get(Number(assessment.courseId))?.title ?? `Curso ${assessment.courseId}`,
        attempts: attemptsByAssessment.get(Number(assessment.id)) ?? [],
      }))

      if (!active) return
      setAssessments(rows)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar as avaliações dos seus cursos.'))
        setAssessments([])
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, retry])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  return (
    <LayoutAluno caminho="~/aluno/avaliacoes">
      <div className="px-[22px] pb-[30px] pt-5 max-[700px]:px-[14px] max-[700px]:pb-[26px]">
        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// ALUNO · AVALIAÇÕES</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">Avaliações</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">Avaliações dos cursos em que você tem matrícula ativa.</span>
        </header>

        <Separator className="mb-4 mt-[18px]" />
        <p className="mb-[17px] mt-0 font-mono text-[9px] text-[#64748b]">GET /enrollments?status=ACTIVE&nbsp; · &nbsp;GET /assessments?courseId=…</p>

        {loading ? <p className="my-7 text-center text-[13px] text-[#64748b]" role="status">Carregando avaliações…</p>
          : error ? <div className="my-7 text-center text-[13px] text-destructive" role="alert">{error}<div><button className="mt-2 text-primary underline" type="button" onClick={() => { setLoading(true); setRetry((count) => count + 1) }}>Tentar novamente</button></div></div>
            : assessments.length === 0 ? <p className="my-7 text-center text-[13px] text-[#64748b]">Não há avaliações cadastradas para seus cursos com matrícula ativa.</p>
              : (
                <div className="overflow-x-auto rounded-[5px] border border-border bg-white">
                  <Table aria-label="Avaliações dos cursos matriculados" className="min-w-[760px] border-collapse text-left text-foreground">
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="h-7 w-[23%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">AVALIAÇÃO</TableHead>
                        <TableHead className="h-7 w-[18%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">CURSO</TableHead>
                        <TableHead className="h-7 w-[10%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">TIPO</TableHead>
                        <TableHead className="h-7 w-[11%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">NOTA MÍNIMA</TableHead>
                        <TableHead className="h-7 w-[11%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">TENTATIVAS</TableHead>
                        <TableHead className="h-7 w-[17%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">SITUAÇÃO</TableHead>
                        <TableHead className="h-7 w-[6%] bg-muted px-[11px] font-mono text-[7px] font-medium tracking-[0.035em] text-[#526783]">AÇÕES</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assessments.map((assessment) => {
                        const passed = assessment.attempts.some((attempt) => attempt.isApproved)
                        const limitReached = assessment.attempts.length >= assessment.maxAttempts
                        const pending = assessment.attempts.some((attempt) => attempt.score === null)
                        const situation = passed ? 'APROVADA' : limitReached && !pending ? 'LIMITE ATINGIDO' : 'PENDENTE'
                        return (
                          <TableRow key={assessment.id} className="hover:bg-transparent">
                            <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] text-[10px]">{assessment.title}</TableCell>
                            <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] text-[10px]">{assessment.courseTitle}</TableCell>
                            <TableCell className="h-11 border-b border-border px-[11px] py-0"><span className={`inline-flex items-center rounded-[3px] border px-[5px] py-0.5 font-mono text-[7px] leading-[1.3] ${assessment.type === 'FINAL' ? 'border-transparent bg-[#fff3cd] text-[#8a5b00]' : 'border-border text-[#64748b]'}`}>{assessment.type}</span></TableCell>
                            <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] font-mono text-[9px]">{assessment.minScoreToPass}</TableCell>
                            <TableCell className="h-11 whitespace-nowrap border-b border-border px-[11px] font-mono text-[9px]">{assessment.attempts.length} / {assessment.maxAttempts}</TableCell>
                            <TableCell className="h-11 border-b border-border px-[11px] py-0"><span className={`inline-flex items-center gap-1 rounded-[3px] border px-[5px] py-0.5 font-mono text-[7px] leading-[1.3] ${situation === 'APROVADA' ? 'border-transparent bg-[#d9f8e7] text-[#008747]' : situation === 'LIMITE ATINGIDO' ? 'border-transparent bg-[#ffe0e0] text-[#c62828]' : 'border-border bg-white text-[#64748b]'}`}>{situation !== 'PENDENTE' && <i className="size-1 rounded-full bg-current" aria-hidden="true" />}{situation}</span></TableCell>
                            <TableCell className="h-11 border-b border-border px-[11px] py-0"><Link className="grid size-6 place-items-center rounded text-[#64748b] hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#589edb] [&_svg]:size-[13px]" to={`/aluno/avaliacoes/${assessment.id}`} aria-label={`Ver avaliação: ${assessment.title}`}><Eye aria-hidden="true" /></Link></TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
      </div>
    </LayoutAluno>
  )
}

export default Avaliacoes
