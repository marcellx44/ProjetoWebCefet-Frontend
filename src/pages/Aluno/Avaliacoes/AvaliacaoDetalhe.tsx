import { useEffect, useState } from 'react'
import { AlertCircle, ChevronRight } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { assessmentService } from '../../../services/assessmentService'
import { courseService } from '../../../services/courseService'
import type { Assessment, AssessmentAttempt } from '../../../types/assessment'

function AvaliacaoDetalhe() {
  const { id } = useParams()
  const assessmentId = Number(id)
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [courseTitle, setCourseTitle] = useState('')
  const [attempts, setAttempts] = useState<AssessmentAttempt[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    if (!Number.isInteger(assessmentId) || assessmentId < 1) {
      setError('Identificador de avaliação inválido.')
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    assessmentService.getById(assessmentId, accessToken).then(async (assessmentData) => {
      const enrollments = await courseService.listOwnEnrollments(accessToken, {
        courseId: Number(assessmentData.courseId),
        status: 'ACTIVE',
      })
      if (!enrollments.length) throw new Error('Esta avaliação não pertence a um curso com sua matrícula ativa.')

      const [attemptData, courses] = await Promise.all([
        assessmentService.listAttempts(assessmentId, accessToken),
        courseService.list(accessToken, { page: 1, limit: 100 }),
      ])
      if (!active) return
      setAssessment(assessmentData)
      setCourseTitle(courses.find((course) => course.id === assessmentData.courseId)?.title ?? `Curso ${assessmentData.courseId}`)
      setAttempts(attemptData)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) setError(getAuthErrorMessage(requestError, 'Não foi possível carregar esta avaliação.'))
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, assessmentId, retry])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  if (loading) {
    return <LayoutAluno caminho={`~/aluno/avaliacoes/${id ?? ''}`}><p className="px-[18px] py-5 text-[13px] text-[#64748b]" role="status">Carregando avaliação…</p></LayoutAluno>
  }

  if (error || !assessment) {
    return (
      <LayoutAluno caminho={`~/aluno/avaliacoes/${id ?? ''}`}>
        <div className="px-[18px] pb-7 pt-[17px]">
          <p className="text-destructive" role="alert">{error || 'Avaliação não encontrada.'}</p>
          {error && <button className="mr-4 text-primary underline" type="button" onClick={() => setRetry((count) => count + 1)}>Tentar novamente</button>}
          <Link className="text-primary" to="/aluno/avaliacoes">Voltar às avaliações</Link>
        </div>
      </LayoutAluno>
    )
  }

  const approved = attempts.some((attempt) => attempt.isApproved)
  return (
    <LayoutAluno caminho={`~/aluno/avaliacoes/${assessment.id}`}>
      <div className="px-[18px] pb-7 pt-[17px] max-[760px]:px-[14px] max-[760px]:pb-6">
        <nav className="mb-2 flex min-w-0 items-center gap-1.5 text-[10px] text-[#64748b] [&_a]:text-inherit [&_a]:no-underline [&_a:hover]:text-primary [&_svg]:size-[10px] [&_strong]:truncate [&_strong]:font-medium [&_strong]:text-foreground" aria-label="Navegação estrutural">
          <Link to="/aluno/avaliacoes">Avaliações</Link><ChevronRight aria-hidden="true" /><span>{courseTitle}</span><ChevronRight aria-hidden="true" /><strong>{assessment.title}</strong>
        </nav>

        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// AVALIAÇÃO · {assessment.id}</p>
          <h1 className="m-0 text-[26px] font-semibold leading-[1.3] text-[#111827]">{assessment.title}</h1>
          <span className="mt-[5px] block text-xs text-[#64748b]">{courseTitle} · {assessment.type === 'FINAL' ? 'Avaliação final' : 'Avaliação de módulo'}</span>
        </header>

        <Separator className="mb-[13px] mt-[14px]" />
        <div className="grid grid-cols-1 items-start gap-[14px] min-[761px]:grid-cols-[minmax(0,1fr)_240px]">
          <section aria-labelledby="tentativas-titulo">
            <div className="mb-2 flex items-center justify-between gap-2.5 max-[480px]:items-start max-[480px]:flex-col">
              <h2 className="m-0 text-xs font-medium text-foreground" id="tentativas-titulo">Suas tentativas</h2>
              <code className="truncate font-mono text-[9px] text-[#64748b]">GET /assessments/{assessment.id}/attempts</code>
            </div>
            <div className="overflow-x-auto rounded-[5px] border border-border bg-white">
              <table className="w-full min-w-[410px] border-collapse text-left">
                <thead><tr>
                  <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">#</th>
                  <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">NOTA</th>
                  <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">RESULTADO</th>
                  <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">DATA</th>
                </tr></thead>
                <tbody>
                  {attempts.length ? attempts.map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{attempt.attemptNumber}</td>
                      <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{Number(attempt.score)}</td>
                      <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground"><span className={`inline-flex items-center gap-1 rounded px-[5px] py-0.5 text-[8px] ${attempt.isApproved ? 'bg-[#d9f8e7] text-[#008747]' : 'bg-[#ffe0e0] text-[#c62828]'}`}><i className="size-1 rounded-full bg-current" aria-hidden="true" />{attempt.isApproved ? 'APROVADA' : 'REPROVADA'}</span></td>
                      <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(attempt.createdAt))}</td>
                    </tr>
                  )) : <tr><td className="h-9 border-t border-[#e4eaf1] px-[9px] text-center font-sans text-[9px] text-[#64748b]" colSpan={4}>Nenhuma tentativa registrada.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="rounded-[5px] border border-border bg-white px-[11px] pb-[11px] pt-3" aria-label="Regras da avaliação">
            <h2 className="mb-2 mt-0 font-mono text-[9px] font-medium tracking-[0.04em] text-[#64748b]">// REGRAS DA AVALIAÇÃO</h2>
            <dl className="m-0">
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">tipo</dt><dd className="m-0 text-right font-mono text-foreground">{assessment.type}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">nota mínima</dt><dd className="m-0 text-right font-mono text-foreground">{assessment.minScoreToPass}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">máx. tentativas</dt><dd className="m-0 text-right font-mono text-foreground">{assessment.maxAttempts}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">situação</dt><dd className="m-0 text-right font-mono text-foreground">{approved ? 'APROVADA' : attempts.length >= assessment.maxAttempts ? 'LIMITE ATINGIDO' : 'PENDENTE'}</dd></div>
            </dl>
            <div className="mt-2 flex items-start gap-[7px] rounded-[5px] border border-[#ffbd3a] bg-[#fff5d9] p-2 text-[#8a5b00] [&_svg]:size-3 [&_svg]:shrink-0">
              <AlertCircle aria-hidden="true" />
              <p className="m-0 text-[9px] leading-[1.4]">Esta tela mostra as regras e tentativas registradas para sua matrícula.</p>
            </div>
          </aside>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default AvaliacaoDetalhe
