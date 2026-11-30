import { Link } from 'react-router'
import { Eye } from 'lucide-react'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import { Separator } from '../../components/ui/separator'
import { obterAvaliacoesDoUsuario } from '../../data/avaliacoes'
import { obterUsuarioAtual } from '../../data/usuarioAtual'
import './Avaliacoes.css'

function Avaliacoes() {
  const usuario = obterUsuarioAtual()
  const avaliacoes = obterAvaliacoesDoUsuario(usuario.id)

  return (
    <LayoutAluno caminho="~/aluno/avaliacoes" className="avaliacoes-pagina">
      <div className="avaliacoes-conteudo">
        <header className="avaliacoes-cabecalho">
          <p>// ALUNO · AVALIAÇÕES</p>
          <h1>Avaliações</h1>
          <span>Avaliações dos módulos (MODULE) e final (FINAL) dos cursos em que você está matriculado.</span>
        </header>

        <Separator className="avaliacoes-separador" />

        <p className="avaliacoes-endpoint">
          GET /users/{usuario.id}/assessments&nbsp; · &nbsp;GET /assessments/:id/attempts
        </p>

        <div className="avaliacoes-tabela-scroll">
          <table className="avaliacoes-tabela">
            <thead>
              <tr>
                <th scope="col">AVALIAÇÃO</th>
                <th scope="col">CURSO</th>
                <th scope="col">TIPO</th>
                <th scope="col">NOTA MÍNIMA</th>
                <th scope="col">TENTATIVAS</th>
                <th scope="col">SITUAÇÃO</th>
                <th scope="col">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              {avaliacoes.map((avaliacao) => (
                <tr className="avaliacoes-linha" key={avaliacao.id}>
                  <td>{avaliacao.nome}</td>
                  <td>{avaliacao.curso}</td>
                  <td>
                    <span className={`avaliacoes-tipo${avaliacao.tipo === 'FINAL' ? ' is-final' : ''}`}>
                      {avaliacao.tipo}
                    </span>
                  </td>
                  <td className="avaliacoes-numero">{avaliacao.notaMinima}</td>
                  <td className="avaliacoes-numero">
                    {avaliacao.tentativas.length} / {avaliacao.limiteTentativas}
                  </td>
                  <td>
                    <span className={`avaliacoes-situacao avaliacoes-situacao--${avaliacao.situacao.toLowerCase().replaceAll(' ', '-')}`}>
                      {avaliacao.situacao === 'APROVADA' && <i aria-hidden="true" />}
                      {avaliacao.situacao === 'LIMITE ATINGIDO' && <i aria-hidden="true" />}
                      {avaliacao.situacao}
                    </span>
                  </td>
                  <td>
                    <Link
                      className="avaliacoes-acao"
                      to={`/aluno/avaliacoes/${avaliacao.id}`}
                      aria-label={`Ver avaliação: ${avaliacao.nome}`}
                    >
                      <Eye aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default Avaliacoes
