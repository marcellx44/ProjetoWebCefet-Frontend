import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Check, ChevronRight } from 'lucide-react'
import { Link, useParams } from 'react-router'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { obterAvaliacoesDoUsuario, type TentativaAvaliacao } from '../../../data/avaliacoes'
import { obterUsuarioAtual } from '../../../data/usuarioAtual'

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
      <LayoutAluno caminho={`~/aluno/avaliacoes/${id ?? ''}`}>
        <div className="px-[18px] pb-7 pt-[17px] max-[760px]:px-[14px] max-[760px]:pb-6">
          <p className="text-foreground">Avaliação não encontrada.</p>
          <Link className="text-primary" to="/aluno/avaliacoes">Voltar às avaliações</Link>
        </div>
      </LayoutAluno>
    )
  }

  return (
    <LayoutAluno caminho={`~/aluno/avaliacoes/${avaliacao.id}`}>
      <div className="px-[18px] pb-7 pt-[17px] max-[760px]:px-[14px] max-[760px]:pb-6">
        <nav className="mb-2 flex min-w-0 items-center gap-1.5 text-[10px] text-[#64748b] [&_a]:text-inherit [&_a]:no-underline [&_a:hover]:text-primary [&_svg]:size-[10px] [&_strong]:truncate [&_strong]:font-medium [&_strong]:text-foreground" aria-label="Navegação estrutural">
          <Link to="/aluno/avaliacoes">Avaliações</Link><ChevronRight aria-hidden="true" />
          <span>{avaliacao.curso}</span><ChevronRight aria-hidden="true" />
          <strong>{avaliacao.nome}</strong>
        </nav>

        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// AVALIAÇÃO · {avaliacao.id}</p>
          <h1 className="m-0 text-[26px] font-semibold leading-[1.3] text-[#111827]">{avaliacao.nome} · {avaliacao.curso}</h1>
          <span className="mt-[5px] block text-xs text-[#64748b]">Registre a nota da sua tentativa. A aprovação é calculada pela nota mínima.</span>
        </header>

        <Separator className="mb-[13px] mt-[14px]" />

        <div className="grid grid-cols-1 items-start gap-[14px] min-[761px]:grid-cols-[minmax(0,1fr)_188px]">
          <div className="grid min-w-0 gap-3">
            <form className="rounded-[5px] border border-border bg-white px-[14px] pb-[11px] pt-[13px]" onSubmit={enviarTentativa}>
              <p className="mb-2.5 mt-0 font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// NOVA TENTATIVA</p>
              <label className="mb-1 block text-[11px] text-foreground" htmlFor="nota-avaliacao">Nota obtida (0 a 100)</label>
              <div className="flex items-center gap-1.5 max-[480px]:items-stretch max-[480px]:flex-col">
                <div className="grid min-w-0 flex-1 gap-1">
                  <input
                    className="h-[25px] w-full rounded border border-[#589edb] bg-white px-[9px] text-[11px] text-foreground focus-visible:outline-2 focus-visible:outline-[#589edb] focus-visible:outline-offset-1 disabled:bg-background disabled:text-[#64748b]"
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
                  <span className="text-[9px] text-[#64748b]">
                    {bloqueada
                      ? 'Não há mais tentativas disponíveis.'
                      : `Tentativa ${numeroTentativa} de ${avaliacao.limiteTentativas}`}
                  </span>
                </div>
                <button className="inline-flex h-[26px] shrink-0 cursor-pointer items-center justify-center gap-[5px] rounded border border-[#19377f] bg-[#19377f] px-2.5 text-[11px] text-white hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-55 max-[480px]:min-h-[30px]" type="submit" disabled={bloqueada}>
                  <Check aria-hidden="true" />
                  Enviar tentativa
                </button>
              </div>
              <p className="mb-0 mt-2 font-mono text-[9px] text-[#64748b]">
                POST /assessments/{avaliacao.id}/attempts &#123; enrollmentId: 88, score: {nota || 0} &#125;
              </p>
              {mensagem && <p className="mb-0 mt-[7px] text-[10px] text-success" aria-live="polite">{mensagem}</p>}
            </form>

            <section aria-labelledby="tentativas-titulo">
              <div className="mb-2 flex items-center justify-between gap-2.5 max-[480px]:items-start max-[480px]:flex-col">
                <h2 className="m-0 text-xs font-medium text-foreground" id="tentativas-titulo">Suas tentativas</h2>
                <code className="truncate font-mono text-[9px] text-[#64748b]">GET /assessments/{avaliacao.id}/attempts</code>
              </div>
              <div className="overflow-x-auto rounded-[5px] border border-border bg-white">
                <table className="w-full min-w-[410px] border-collapse text-left">
                  <thead>
                    <tr>
                      <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">#</th>
                      <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">NOTA</th>
                      <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">RESULTADO</th>
                      <th className="h-[22px] bg-muted px-[9px] font-mono text-[8px] font-medium text-[#64748b]" scope="col">DATA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tentativas.length ? tentativas.map((tentativa) => (
                      <tr className="last:[&>td]:border-b-0" key={tentativa.numero}>
                        <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{tentativa.numero}</td>
                        <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{tentativa.nota}</td>
                        <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">
                          <span className={`inline-flex items-center gap-1 rounded px-[5px] py-0.5 text-[8px] ${tentativa.resultado === 'APROVADA' ? 'bg-[#d9f8e7] text-[#008747]' : 'bg-[#ffe0e0] text-[#c62828]'}`}>
                            <i className="size-1 rounded-full bg-current" aria-hidden="true" />{tentativa.resultado}
                          </span>
                        </td>
                        <td className="h-9 whitespace-nowrap border-t border-[#e4eaf1] px-[9px] font-mono text-[9px] text-foreground">{tentativa.data}</td>
                      </tr>
                    )) : (
                      <tr><td className="h-9 border-t border-[#e4eaf1] px-[9px] text-center font-sans text-[9px] text-[#64748b]" colSpan={4}>Nenhuma tentativa registrada.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="rounded-[5px] border border-border bg-white px-[11px] pb-[11px] pt-3 max-[760px]:order-first" aria-label="Regras da avaliação">
            <h2 className="mb-2 mt-0 font-mono text-[9px] font-medium tracking-[0.04em] text-[#64748b]">// REGRAS DA AVALIAÇÃO</h2>
            <dl className="m-0">
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">tipo</dt><dd className="m-0 text-right font-mono text-foreground">{avaliacao.tipo}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">nota mínima</dt><dd className="m-0 text-right font-mono text-foreground">{avaliacao.notaMinima}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">máx. tentativas</dt><dd className="m-0 text-right font-mono text-foreground">{avaliacao.limiteTentativas}</dd></div>
              <div className="flex justify-between gap-2 border-b border-[#e4eaf1] py-2 text-[9px]"><dt className="font-mono text-[#64748b]">matrícula</dt><dd className="m-0 text-right font-mono text-foreground">ACTIVE</dd></div>
            </dl>
            <div className="mt-2 flex items-start gap-[7px] rounded-[5px] border border-[#ffbd3a] bg-[#fff5d9] p-2 text-[#8a5b00] [&_svg]:size-3 [&_svg]:shrink-0">
              <AlertCircle aria-hidden="true" />
              <div>
                <strong className="mb-[3px] block text-[10px] font-medium">Erros possíveis</strong>
                <p className="m-0 text-[9px] leading-[1.4]">Limite de tentativas atingido · avaliação já aprovada · matrícula não ativa.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default AvaliacaoDetalhe
