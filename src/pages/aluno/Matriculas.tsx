import { useState } from 'react'
import { Link } from 'react-router'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import { Separator } from '../../components/ui/separator'
import { cursos } from '../../data/cursos'
import { obterMatriculasDoUsuario, type StatusMatricula } from '../../data/dadosAluno'
import { obterUsuarioAtual } from '../../data/usuarioAtual'
import './Matriculas.css'

const abas: { label: string; status: StatusMatricula }[] = [
  { label: 'Ativas', status: 'ACTIVE' },
  { label: 'Concluídas', status: 'COMPLETED' },
  { label: 'Canceladas', status: 'CANCELLED' },
]

function Matriculas() {
  const usuario = obterUsuarioAtual()
  const matriculas = obterMatriculasDoUsuario(usuario.id)
  const [statusSelecionado, setStatusSelecionado] = useState<StatusMatricula>('ACTIVE')
  const matriculasVisiveis = matriculas.filter(({ status }) => status === statusSelecionado)

  return (
    <LayoutAluno caminho="~/aluno/matriculas" className="matriculas-pagina">
      <div className="matriculas-conteudo">
        <header className="matriculas-cabecalho">
          <p>// ALUNO · MATRÍCULAS</p>
          <h1>Meus cursos</h1>
          <span>Cursos em que você está matriculado.</span>
        </header>

        <Separator className="matriculas-separador" />

        <div className="matriculas-abas" role="tablist" aria-label="Status das matrículas">
          {abas.map(({ label, status }) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusSelecionado === status}
              className={statusSelecionado === status ? 'is-active' : ''}
              onClick={() => setStatusSelecionado(status)}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="matriculas-endpoint" aria-live="polite">
          GET /users/{usuario.id}/enrollments?status={statusSelecionado}
        </p>

        {matriculasVisiveis.length > 0 ? (
          <section className="matriculas-grade" aria-label="Cursos matriculados">
            {matriculasVisiveis.map(({ cursoId, progresso }) => {
              const curso = cursos.find(({ id }) => id === cursoId)
              if (!curso) return null

              return (
                <article className="matricula-card" key={curso.id}>
                  <div className="matricula-card__arte">
                    <span>{curso.caminho}</span>
                    <strong>{curso.arte}<i>_</i></strong>
                  </div>
                  <div className="matricula-card__corpo">
                    <div className="matricula-card__etiquetas">
                      <span>{curso.categoria}</span>
                      <span>{curso.nivel}</span>
                    </div>
                    <h2>{curso.nome}</h2>
                    <p>{curso.descricao}</p>
                    <div className="matricula-card__progresso-info">
                      <span>Progresso</span>
                      <span>{progresso}%</span>
                    </div>
                    <div
                      className="matricula-card__progresso"
                      role="progressbar"
                      aria-label={`Progresso em ${curso.nome}`}
                      aria-valuenow={progresso}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <span style={{ width: `${progresso}%` }} />
                    </div>
                    <Link
                      className="matricula-card__continuar"
                      to={`/aluno/cursos/${curso.id}/aulas/${curso.id === 1 ? 4 : 1}`}
                    >
                      Continuar
                    </Link>
                  </div>
                </article>
              )
            })}
          </section>
        ) : (
          <p className="matriculas-vazio">
            Nenhuma matrícula {statusSelecionado === 'COMPLETED' ? 'concluída' : 'cancelada'} encontrada.
          </p>
        )}
      </div>
    </LayoutAluno>
  )
}

export default Matriculas
