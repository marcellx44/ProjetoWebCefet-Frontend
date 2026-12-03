import { Award, CircleCheck, GraduationCap, Play } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import ResumoCard from '../../../components/AlunoComponents/ResumoCard'
import { Button } from '../../../components/ui/button'
import { Separator } from '../../../components/ui/separator'
import { cursos } from '../../../data/cursos'
import { obterMatriculasDoUsuario, obterCertificadosDoUsuario } from '../../../data/dadosAluno'
import { obterAvaliacoesDoUsuario } from '../../../data/avaliacoes'
import { obterUsuarioAtual } from '../../../data/usuarioAtual'
import { Link } from 'react-router'

function Inicio() {
  const usuario = obterUsuarioAtual()
  const matriculas = obterMatriculasDoUsuario(usuario.id)
  const matriculasAtivas = matriculas.filter((matricula) => matricula.status === 'ACTIVE')
  const cursosConcluidos = matriculas.filter((matricula) => matricula.status === 'COMPLETED')
  const avaliacoes = obterAvaliacoesDoUsuario(usuario.id)
  const certificados = obterCertificadosDoUsuario(usuario.id)

  return (
    <LayoutAluno caminho="~/aluno/inicio">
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
          <ResumoCard titulo="Matrículas ativas" valor={matriculasAtivas.length} icone={<GraduationCap />} />
          <ResumoCard titulo="Cursos concluídos" valor={cursosConcluidos.length} icone={<CircleCheck />} />
          <ResumoCard titulo="Certificados" valor={certificados.length} icone={<Award />} />
        </section>

        <div className="grid grid-cols-1 items-start gap-4 min-[851px]:grid-cols-[minmax(0,1.8fr)_minmax(240px,0.9fr)]">
          <section aria-labelledby="cursos-titulo">
            <div className="mb-2.5 flex items-center justify-between gap-3 max-[520px]:items-start max-[520px]:flex-col">
              <h2 id="cursos-titulo" className="m-0 text-sm font-medium text-foreground">Continuar estudando</h2>
              <span className="font-mono text-[9px] text-[#64748b]">GET /users/{usuario.id}/enrollments?status=ACTIVE</span>
            </div>

            <div className="grid gap-2.5">
              {matriculasAtivas.map((matricula) => {
                const curso = cursos.find((item) => item.id === matricula.cursoId)
                if (!curso) return null

                return (
                  <article className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-white p-3 max-[520px]:flex-wrap" key={curso.id}>
                    <div className="grid size-[42px] shrink-0 place-items-center rounded-[5px] bg-[#0d2a42] font-mono text-[11px] text-white" aria-hidden="true">{curso.arte}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="m-0 truncate text-xs font-medium text-foreground">{curso.nome}</h3>
                        <span className="shrink-0 rounded-[3px] bg-success-subtle px-1.5 py-0.5 font-mono text-[8px] text-success">● ATIVA</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div
                          className="h-1 flex-1 overflow-hidden rounded-full bg-muted [&>span]:block [&>span]:h-full [&>span]:rounded-[inherit] [&>span]:bg-chart-2"
                          role="progressbar"
                          aria-label={`Progresso em ${curso.nome}`}
                          aria-valuenow={matricula.progresso}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span style={{ width: `${matricula.progresso}%` }} />
                        </div>
                        <span className="shrink-0 font-mono text-[9px] text-[#64748b]">{matricula.progresso}%</span>
                      </div>
                    </div>
                    <Button
                      render={<Link to={`/aluno/cursos/${curso.id}`} />}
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
            <h2 id="avaliacoes-titulo" className="mb-3 mt-0 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#526783]">// Avaliações dos seus cursos</h2>
            <p className="m-0 text-xs text-[#64748b]">{avaliacoes.length ? `${avaliacoes.length} avaliações vinculadas aos seus cursos.` : 'Nenhuma avaliação disponível para seus cursos.'}</p>
          </section>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default Inicio
