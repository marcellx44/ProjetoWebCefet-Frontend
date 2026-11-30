import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Check, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import { Separator } from '../../components/ui/separator'
import { obterAvaliacoesDoUsuario, type TentativaAvaliacao } from '../../data/avaliacoes'
import { obterUsuarioAtual } from '../../data/usuarioAtual'
import './AvaliacaoDetalhe.css'

function AvaliacaoDetalhe() {
  const { id } = useParams()
  const usuario = obterUsuarioAtual()
  const avaliacao = obterAvaliacoesDoUsuario(usuario.id).find((item) => item.id === Number(id))
  const [nota, setNota] = useState('85')
  const [tentativas, setTentativas] = useState<TentativaAvaliacao[]>(() => avaliacao?.tentativas ?? [])
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    setNota('85')
    setTentativas(avaliacao?.tentativas ?? [])
    setMensagem('')
  }, [avaliacao])

  const aprovada = tentativas.some((tentativa) => tentativa.resultado === 'APROVADA')
  const bloqueada = !avaliacao || aprovada || tentativas.length >= avaliacao.limiteTentativas
  const numeroTentativa = tentativas.length + 1

  function enviarTentativa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!avaliacao || bloqueada) return

    const notaNumerica = Number(nota)
    if (!Number.isFinite(notaNumerica) || notaNumerica < 0 || notaNumerica > 100) {
      setMensagem('Informe uma nota entre 0 e 100.')
      return
    }

    const agora = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date()).replace(',', ' ·')
    const resultado = notaNumerica >= avaliacao.notaMinima ? 'APROVADA' : 'REPROVADA'

    setTentativas((atuais) => [
      ...atuais,
      { numero: atuais.length + 1, nota: notaNumerica, resultado, data: agora },
    ])
    setMensagem(`Tentativa enviada. Resultado: ${resultado.toLowerCase()}.`)
  }

  if (!avaliacao) {
    return (
      <LayoutAluno caminho={`~/aluno/avaliacoes/${id ?? ''}`} className="avaliacao-detalhe-pagina">
        <div className="avaliacao-detalhe-conteudo">
          <p>Avaliação não encontrada.</p>
          <Link to="/aluno/avaliacoes">Voltar às avaliações</Link>
        </div>
      </LayoutAluno>
    )
  }

  return (
    <LayoutAluno caminho={`~/aluno/avaliacoes/${avaliacao.id}`} className="avaliacao-detalhe-pagina">
      <div className="avaliacao-detalhe-conteudo">
        <nav className="avaliacao-detalhe-breadcrumb" aria-label="Navegação estrutural">
          <Link to="/aluno/avaliacoes">Avaliações</Link>
          <ChevronRight aria-hidden="true" />
          <span>{avaliacao.curso}</span>
          <ChevronRight aria-hidden="true" />
          <strong>{avaliacao.nome}</strong>
        </nav>

        <header className="avaliacao-detalhe-cabecalho">
          <p>// AVALIAÇÃO · {avaliacao.id}</p>
          <h1>{avaliacao.nome} · {avaliacao.curso}</h1>
          <span>Registre a nota da sua tentativa. A aprovação é calculada pela nota mínima.</span>
        </header>

        <Separator className="avaliacao-detalhe-separador" />

        <div className="avaliacao-detalhe-grade">
          <div className="avaliacao-detalhe-principal">
            <form className="avaliacao-tentativa" onSubmit={enviarTentativa}>
              <p className="avaliacao-tentativa__rotulo">// NOVA TENTATIVA</p>
              <label htmlFor="nota-avaliacao">Nota obtida (0 a 100)</label>
              <div className="avaliacao-tentativa__linha">
                <div className="avaliacao-tentativa__campo">
                  <input
                    id="nota-avaliacao"
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={nota}
                    disabled={bloqueada}
                    onChange={(event) => setNota(event.target.value)}
                    required
                  />
                  <span>
                    {bloqueada
                      ? 'Não há mais tentativas disponíveis.'
                      : `Tentativa ${numeroTentativa} de ${avaliacao.limiteTentativas}`}
                  </span>
                </div>
                <button type="submit" disabled={bloqueada}>
                  <Check aria-hidden="true" />
                  Enviar tentativa
                </button>
              </div>
              <p className="avaliacao-tentativa__endpoint">
                POST /assessments/{avaliacao.id}/attempts &#123; enrollmentId: 88, score: {nota || 0} &#125;
              </p>
              {mensagem && <p className="avaliacao-tentativa__mensagem" aria-live="polite">{mensagem}</p>}
            </form>

            <section className="avaliacao-historico" aria-labelledby="tentativas-titulo">
              <div className="avaliacao-historico__cabecalho">
                <h2 id="tentativas-titulo">Suas tentativas</h2>
                <code>GET /assessments/{avaliacao.id}/attempts</code>
              </div>
              <div className="avaliacao-historico__tabela-scroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">NOTA</th>
                      <th scope="col">RESULTADO</th>
                      <th scope="col">DATA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tentativas.length ? tentativas.map((tentativa) => (
                      <tr key={tentativa.numero}>
                        <td>{tentativa.numero}</td>
                        <td>{tentativa.nota}</td>
                        <td>
                          <span className={`avaliacao-resultado ${tentativa.resultado === 'APROVADA' ? 'is-aprovada' : 'is-reprovada'}`}>
                            <i aria-hidden="true" />{tentativa.resultado}
                          </span>
                        </td>
                        <td>{tentativa.data}</td>
                      </tr>
                    )) : (
                      <tr><td className="avaliacao-historico__vazio" colSpan={4}>Nenhuma tentativa registrada.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="avaliacao-regras" aria-label="Regras da avaliação">
            <h2>// REGRAS DA AVALIAÇÃO</h2>
            <dl>
              <div><dt>tipo</dt><dd>{avaliacao.tipo}</dd></div>
              <div><dt>nota mínima</dt><dd>{avaliacao.notaMinima}</dd></div>
              <div><dt>máx. tentativas</dt><dd>{avaliacao.limiteTentativas}</dd></div>
              <div><dt>matrícula</dt><dd>ACTIVE</dd></div>
            </dl>
            <div className="avaliacao-regras__aviso">
              <AlertCircle aria-hidden="true" />
              <div>
                <strong>Erros possíveis</strong>
                <p>Limite de tentativas atingido · avaliação já aprovada · matrícula não ativa.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default AvaliacaoDetalhe
