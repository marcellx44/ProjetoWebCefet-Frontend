import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  FileText,
  Play,
  Video,
} from 'lucide-react'
import { AppSidebar } from '../../components/Sidebar/AppSidebar'
import { Avatar, AvatarFallback } from '../../components/ui/avatar'
import { SidebarProvider } from '../../components/ui/sidebar'
import { cursos } from '../../data/cursos'
import './Aula.css'

type TipoAula = 'Vídeo' | 'Artigo' | 'Quiz'

type AulaItem = {
  id: number
  titulo: string
  tipo: TipoAula
}

type ModuloAulas = {
  id: number
  titulo: string
  aulas: AulaItem[]
}

//Comentario Mota: Botei essa pedrada aqui mas vai conectar com o backend depois
const videoExemplo = 'https://www.youtube.com/watch?v=3n3itDDgmQQ'

function obterUrlEmbedYoutube(link: string) {
  try {
    const url = new URL(link)
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '')
    let videoId = ''

    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] ?? ''
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      videoId = url.searchParams.get('v') ?? ''
      if (!videoId) {
        videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? ''
      }
    }

    if (!/^[\w-]{11}$/.test(videoId)) return null

    const parametros = new URLSearchParams({ controls: '1', rel: '0' })
    return `https://www.youtube-nocookie.com/embed/${videoId}?${parametros}`
  } catch {
    return null
  }
}

function criarModulos(cursoId: number, nomes: string[]): ModuloAulas[] {
  if (cursoId === 1) {
    return [
      {
        id: 1,
        titulo: 'Introdução ao NestJS',
        aulas: [
          { id: 1, titulo: 'O que é o NestJS', tipo: 'Vídeo' },
          { id: 2, titulo: 'Módulos e providers', tipo: 'Artigo' },
        ],
      },
      {
        id: 2,
        titulo: 'Banco de dados com Knex',
        aulas: [
          { id: 3, titulo: 'Migrations e seeds', tipo: 'Vídeo' },
          { id: 4, titulo: 'Query builder', tipo: 'Vídeo' },
          { id: 5, titulo: 'Revisão do módulo', tipo: 'Quiz' },
        ],
      },
    ]
  }

  return nomes.map((nome, index) => ({
    id: index + 1,
    titulo: nome,
    aulas: [{ id: index + 1, titulo: nome, tipo: 'Vídeo' }],
  }))
}

function Aula() {
  const { id, aulaId } = useParams()
  const navigate = useNavigate()
  const curso = cursos.find((item) => item.id === Number(id))
  const modulos = useMemo(
    () => curso ? criarModulos(curso.id, curso.modulos) : [],
    [curso],
  )
  const todasAulas = modulos.flatMap((modulo) => modulo.aulas)
  const aulaAtual = todasAulas.find((aula) => aula.id === Number(aulaId)) ?? todasAulas[0]
  const [concluidas, setConcluidas] = useState([1, 2, 3])
  const [modulosAbertos, setModulosAbertos] = useState([1, 2])
  const [videoIniciado, setVideoIniciado] = useState(false)
  const urlEmbed = obterUrlEmbedYoutube(videoExemplo)

  if (!curso || !aulaAtual) {
    return (
      <SidebarProvider>
        <div className="layout-aluno">
          <AppSidebar />
          <main className="conteudo-aluno aula-pagina aula-pagina--erro">
            <p>Aula não encontrada.</p>
            <Link to="/aluno/matriculas">Voltar aos meus cursos</Link>
          </main>
        </div>
      </SidebarProvider>
    )
  }

  const cursoId = curso.id
  const moduloAtual = modulos.find((modulo) => modulo.aulas.some((aula) => aula.id === aulaAtual.id))
  const indiceAula = todasAulas.findIndex((aula) => aula.id === aulaAtual.id)
  const proximaAula = todasAulas[indiceAula + 1]
  const estaConcluida = concluidas.includes(aulaAtual.id)
  const aulasConcluidas = concluidas.filter((aulaConcluidaId) =>
    todasAulas.some((aula) => aula.id === aulaConcluidaId),
  )
  const progresso = Math.round((aulasConcluidas.length / todasAulas.length) * 100)

  function alternarModulo(moduloId: number) {
    setModulosAbertos((atuais) => atuais.includes(moduloId)
      ? atuais.filter((item) => item !== moduloId)
      : [...atuais, moduloId])
  }

  function marcarConcluida() {
    setConcluidas((atuais) => estaConcluida
      ? atuais.filter((item) => item !== aulaAtual.id)
      : [...atuais, aulaAtual.id])
  }

  function irParaAula(proxima: AulaItem) {
    navigate(`/aluno/cursos/${cursoId}/aulas/${proxima.id}`)
  }

  return (
    <SidebarProvider>
      <div className="layout-aluno">
        <AppSidebar />

        <main className="conteudo-aluno aula-pagina">
          <div className="aula-topbar">
            <span>~/aluno/cursos/{curso.id}/aulas/{aulaAtual.id}</span>
            <div className="aula-perfil">
              <Avatar className="aula-perfil__avatar">
                <AvatarFallback>AS</AvatarFallback>
              </Avatar>
              <div>
                <strong>Ana Souza</strong>
                <span>Aluna</span>
              </div>
            </div>
          </div>

          <div className="aula-layout">
            <section className="aula-principal" aria-label="Conteúdo da aula">
              <nav className="aula-breadcrumb" aria-label="Navegação estrutural">
                <Link to="/aluno/matriculas">~/meus-cursos</Link>
                <span>/</span>
                <Link to={`/aluno/cursos/${curso.id}/aulas/${todasAulas[0].id}`}>
                  {curso.nome.toLowerCase().replaceAll(' ', '-')}
                </Link>
                <span>/</span>
                <strong>aula-{String(aulaAtual.id).padStart(2, '0')}</strong>
              </nav>

              <div className="aula-player" aria-label={`Player da aula ${aulaAtual.titulo}`}>
                <span className="aula-player__legenda">
                  type: {aulaAtual.tipo.toUpperCase()} · content: https://.../query-builder.mp4
                </span>
                {aulaAtual.tipo === 'Vídeo' && urlEmbed ? (
                  videoIniciado ? (
                    <iframe
                      src={`${urlEmbed}&autoplay=1`}
                      title={`Vídeo: ${aulaAtual.titulo}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <div className="aula-player__capa">
                      <button
                        className="aula-player__play"
                        type="button"
                        aria-label={`Reproduzir ${aulaAtual.titulo}`}
                        onClick={() => setVideoIniciado(true)}
                      >
                        <Play aria-hidden="true" />
                      </button>
                      <div className="aula-player__linha"><span /></div>
                    </div>
                  )
                ) : (
                  <div className="aula-player__indisponivel">
                    <FileText aria-hidden="true" />
                    <span>{aulaAtual.tipo === 'Quiz' ? 'Quiz da aula' : 'Conteúdo em texto'}</span>
                  </div>
                )}
              </div>

              <div className="aula-info">
                <div>
                  <h1>{aulaAtual.id}. {aulaAtual.titulo}</h1>
                  <p>{moduloAtual?.titulo} · {aulaAtual.tipo}</p>
                </div>
                <div className="aula-acoes">
                  <button
                    className={`aula-botao aula-botao--concluir${estaConcluida ? ' is-complete' : ''}`}
                    type="button"
                    onClick={marcarConcluida}
                  >
                    <Check aria-hidden="true" />
                    {estaConcluida ? 'Concluída' : 'Marcar como concluída'}
                  </button>
                  <button
                    className="aula-botao aula-botao--proxima"
                    type="button"
                    disabled={!proximaAula}
                    onClick={() => proximaAula && irParaAula(proximaAula)}
                  >
                    <ArrowRight aria-hidden="true" />
                    Próxima aula
                  </button>
                </div>
              </div>

              <p className="aula-endpoint">PATCH /progress/:id &#123; completed: true &#125; · a matrícula precisa estar ativa</p>
            </section>

            <aside className="aula-painel" aria-label="Conteúdo do curso">
              <header className="aula-painel__resumo">
                <strong>{curso.nome}</strong>
                <div className="aula-painel__progresso-info">
                  <div className="aula-painel__progresso"><span style={{ width: `${progresso}%` }} /></div>
                  <span>{progresso}%</span>
                </div>
              </header>

              <div className="aula-painel__conteudo">
                {modulos.map((modulo) => {
                  const aberto = modulosAbertos.includes(modulo.id)

                  return (
                    <section className="aula-modulo" key={modulo.id}>
                      <button
                        className="aula-modulo__cabecalho"
                        type="button"
                        aria-expanded={aberto}
                        onClick={() => alternarModulo(modulo.id)}
                      >
                        <span className="aula-modulo__numero">{String(modulo.id).padStart(2, '0')}</span>
                        <span className="aula-modulo__nome">
                          <strong>{modulo.titulo}</strong>
                          <small>Ativo</small>
                        </span>
                        <ChevronDown className={aberto ? 'is-open' : ''} aria-hidden="true" />
                      </button>
                      {aberto && (
                        <div className="aula-modulo__aulas">
                          {modulo.aulas.map((aula) => {
                            const ativa = aula.id === aulaAtual.id
                            const concluida = concluidas.includes(aula.id)
                            const IconeTipo = aula.tipo === 'Vídeo' ? Video : aula.tipo === 'Quiz' ? Play : FileText

                            return (
                              <button
                                className={`aula-item${ativa ? ' is-active' : ''}`}
                                type="button"
                                key={aula.id}
                                aria-current={ativa ? 'page' : undefined}
                                onClick={() => irParaAula(aula)}
                              >
                                <span className={`aula-item__status${concluida ? ' is-complete' : ''}`}>
                                  {concluida ? <CheckCircle2 aria-hidden="true" /> : ativa ? <Play aria-hidden="true" /> : <Circle aria-hidden="true" />}
                                </span>
                                <span className="aula-item__texto">
                                  <strong>{aula.id}. {aula.titulo}</strong>
                                  <small><IconeTipo aria-hidden="true" />{aula.tipo}</small>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </section>
                  )
                })}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}

export default Aula
