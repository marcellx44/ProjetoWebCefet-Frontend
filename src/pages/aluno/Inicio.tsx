import { Award, CircleCheck, GraduationCap, Play } from 'lucide-react'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import ResumoCard from '../../components/aluno/ResumoCard'
import { Button } from '../../components/ui/button'
import { Separator } from '../../components/ui/separator'
import { cursos } from '../../data/cursos'
import { obterMatriculasDoUsuario, obterCertificadosDoUsuario } from '../../data/dadosAluno'
import { obterAvaliacoesDoUsuario } from '../../data/avaliacoes'
import { obterUsuarioAtual } from '../../data/usuarioAtual'
import { Link } from 'react-router'
import './Inicio.css'

function Inicio() {
  const usuario = obterUsuarioAtual()
  const matriculas = obterMatriculasDoUsuario(usuario.id)
  const matriculasAtivas = matriculas.filter((matricula) => matricula.status === 'ACTIVE')
  const cursosConcluidos = matriculas.filter((matricula) => matricula.status === 'COMPLETED')
  const avaliacoes = obterAvaliacoesDoUsuario(usuario.id)
  const certificados = obterCertificadosDoUsuario(usuario.id)

  return (
    <LayoutAluno caminho="~/aluno/inicio">
      <div className="inicio-conteudo">
        <header className="inicio-header">
          <p className="inicio-header__local">// ALUNO · INÍCIO</p>
          <h1 className="inicio-header__titulo">Olá, {usuario.nome.split(' ')[0]}</h1>
          <p className="inicio-header__descricao">
            Seus cursos, avaliações e certificados em um só lugar.
          </p>
        </header>

        <Separator className="inicio-separador" />

        <section className="resumo-cards" aria-label="Resumo do aluno">
          <ResumoCard titulo="Matrículas ativas" valor={matriculasAtivas.length} icone={<GraduationCap />} />
          <ResumoCard titulo="Cursos concluídos" valor={cursosConcluidos.length} icone={<CircleCheck />} />
          <ResumoCard titulo="Certificados" valor={certificados.length} icone={<Award />} />
        </section>

        <div className="inicio-colunas">
          <section className="cursos-secao" aria-labelledby="cursos-titulo">
            <div className="cursos-secao__cabecalho">
              <h2 id="cursos-titulo">Continuar estudando</h2>
              <span>GET /users/{usuario.id}/enrollments?status=ACTIVE</span>
            </div>

            <div className="cursos-lista">
              {matriculasAtivas.map((matricula) => {
                const curso = cursos.find((item) => item.id === matricula.cursoId)
                if (!curso) return null

                return (
                  <article className="curso-card" key={curso.id}>
                    <div className="curso-card__icone" aria-hidden="true">{curso.arte}</div>
                    <div className="curso-card__detalhes">
                      <div className="curso-card__titulo-linha">
                        <h3>{curso.nome}</h3>
                        <span className="curso-card__status">● ATIVA</span>
                      </div>
                      <div className="curso-card__progresso-linha">
                        <div
                          className="curso-card__progresso"
                          role="progressbar"
                          aria-label={`Progresso em ${curso.nome}`}
                          aria-valuenow={matricula.progresso}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <span style={{ width: `${matricula.progresso}%` }} />
                        </div>
                        <span className="curso-card__porcentagem">{matricula.progresso}%</span>
                      </div>
                    </div>
                    <Button
                      render={<Link to={`/aluno/cursos/${curso.id}`} />}
                      size="sm"
                      className="curso-card__botao"
                    >
                      <Play aria-hidden="true" />
                      Continuar
                    </Button>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="avaliacoes-secao" aria-labelledby="avaliacoes-titulo">
            <h2 id="avaliacoes-titulo">// Avaliações dos seus cursos</h2>
            <p>{avaliacoes.length ? `${avaliacoes.length} avaliações vinculadas aos seus cursos.` : 'Nenhuma avaliação disponível para seus cursos.'}</p>
          </section>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default Inicio
