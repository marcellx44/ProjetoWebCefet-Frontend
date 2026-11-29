import { Fragment, useState } from 'react'
import { Eye } from 'lucide-react'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import { Separator } from '../../components/ui/separator'
import './Avaliacoes.css'

type SituacaoAvaliacao = 'PENDENTE' | 'APROVADA' | 'LIMITE ATINGIDO'

type AvaliacaoItem = {
  id: number
  nome: string
  curso: string
  tipo: 'FINAL' | 'MODULE'
  notaMinima: number
  tentativasUsadas: number
  limiteTentativas: number
  situacao: SituacaoAvaliacao
  ultimaNota?: number
}

const avaliacoes: AvaliacaoItem[] = [
  {
    id: 1,
    nome: 'Avaliação final',
    curso: 'NestJS do Zero',
    tipo: 'FINAL',
    notaMinima: 70,
    tentativasUsadas: 0,
    limiteTentativas: 3,
    situacao: 'PENDENTE',
  },
  {
    id: 2,
    nome: 'Módulo 02 · Knex',
    curso: 'NestJS do Zero',
    tipo: 'MODULE',
    notaMinima: 60,
    tentativasUsadas: 2,
    limiteTentativas: 3,
    situacao: 'APROVADA',
    ultimaNota: 85,
  },
  {
    id: 3,
    nome: 'Módulo 01 · Introdução',
    curso: 'NestJS do Zero',
    tipo: 'MODULE',
    notaMinima: 60,
    tentativasUsadas: 1,
    limiteTentativas: 3,
    situacao: 'APROVADA',
    ultimaNota: 78,
  },
  {
    id: 4,
    nome: 'Módulo 01 · Componentes',
    curso: 'React Moderno',
    tipo: 'MODULE',
    notaMinima: 60,
    tentativasUsadas: 3,
    limiteTentativas: 3,
    situacao: 'LIMITE ATINGIDO',
    ultimaNota: 48,
  },
]

function Avaliacoes() {
  const [avaliacaoAberta, setAvaliacaoAberta] = useState<number | null>(null)

  function alternarDetalhes(id: number) {
    setAvaliacaoAberta((atual) => atual === id ? null : id)
  }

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
          GET /assessments?courseId=12&nbsp; · &nbsp;GET /assessments/:id/attempts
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
              {avaliacoes.map((avaliacao) => {
                const aberta = avaliacaoAberta === avaliacao.id

                return (
                  <Fragment key={avaliacao.id}>
                    <tr className="avaliacoes-linha">
                      <td>{avaliacao.nome}</td>
                      <td>{avaliacao.curso}</td>
                      <td>
                        <span className={`avaliacoes-tipo${avaliacao.tipo === 'FINAL' ? ' is-final' : ''}`}>
                          {avaliacao.tipo}
                        </span>
                      </td>
                      <td className="avaliacoes-numero">{avaliacao.notaMinima}</td>
                      <td className="avaliacoes-numero">
                        {avaliacao.tentativasUsadas} / {avaliacao.limiteTentativas}
                      </td>
                      <td>
                        <span className={`avaliacoes-situacao avaliacoes-situacao--${avaliacao.situacao.toLowerCase().replaceAll(' ', '-')}`}>
                          {avaliacao.situacao === 'APROVADA' && <i aria-hidden="true" />}
                          {avaliacao.situacao === 'LIMITE ATINGIDO' && <i aria-hidden="true" />}
                          {avaliacao.situacao}
                        </span>
                      </td>
                      <td>
                        <button
                          className="avaliacoes-acao"
                          type="button"
                          aria-label={`${aberta ? 'Ocultar' : 'Ver'} detalhes: ${avaliacao.nome}`}
                          aria-expanded={aberta}
                          onClick={() => alternarDetalhes(avaliacao.id)}
                        >
                          <Eye aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                    {aberta && (
                      <tr className="avaliacoes-detalhes" key={`${avaliacao.id}-detalhes`}>
                        <td colSpan={7}>
                          <div className="avaliacoes-detalhes__conteudo">
                            <div>
                              <strong>Detalhes da avaliação</strong>
                              <span>{avaliacao.nome} · {avaliacao.curso}</span>
                            </div>
                            <dl>
                              <div><dt>Nota mínima</dt><dd>{avaliacao.notaMinima}</dd></div>
                              <div><dt>Tentativas utilizadas</dt><dd>{avaliacao.tentativasUsadas} de {avaliacao.limiteTentativas}</dd></div>
                              {avaliacao.ultimaNota !== undefined && (
                                <div><dt>Última nota</dt><dd>{avaliacao.ultimaNota}</dd></div>
                              )}
                            </dl>
                            <p>
                              {avaliacao.situacao === 'PENDENTE'
                                ? 'Você ainda não iniciou esta avaliação.'
                                : avaliacao.situacao === 'APROVADA'
                                  ? 'Avaliação aprovada. O resultado foi registrado no seu curso.'
                                  : 'Você utilizou todas as tentativas disponíveis para esta avaliação.'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default Avaliacoes
