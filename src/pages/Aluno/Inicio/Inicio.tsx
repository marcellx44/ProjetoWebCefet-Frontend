import { useEffect, useState } from 'react'
import { Award, CircleCheck, GraduationCap, Play } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import ResumoCard from '../../../components/AlunoComponents/ResumoCard'
import { Button } from '../../../components/ui/button'
import { Separator } from '../../../components/ui/separator'
import { mapUsuarioAtual } from '../../../data/usuarioAtual'
import { getAssessmentStatus } from '../../../lib/assessmentStatus'
import { getAuthErrorMessage } from '../../../lib/authError'
import { getAuthSession } from '../../../lib/authSession'
import { obterIniciais } from '../../../lib/utils'
import { assessmentService } from '../../../services/assessmentService'
import { certificateService } from '../../../services/certificateService'
import { courseService } from '../../../services/courseService'
import type { AuthUser } from '../../../types/auth'
import type { Enrollment } from '../../../types/course'

type PendingAssessment = { id: number | string; title: string; courseId: number }

async function listEnrollments(accessToken: string) {
  const enrollments: Enrollment[] = []
  const limit = 100

  for (let page = 1; ; page++) {
    const items = await courseService.listOwnEnrollments(accessToken, { page, limit })
    enrollments.push(...items)
    if (items.length < limit) return enrollments
  }
}

function Inicio() {
  const session = getAuthSession()
  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  return <PainelAluno key={session.user.id} user={session.user} accessToken={session.tokens.accessToken} />
}

function PainelAluno({ user, accessToken }: { user: AuthUser; accessToken: string }) {
  const usuario = mapUsuarioAtual(user)
  const [matriculas, setMatriculas] = useState<Enrollment[] | null>(null)
  const [titulos, setTitulos] = useState(new Map<number, string>())
  const [avaliacoes, setAvaliacoes] = useState<PendingAssessment[] | null>(null)
  const [totalCertificados, setTotalCertificados] = useState<number | null>(null)
  const [erroCursos, setErroCursos] = useState('')
  const [erroAvaliacoes, setErroAvaliacoes] = useState('')
  const [erroCertificados, setErroCertificados] = useState('')

  useEffect(() => {
    let active = true

    async function carregarPendencias() {
      let enrollments: Enrollment[]
      try {
        enrollments = await listEnrollments(accessToken)
        if (!active) return
      } catch (error) {
        if (active) {
          setErroCursos(getAuthErrorMessage(error, 'Não foi possível carregar seus cursos.'))
          setErroAvaliacoes('Não foi possível consultar avaliações sem carregar suas matrículas.')
        }
        return
      }

      const courseIds = [...new Set(enrollments.filter(({ status }) => status === 'ACTIVE').map(({ courseId }) => courseId))]
      const titlesRequest = Promise.allSettled(courseIds.map((id) => courseService.getById(id, accessToken)))
        .then((courses) => {
          if (!active) return
          setTitulos(new Map(courses.flatMap((course) => course.status === 'fulfilled'
            ? [[course.value.id, course.value.title] as const]
            : [],
          )))
          setMatriculas(enrollments)
        })

      const assessmentsRequest = Promise.all(courseIds.map((id) => assessmentService.listByCourseWithAttempts(id, accessToken)))
        .then((groups) => {
          if (active) setAvaliacoes(groups.flat().filter((assessment) => getAssessmentStatus(assessment) === 'PENDENTE'))
        })
        .catch((error: unknown) => {
          if (active) setErroAvaliacoes(getAuthErrorMessage(error, 'Não foi possível carregar as avaliações pendentes.'))
        })

      await Promise.all([titlesRequest, assessmentsRequest])
    }

    void carregarPendencias()
    certificateService.listMine(accessToken)
      .then((certificates) => {
        if (active) setTotalCertificados(certificates.length)
      })
      .catch((error: unknown) => {
        if (active) setErroCertificados(getAuthErrorMessage(error, 'Não foi possível carregar seus certificados.'))
      })

    return () => { active = false }
  }, [accessToken])

  const matriculasAtivas = matriculas?.filter(({ status }) => status === 'ACTIVE') ?? []
  const cursosConcluidos = matriculas?.filter(({ status }) => status === 'COMPLETED') ?? []

  return (
    <LayoutAluno caminho="~/aluno/inicio" usuario={usuario}>
      <div className="px-6 py-7 max-[520px]:px-[14px] max-[520px]:py-5">
        <header>
          <p className="mb-[5px] font-mono text-[10px] tracking-[0.04em] text-[#64748b]">// ALUNO · INÍCIO</p>
          <h1 className="m-0 text-[26px] font-semibold leading-[1.25] text-[#111827]">Olá, {usuario.nome.split(' ')[0]}</h1>
          <p className="mt-1.5 text-[13px] text-[#64748b]">
            Seus cursos, avaliações e certificados em um só lugar.
          </p>
        </header>

        <Separator className="mt-5" />

        <section className="mb-[18px] mt-[18px] grid grid-cols-1 gap-3 min-[851px]:grid-cols-3 max-[760px]:mt-5 max-[760px]:gap-2.5" aria-label="Resumo do aluno">
          <ResumoCard titulo="Matrículas ativas" valor={matriculas ? matriculasAtivas.length : '—'} icone={<GraduationCap />} />
          <ResumoCard titulo="Cursos concluídos" valor={matriculas ? cursosConcluidos.length : '—'} icone={<CircleCheck />} />
          <ResumoCard titulo="Certificados" valor={totalCertificados ?? '—'} icone={<Award />} />
        </section>
        {erroCertificados && <p className="mb-4 text-xs text-destructive" role="alert">{erroCertificados}</p>}

        <div className="grid grid-cols-1 items-start gap-4 min-[851px]:grid-cols-[minmax(0,1.8fr)_minmax(240px,0.9fr)]">
          <section aria-labelledby="cursos-titulo">
            <div className="mb-2.5 flex items-center justify-between gap-3 max-[520px]:items-start max-[520px]:flex-col">
              <h2 id="cursos-titulo" className="m-0 text-sm font-medium text-foreground">Cursos pendentes</h2>
            </div>

            {erroCursos ? (
              <p className="text-xs text-destructive" role="alert">{erroCursos}</p>
            ) : !matriculas ? (
              <p className="text-xs text-muted-foreground" role="status">Carregando cursos…</p>
            ) : matriculasAtivas.length === 0 && (
              <p className="text-xs text-muted-foreground">Você não tem cursos pendentes.</p>
            )}
            <div className="grid gap-2.5">
              {matriculasAtivas.map((matricula) => {
                const titulo = titulos.get(matricula.courseId) ?? `Curso ${matricula.courseId}`

                return (
                  <article className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-white p-3 max-[520px]:flex-wrap" key={matricula.id}>
                    <div className="grid size-[42px] shrink-0 place-items-center rounded-[5px] bg-[#0d2a42] font-mono text-[11px] text-white" aria-hidden="true">{obterIniciais(titulo)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="m-0 truncate text-xs font-medium text-foreground">{titulo}</h3>
                        <span className="shrink-0 rounded-[3px] bg-success-subtle px-1.5 py-0.5 font-mono text-[8px] text-success">● ATIVA</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div
                          className="h-1 flex-1 overflow-hidden rounded-full bg-muted [&>span]:block [&>span]:h-full [&>span]:rounded-[inherit] [&>span]:bg-chart-2"
                          role="progressbar"
                          aria-label={`Progresso em ${titulo}`}
                          aria-valuenow={matricula.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span style={{ width: `${matricula.progress}%` }} />
                        </div>
                        <span className="shrink-0 font-mono text-[9px] text-[#64748b]">{matricula.progress}%</span>
                      </div>
                    </div>
                    <Button
                      render={<Link to={`/aluno/cursos/${matricula.courseId}`} />}
                      size="sm"
                      className="h-8 min-w-0 gap-1.5 rounded-[4px] bg-[#19377f] px-2.5 text-[11px] max-[520px]:ml-auto"
                    >
                      <Play aria-hidden="true" />
                      Continuar
                    </Button>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="rounded-md border border-border bg-white p-4" aria-labelledby="avaliacoes-titulo">
            <h2 id="avaliacoes-titulo" className="mb-3 mt-0 text-sm font-medium text-foreground">Avaliações pendentes</h2>
            {erroAvaliacoes ? (
              <p className="text-xs text-destructive" role="alert">{erroAvaliacoes}</p>
            ) : !avaliacoes ? (
              <p className="text-xs text-muted-foreground" role="status">Carregando avaliações…</p>
            ) : avaliacoes.length === 0 ? (
              <p className="text-xs text-muted-foreground">Você não tem avaliações pendentes.</p>
            ) : (
              <ul className="divide-y divide-border">
                {avaliacoes.map((avaliacao) => (
                  <li key={avaliacao.id} className="py-2 first:pt-0 last:pb-0">
                    <Link className="block break-words text-xs font-medium text-primary hover:underline" to={`/aluno/avaliacoes/${avaliacao.id}`}>
                      {avaliacao.title}
                      <span className="mt-1 block font-normal text-muted-foreground">
                        {titulos.get(avaliacao.courseId) ?? `Curso ${avaliacao.courseId}`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default Inicio
