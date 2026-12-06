import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { getAuthSession } from '../../../lib/authSession'
import { getAuthErrorMessage } from '../../../lib/authError'
import { courseService } from '../../../services/courseService'
import type { Course, CourseCategory, Enrollment } from '../../../types/course'

const abas: { label: string; status: Enrollment['status'] }[] = [
  { label: 'Ativas', status: 'ACTIVE' },
  { label: 'Concluídas', status: 'COMPLETED' },
  { label: 'Canceladas', status: 'CANCELLED' },
]

function Matriculas() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [statusSelecionado, setStatusSelecionado] = useState<Enrollment['status']>('ACTIVE')
  const [matriculas, setMatriculas] = useState<Enrollment[]>([])
  const [cursos, setCursos] = useState<Course[]>([])
  const [categorias, setCategorias] = useState<CourseCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) return
    let active = true
    setLoading(true)

    Promise.all([
      courseService.listOwnEnrollments(accessToken, { status: statusSelecionado }),
      courseService.list(accessToken, { page: 1, limit: 100 }),
      courseService.listCategories(accessToken),
    ]).then(([enrollmentData, courseData, categoryData]) => {
      if (!active) return
      setMatriculas(enrollmentData)
      setCursos(courseData)
      setCategorias(categoryData)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar suas matrículas.'))
        setMatriculas([])
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, statusSelecionado])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  const categoryNames = new Map(categorias.map(({ id, name }) => [id, name]))

  return (
    <LayoutAluno caminho="~/aluno/matriculas">
      <div className="px-[22px] pb-7 pt-5 max-[560px]:px-4">
        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// ALUNO · MATRÍCULAS</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">Meus cursos</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">Cursos em que você está matriculado.</span>
        </header>

        <Separator className="mb-4 mt-[18px]" />

        <div className="inline-flex gap-0.5 rounded-md border border-[#e4eaf1] bg-muted p-[3px]" role="tablist" aria-label="Status das matrículas">
          {abas.map(({ label, status }) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusSelecionado === status}
              className={`h-[23px] cursor-pointer rounded px-2.5 text-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] ${statusSelecionado === status ? 'bg-white text-foreground shadow-[0_1px_2px_rgb(13_42_66_/_10%)]' : 'bg-transparent text-[#526783]'}`}
              onClick={() => setStatusSelecionado(status)}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="mb-[17px] mt-[18px] font-mono text-[9px] text-[#64748b]" aria-live="polite">
          GET /enrollments?status={statusSelecionado}
        </p>

        {loading ? <p className="my-7 text-center text-[13px] text-[#64748b]" role="status">Carregando suas matrículas…</p>
          : error ? <p className="my-7 text-center text-[13px] text-destructive" role="alert">{error}</p>
            : matriculas.length > 0 ? (
              <section className="grid auto-rows-min grid-cols-[repeat(auto-fill,minmax(min(100%,257px),257px))] items-start gap-[18px] max-[560px]:grid-cols-[minmax(0,1fr)]" aria-label="Cursos matriculados">
                {matriculas.map((matricula) => {
                  const curso = cursos.find(({ id }) => id === matricula.courseId)
                  const categoryName = curso
                    ? categoryNames.get(curso.categoryId) ?? `Categoria ${curso.categoryId}`
                    : 'Curso indisponível'
                  const title = curso?.title ?? `Curso ${matricula.courseId}`

                  return (
                    <article className="min-w-0 overflow-hidden rounded-md border border-border bg-white" key={matricula.id}>
                      <div className="flex h-[107px] flex-col justify-between overflow-hidden bg-[#0d2a42] bg-[linear-gradient(rgba(88,158,219,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(88,158,219,0.1)_1px,transparent_1px)] bg-size-[16px_16px] p-[11px] text-white">
                        <span className="font-mono text-[9px] text-chart-3">curso/{matricula.courseId}</span>
                        <strong className="font-mono text-[22px] leading-none">{title.slice(0, 12)}<i className="ml-0.5 text-highlight not-italic">_</i></strong>
                      </div>
                      <div className="px-3.5 pb-3 pt-[11px]">
                        <div className="flex flex-wrap gap-[5px]">
                          <span className="rounded-[3px] bg-secondary px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-primary">{categoryName}</span>
                          {curso && <span className="rounded-[3px] border border-border px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-[#64748b]">{curso.level}</span>}
                        </div>
                        <h2 className="mb-[7px] mt-[11px] truncate text-xs font-medium text-foreground">{title}</h2>
                        <p className="m-0 min-h-7 text-[10px] leading-[1.45] text-[#64748b]">{curso?.description ?? 'Os dados deste curso não estão disponíveis no catálogo.'}</p>
                        <div className="mt-2 flex justify-between text-[9px] text-[#64748b] [&>span:last-child]:text-foreground">
                          <span>Progresso</span><span>{matricula.progress}%</span>
                        </div>
                        <div className="mt-[5px] h-[5px] overflow-hidden rounded-full bg-muted [&>span]:block [&>span]:h-full [&>span]:rounded-[inherit] [&>span]:bg-chart-2" role="progressbar" aria-label={`Progresso em ${title}`} aria-valuenow={matricula.progress} aria-valuemin={0} aria-valuemax={100}>
                          <span style={{ width: `${matricula.progress}%` }} />
                        </div>
                        {curso && <Link className="mt-2.5 flex h-[26px] items-center justify-center rounded bg-[#19377f] text-[9px] text-white no-underline hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb]" to={`/aluno/cursos/${curso.id}`}>
                          {matricula.status === 'ACTIVE' ? 'Continuar curso' : 'Ver curso'}
                        </Link>}
                      </div>
                    </article>
                  )
                })}
              </section>
            ) : (
              <p className="my-7 text-center text-[13px] text-[#64748b]">
                Nenhuma matrícula {statusSelecionado === 'ACTIVE' ? 'ativa' : statusSelecionado === 'COMPLETED' ? 'concluída' : 'cancelada'} encontrada.
              </p>
            )}
      </div>
    </LayoutAluno>
  )
}

export default Matriculas
