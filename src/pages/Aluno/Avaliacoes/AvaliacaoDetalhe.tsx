import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AlertCircle, Check, ChevronRight } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Button } from '../../../components/ui/button'
import { Separator } from '../../../components/ui/separator'
import { Textarea } from '../../../components/ui/textarea'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { assessmentService, type SubmitAssessmentAnswerPayload } from '../../../services/assessmentService'
import { courseService } from '../../../services/courseService'
import type { Assessment, AssessmentAttempt, AssessmentAttemptDetails, AssessmentQuestion } from '../../../types/assessment'
import type { Enrollment } from '../../../types/course'

const panel = 'min-w-0 rounded-lg border border-[#dde6ef] bg-white'
const caption = 'font-mono text-[10px] tracking-wide text-[#526783]'
const formatScore = (score: number | string) => Number(score).toLocaleString('pt-BR')

function AvaliacaoDetalhe() {
  const { id } = useParams()
  const session = getAuthSession()
  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  const assessmentId = Number(id)
  return (
    <LayoutAluno caminho={`~/aluno/avaliacoes/${id ?? ''}`} className="bg-[#f4f7fa]" menuMobile>
      {Number.isSafeInteger(assessmentId) && assessmentId > 0 ? (
        <Avaliacao key={id} assessmentId={assessmentId} accessToken={session.tokens.accessToken} />
      ) : <p className="px-6 py-6 text-sm text-destructive" role="alert">Identificador de avaliação inválido.</p>}
    </LayoutAluno>
  )
}

function Avaliacao({ assessmentId, accessToken }: { assessmentId: number; accessToken: string }) {
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [courseTitle, setCourseTitle] = useState('')
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
  const [attempts, setAttempts] = useState<AssessmentAttempt[]>([])
  const [attempt, setAttempt] = useState<AssessmentAttemptDetails | null>(null)
  const [draft, setDraft] = useState<Record<number, number | string>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [retry, setRetry] = useState(0)
  const [startingNext, setStartingNext] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const submitLock = useRef(false)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const assessment = await assessmentService.getById(assessmentId, accessToken)
        const courseId = Number(assessment.courseId)
        const enrollment = await courseService.getOwnEnrollment(courseId, accessToken)
        if (!active) return
        if (!enrollment) {
          setLoadError('É necessário estar matriculado no curso para acessar esta avaliação.')
          return
        }

        const [course, questions, allAttempts] = await Promise.all([
          courseService.getById(courseId, accessToken),
          assessmentService.listQuestions(assessmentId, accessToken),
          assessmentService.listAttempts(assessmentId, accessToken),
        ])
        const attempts = allAttempts.filter((item) => item.enrollmentId === enrollment.id)
        const latest = attempts.at(-1)
        const attempt = latest ? await assessmentService.getAttempt(assessmentId, latest.id, accessToken) : null
        if (!active) return
        setAssessment(assessment)
        setCourseTitle(course.title)
        setEnrollment(enrollment)
        setQuestions(questions)
        setAttempts(attempts)
        setAttempt(attempt)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(getAuthErrorMessage(error, 'Não foi possível carregar esta avaliação.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => { active = false }
  }, [accessToken, assessmentId, retry])

  if (loading) {
    return <p className="px-6 py-6 text-sm text-muted-foreground" role="status">Carregando avaliação…</p>
  }

  if (loadError || !assessment || !enrollment) {
    return (
      <div className="space-y-3 px-6 py-6 text-sm">
        <p className="text-destructive" role="alert">{loadError || 'Avaliação não encontrada.'}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => {
          setLoading(true)
          setRetry((count) => count + 1)
        }}>Tentar novamente</Button>
        <Link className="block text-primary underline" to="/aluno/avaliacoes">Voltar às avaliações</Link>
      </div>
    )
  }

  const currentAttempt = startingNext ? null : attempt
  const previousAttempts = attempts.filter((item) => item.id !== attempt?.id)
  if (startingNext && attempt) previousAttempts.push(attempt)
  const attemptNumber = currentAttempt?.attemptNumber ?? (attempt?.attemptNumber ?? 0) + 1
  const canTakeAssessment = enrollment.status === 'ACTIVE'
    || (enrollment.status === 'COMPLETED' && assessment.type === 'FINAL')
  const score = currentAttempt?.score ?? null
  const completed = currentAttempt != null && score !== null
  const canStartNext = completed && !currentAttempt.isApproved && attemptNumber < assessment.maxAttempts && canTakeAssessment
  const saved = new Map(currentAttempt?.answers.map((answer) => [answer.assessmentQuestionId, answer]))
  const payloads = new Map<number, SubmitAssessmentAnswerPayload>()
  for (const question of questions) {
    const value = draft[question.id]
    if (question.type === 'DISCURSIVE' && typeof value === 'string' && value.trim()) {
      payloads.set(question.id, { answer: value.trim() })
    } else if (question.type === 'MULTIPLE_CHOICE' && typeof value === 'number') {
      payloads.set(question.id, { optionId: value })
    }
  }
  const answeredCount = questions.filter(({ id }) => saved.has(id) || payloads.has(id)).length
  const awaitingReview = currentAttempt?.score === null && questions.length > 0 && questions.every(({ id }) => saved.has(id))
  const canSubmit = canTakeAssessment && !completed && !awaitingReview && questions.length > 0
    && (currentAttempt != null || attemptNumber <= assessment.maxAttempts)
  const result = completed
    ? `Tentativa ${attemptNumber} ${currentAttempt.isApproved ? 'aprovada' : 'reprovada'} · Nota ${formatScore(score)}`
    : awaitingReview ? 'Avaliação enviada. Aguardando correção das respostas discursivas.' : ''

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!enrollment || !canSubmit || answeredCount !== questions.length || submitLock.current) return

    submitLock.current = true
    setSubmitting(true)
    setSubmitError('')
    try {
      const allAttempts = await assessmentService.listAttempts(assessmentId, accessToken)
      const attempts = allAttempts.filter((item) => item.enrollmentId === enrollment.id)
      const existing = attempts.find((item) => item.attemptNumber === attemptNumber)
      let progress: AssessmentAttemptDetails
      if (existing) {
        progress = await assessmentService.getAttempt(assessmentId, existing.id, accessToken)
      } else {
        const created = await assessmentService.createAttempt(assessmentId, { enrollmentId: enrollment.id }, accessToken)
        progress = { ...created, answers: [] }
      }
      setAttempt(progress)
      setAttempts(attempts)
      setStartingNext(false)

      for (const { id } of questions) {
        if (progress.score !== null) break
        if (progress.answers.some((answer) => answer.assessmentQuestionId === id)) continue
        const payload = payloads.get(id)
        if (!payload) throw new Error('Resposta não encontrada.')
        const { attempt, answer } = await assessmentService.submitAnswer(assessmentId, progress.id, id, payload, accessToken)
        progress = { ...attempt, answers: [...progress.answers, answer] }
        setAttempt(progress)
      }
      setDraft({})
    } catch (error) {
      setSubmitError(getAuthErrorMessage(error, 'Não foi possível concluir o envio. Tente novamente para retomar a tentativa.'))
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  const rules = [
    ['tipo', assessment.type],
    ['nota mínima', formatScore(assessment.minScoreToPass)],
    ['máx. tentativas', assessment.maxAttempts],
    ['tentativa atual', `${attemptNumber} de ${assessment.maxAttempts}`],
    ['perguntas', questions.length],
    ['matrícula', enrollment.status],
  ]

  return (
    <div className="min-w-0 px-4 pb-6 pt-5 sm:px-6">
      <nav className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground [overflow-wrap:anywhere]" aria-label="Navegação estrutural">
        <Link className="hover:text-primary hover:underline" to="/aluno/avaliacoes">Avaliações</Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span>{courseTitle}</span>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="font-medium text-foreground" aria-current="page">{assessment.title}</span>
      </nav>

      <header className="[overflow-wrap:anywhere]">
        <p className={caption}>// AVALIAÇÃO · {assessment.id}</p>
        <h1 className="mt-1 text-2xl leading-tight font-semibold tracking-tight text-[#111827] sm:text-[28px]">{assessment.title}</h1>
        <p className="mt-2 text-xs text-muted-foreground">
          Responda todas as perguntas e envie a avaliação. A nota é calculada pelos acertos.
        </p>
      </header>

      <Separator className="my-5" />

      <div className="grid items-start gap-4 min-[1024px]:grid-cols-[minmax(0,7fr)_minmax(210px,3fr)]">
        <aside className={`${panel} p-4 min-[1024px]:col-start-2 min-[1024px]:row-start-1`} aria-labelledby="regras-avaliacao">
          <h2 id="regras-avaliacao" className={caption}>// REGRAS DA AVALIAÇÃO</h2>
          <dl className="mt-1 font-mono text-[11px]">
            {rules.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-[#e4eaf1] py-2.5">
                <dt className="text-[#526783]">{label}</dt>
                <dd className="text-right text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-[#ffbd3a] bg-[#fff4d4] px-3 py-2.5 text-xs text-[#805400]">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">Antes de enviar</p>
              <p className="mt-1 leading-snug">Responda todas as perguntas. O envio conta como tentativa e as respostas registradas ficam bloqueadas para edição.</p>
            </div>
          </div>
        </aside>

        <form className="grid min-w-0 gap-3 min-[1024px]:col-start-1 min-[1024px]:row-start-1" onSubmit={submit}>
          {questions.length === 0 && <p className={`${panel} p-5 text-sm text-muted-foreground`}>Esta avaliação ainda não tem perguntas cadastradas.</p>}

          {questions.map((question, index) => {
            const stored = saved.get(question.id)
            const value = stored ? stored.optionId ?? stored.answer : draft[question.id]
            const disabled = !canSubmit || submitting || Boolean(stored)

            return (
              <fieldset key={question.id} className={`${panel} relative px-4 pt-11 pb-5 sm:px-5`} disabled={disabled}>
                <legend className={`${caption} absolute top-4 left-4 sm:left-5`}>
                  // PERGUNTA {index + 1} DE {questions.length}
                </legend>
                <p id={`question-${question.id}`} className="mb-3 text-sm font-medium [overflow-wrap:anywhere]">{question.question}</p>
                {question.type === 'DISCURSIVE' ? (
                  <Textarea
                    aria-labelledby={`question-${question.id}`}
                    placeholder="Digite sua resposta"
                    className="disabled:opacity-100"
                    value={typeof value === 'string' ? value : ''}
                    onChange={(event) => setDraft({ ...draft, [question.id]: event.target.value })}
                  />
                ) : (
                  <div role="radiogroup" aria-labelledby={`question-${question.id}`} className="grid gap-1.5">
                    {question.options.map((option) => (
                      <label
                        key={option.id}
                        className={`flex min-h-10 min-w-0 items-center gap-2.5 rounded border px-3 py-2 text-xs focus-within:ring-2 focus-within:ring-[#589edb] ${disabled ? '' : 'cursor-pointer hover:border-[#71a4ff]'} ${value === option.id ? 'border-[#347aff] bg-[#edf4ff]' : 'border-[#dfe7f1] bg-white'}`}
                      >
                        <input
                          className="size-4 shrink-0 appearance-none rounded-full border border-[#bccce0] checked:border-[#173477] checked:bg-[#173477]"
                          type="radio"
                          name={`question-${question.id}`}
                          checked={value === option.id}
                          onChange={() => setDraft({ ...draft, [question.id]: option.id })}
                        />
                        <span className="[overflow-wrap:anywhere]">{option.description}</span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>
            )
          })}

          <div className={`${panel} px-4 py-3 sm:px-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium" aria-live="polite" role="status">
                  {result || `${answeredCount} de ${questions.length} ${questions.length === 1 ? 'pergunta respondida' : 'perguntas respondidas'}`}
                </p>
                {!canTakeAssessment && <p className="mt-1 text-xs text-muted-foreground">{assessment.type === 'FINAL'
                  ? 'É necessária uma matrícula ativa ou concluída para enviar respostas.'
                  : 'É necessária uma matrícula ativa para enviar respostas.'}</p>}
                {completed && !currentAttempt.isApproved && attemptNumber >= assessment.maxAttempts && (
                  <p className="mt-1 text-xs text-muted-foreground">Limite de tentativas atingido.</p>
                )}
                {saved.size > 0 && canSubmit && <p className="mt-1 text-xs text-muted-foreground">{saved.size} de {questions.length} já registradas nesta tentativa.</p>}
              </div>
              {canSubmit && (
                <Button type="submit" size="lg" className="rounded-md bg-[#173477] px-4 text-xs text-white hover:bg-[#214691]" disabled={submitting || answeredCount !== questions.length}>
                  <Check aria-hidden="true" />
                  {submitting ? 'Enviando…' : submitError ? 'Retomar envio' : 'Enviar avaliação'}
                </Button>
              )}
              {canStartNext && (
                <Button type="button" size="lg" onClick={() => {
                  setDraft({})
                  setSubmitError('')
                  setStartingNext(true)
                }}>Nova tentativa</Button>
              )}
            </div>
            {submitError && <p className="mt-2 text-sm text-destructive" role="alert">{submitError}</p>}
          </div>
          {previousAttempts.length > 0 && (
            <details className={`${panel} px-4 py-3 text-xs sm:px-5`}>
              <summary className="cursor-pointer font-medium">Tentativas anteriores</summary>
              <ul className="mt-2 divide-y divide-[#e4eaf1]">
                {previousAttempts.map((item) => (
                  <li key={item.id} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2">
                    <span>Tentativa {item.attemptNumber} · {new Date(item.createdAt).toLocaleDateString('pt-BR')}</span>
                    <span>{item.score === null ? 'Pendente' : `${item.isApproved ? 'Aprovada' : 'Reprovada'} · Nota ${formatScore(item.score)}`}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </form>
      </div>
    </div>
  )
}

export default AvaliacaoDetalhe
