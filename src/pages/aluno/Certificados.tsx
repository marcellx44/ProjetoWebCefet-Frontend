import { useState } from 'react'
import { Award, Check, Copy, Eye, KeyRound, X } from 'lucide-react'
import LayoutAluno from '../../components/aluno/LayoutAluno'
import { Separator } from '../../components/ui/separator'
import { cursos } from '../../data/cursos'
import { obterCertificadosDoUsuario } from '../../data/dadosAluno'
import { obterUsuarioAtual } from '../../data/usuarioAtual'
import './Certificados.css'

function Certificados() {
  const [copiado, setCopiado] = useState(false)
  const [certificadoSelecionado, setCertificadoSelecionado] = useState<number | null>(null)
  const usuario = obterUsuarioAtual()
  const certificados = obterCertificadosDoUsuario(usuario.id)
  const certificado = certificados[0]

  async function copiarLink(codigo = certificado?.codigo) {
    if (!codigo) return
    try {
      const linkVerificacao = `${window.location.origin}/certificados/verificar?code=${codigo}`
      await navigator.clipboard.writeText(linkVerificacao)
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <LayoutAluno caminho="~/aluno/certificados" className="certificados-pagina">
      <div className="certificados-conteudo">
        <header className="certificados-cabecalho">
          <p>// ALUNO · CERTIFICADOS</p>
          <h1>Meus certificados</h1>
          <span>Emitidos pelo administrador após 100% do curso e aprovação na avaliação final.</span>
        </header>

        <Separator className="certificados-separador" />

        {certificado ? (
          <div className="certificados-destaque-grade">
            <article className="certificado-destaque">
              <div className="certificado-destaque__arte" aria-hidden="true">
                <span><Award /></span>
              </div>
              <div className="certificado-destaque__dados">
                <p className="certificado-destaque__rotulo">// CERTIFICADO DE CONCLUSÃO</p>
                <h2>{usuario.nome}</h2>
                <p className="certificado-destaque__descricao">
                  concluiu o curso {cursos.find(({ id }) => id === certificado.cursoId)?.nome}
                </p>
                <dl className="certificado-destaque__metadados">
                  <div><dt>EMITIDO_EM</dt><dd>{certificado.emitidoEm.split('/').reverse().join('-')}</dd></div>
                  <div><dt>CÓDIGO</dt><dd>{certificado.codigo}</dd></div>
                </dl>
                <span className="certificado-status"><i aria-hidden="true" />{certificado.status}</span>
              </div>
            </article>

            <aside className="certificado-verificacao">
              <h2>// LINK PÚBLICO DE VERIFICAÇÃO</h2>
              <p className="certificado-verificacao__url">/certificados/verificar?<br />code={certificado.codigo}</p>
              <button type="button" onClick={() => copiarLink()}>
                {copiado ? <Check aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                {copiado ? 'Link copiado' : 'Copiar link'}
              </button>
              <p className="certificado-verificacao__endpoint">GET /certificates/verify/:code · público</p>
            </aside>
          </div>
        ) : (
          <p className="certificados-vazio">
            Você ainda não possui certificados. Eles aparecerão aqui após concluir um curso e ser aprovado na avaliação final.
          </p>
        )}

        <section className="certificados-lista" aria-labelledby="certificados-lista-titulo">
          <div className="certificados-lista__cabecalho">
            <h2 id="certificados-lista-titulo">Todos os certificados</h2>
            <span>GET /users/{usuario.id}/certificates</span>
          </div>
          <div className="certificados-tabela-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">CURSO</th>
                  <th scope="col">CÓDIGO</th>
                  <th scope="col">EMITIDO EM</th>
                  <th scope="col">STATUS</th>
                  <th scope="col">AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {certificados.map((item) => {
                  const curso = cursos.find(({ id }) => id === item.cursoId)
                  return (
                    <tr key={item.codigo}>
                      <td>{curso?.nome ?? 'Curso'}</td>
                      <td className="certificados-mono">{item.codigo}</td>
                      <td className="certificados-mono">{item.emitidoEm}</td>
                      <td><span className="certificado-status"><i aria-hidden="true" />{item.status}</span></td>
                      <td>
                        <button
                          type="button"
                          className="certificados-ver-acao"
                          aria-label={`Ver certificado de ${curso?.nome ?? 'curso'}`}
                          onClick={() => setCertificadoSelecionado(item.cursoId)}
                        >
                          <Eye aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {!certificados.length && <tr><td colSpan={5}>Você ainda não possui certificados.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {certificadoSelecionado !== null && (
        <div className="certificado-modal-fundo" onMouseDown={() => setCertificadoSelecionado(null)}>
          <section
            className="certificado-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificado-modal-titulo"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="certificado-modal__fechar" type="button" onClick={() => setCertificadoSelecionado(null)} aria-label="Fechar">
              <X aria-hidden="true" />
            </button>
            <p>// CERTIFICADO VÁLIDO</p>
            <h2 id="certificado-modal-titulo">{cursos.find(({ id }) => id === certificadoSelecionado)?.nome}</h2>
            <span>Emitido para {usuario.nome} em {certificados.find(({ cursoId }) => cursoId === certificadoSelecionado)?.emitidoEm}.</span>
            <code>{certificados.find(({ cursoId }) => cursoId === certificadoSelecionado)?.codigo}</code>
            <button
              className="certificado-modal__copiar"
              type="button"
              onClick={() => copiarLink(certificados.find(({ cursoId }) => cursoId === certificadoSelecionado)?.codigo)}
            >
              <Copy aria-hidden="true" />{copiado ? 'Link copiado' : 'Copiar link de verificação'}
            </button>
          </section>
        </div>
      )}
    </LayoutAluno>
  )
}

export default Certificados
