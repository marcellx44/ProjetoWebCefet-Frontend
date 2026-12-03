import { useEffect, useMemo, useState } from 'react'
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
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { cursos } from '../../../data/cursos'
import { obterAulasConcluidas, salvarAulasConcluidas } from '../../../data/dadosAluno'
import { obterUsuarioAtual } from '../../../data/usuarioAtual'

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
  const usuario = obterUsuarioAtual()
  const curso = cursos.find((item) => item.id === Number(id))
  const modulos = useMemo(
    () => curso ? criarModulos(curso.id, curso.modulos) : [],
    [curso],
  )
  const todasAulas = modulos.flatMap((modulo) => modulo.aulas)
  const aulaAtual = todasAulas.find((aula) => aula.id === Number(aulaId)) ?? todasAulas[0]
  const [concluidas, setConcluidas] = useState(() => curso
    ? obterAulasConcluidas(usuario.id, curso.id)
    : [])
  const [modulosAbertos, setModulosAbertos] = useState([1, 2])
  const [videoIniciado, setVideoIniciado] = useState(false)
  const urlEmbed = obterUrlEmbedYoutube(videoExemplo)

  useEffect(() => {
    if (curso) setConcluidas(obterAulasConcluidas(usuario.id, curso.id))
  }, [curso?.id, usuario.id])

  if (!curso || !aulaAtual) {
    return (
      <LayoutAluno caminho={`~/aluno/cursos/${id}/aulas/${aulaId}`}>
        <div className="p-6">
          <p className="text-foreground">Aula não encontrada.</p>
          <Link className="text-primary" to="/aluno/matriculas">Voltar aos meus cursos</Link>
        </div>
      </LayoutAluno>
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
    const novasConcluidas = estaConcluida
      ? concluidas.filter((item) => item !== aulaAtual.id)
      : [...concluidas, aulaAtual.id]
    setConcluidas(novasConcluidas)
    salvarAulasConcluidas(usuario.id, cursoId, novasConcluidas)
  }

  function irParaAula(proxima: AulaItem) {
    navigate(`/aluno/cursos/${cursoId}/aulas/${proxima.id}`)
  }

  return (
    <LayoutAluno caminho={`~/aluno/cursos/${curso.id}/aulas/${aulaAtual.id}`}>
      <div className="grid min-h-[calc(100vh-46px)] grid-cols-[minmax(0,1fr)_240px] items-stretch gap-[17px] px-[22px] py-5 pr-[25px] max-[900px]:grid-cols-[minmax(0,1fr)_230px] max-[900px]:gap-3 max-[900px]:px-4 max-[680px]:grid-cols-1 max-[680px]:px-[14px] max-[680px]:pb-6 max-[680px]:pt-[18px]">
        <section className="min-w-0" aria-label="Conteúdo da aula">
          <nav className="mb-[13px] flex min-w-0 items-center gap-2 font-mono text-[9px] text-[#64748b] max-[420px]:gap-[5px] max-[420px]:text-[8px]" aria-label="Navegação estrutural">
            <Link className="truncate text-inherit no-underline hover:text-primary" to="/aluno/matriculas">~/meus-cursos</Link>
            <span>/</span>
            <Link className="truncate text-inherit no-underline hover:text-primary" to={`/aluno/cursos/${curso.id}/aulas/${todasAulas[0].id}`}>
              {curso.nome.toLowerCase().replaceAll(' ', '-')}
            </Link>
            <span>/</span>
            <strong className="whitespace-nowrap font-medium text-primary">aula-{String(aulaAtual.id).padStart(2, '0')}</strong>
          </nav>

          <div className="relative aspect-video w-full overflow-hidden rounded-md bg-[#0d2a42]" aria-label={`Player da aula ${aulaAtual.titulo}`}>
            <span className="pointer-events-none absolute left-[15px] top-4 z-[1] max-w-[calc(100%-30px)] truncate font-mono text-[8px] text-chart-3">
              type: {aulaAtual.tipo.toUpperCase()} · content: https://.../query-builder.mp4
            </span>
            {aulaAtual.tipo === 'Vídeo' && urlEmbed ? (
              videoIniciado ? (
                <iframe className="block size-full border-0"
                  src={`${urlEmbed}&autoplay=1`}
                  title={`Vídeo: ${aulaAtual.titulo}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[#0d2a42]">
                  <button
                    className="grid size-[50px] cursor-pointer place-items-center rounded-full bg-[#ffb000] text-[#0d2a42] transition hover:scale-[1.06] hover:bg-[#ffc12e] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white [&_svg]:size-[21px] [&_svg]:fill-current [&_svg]:stroke-[1.5]"
                    type="button"
                    aria-label={`Reproduzir ${aulaAtual.titulo}`}
                    onClick={() => setVideoIniciado(true)}
                  >
                    <Play aria-hidden="true" />
                  </button>
                  <div className="absolute bottom-[15px] left-[15px] right-[15px] h-[3px] rounded-full bg-white/20"><span className="block h-full w-[31%] rounded-[inherit] bg-[#ffb000]" /></div>
                </div>
              )
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2.5 text-xs text-chart-3 [&_svg]:size-[34px]">
                <FileText aria-hidden="true" />
                <span>{aulaAtual.tipo === 'Quiz' ? 'Quiz da aula' : 'Conteúdo em texto'}</span>
              </div>
            )}
          </div>

          <div className="mt-[15px] flex items-center justify-between gap-[14px] max-[900px]:items-start max-[900px]:flex-col max-[680px]:gap-3">
            <div>
              <h1 className="m-0 text-base font-semibold leading-[1.35] text-foreground">{aulaAtual.id}. {aulaAtual.titulo}</h1>
              <p className="mb-0 mt-[3px] text-[9px] text-[#64748b]">{moduloAtual?.titulo} · {aulaAtual.tipo}</p>
            </div>
            <div className="flex shrink-0 gap-1.5 max-[680px]:w-full max-[420px]:flex-col max-[420px]:items-stretch">
              <button
                className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border px-3 text-[9px] text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto ${estaConcluida ? 'border-[#b9e6c8] bg-[#f0fbf4] text-success' : 'border-[#cbd5e1] bg-white'}`}
                type="button"
                onClick={marcarConcluida}
              >
                <Check aria-hidden="true" />
                {estaConcluida ? 'Concluída' : 'Marcar como concluída'}
              </button>
              <button
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[5px] border border-[#19377f] bg-[#19377f] px-3 text-[9px] text-white hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#589edb] disabled:cursor-not-allowed disabled:opacity-50 max-[680px]:flex-1 max-[680px]:px-2 max-[420px]:flex-auto"
                type="button"
                disabled={!proximaAula}
                onClick={() => proximaAula && irParaAula(proximaAula)}
              >
                <ArrowRight aria-hidden="true" />
                Próxima aula
              </button>
            </div>
          </div>

          <p className="mb-0 mt-4 font-mono text-[8px] text-[#64748b]">PATCH /progress/:id &#123; completed: true &#125; · a matrícula precisa estar ativa</p>
        </section>

        <aside className="flex min-h-[calc(100vh-86px)] min-w-0 flex-col overflow-hidden rounded-md border border-border bg-white max-[680px]:min-h-0" aria-label="Conteúdo do curso">
          <header className="border-b border-border px-[11px] pb-3 pt-[13px]">
            <strong className="block truncate text-[10px] font-medium text-foreground">{curso.nome}</strong>
            <div className="mt-[11px] flex items-center gap-2 font-mono text-[8px] text-[#64748b]">
              <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-[inherit] bg-chart-2" style={{ width: `${progresso}%` }} /></div>
              <span>{progresso}%</span>
            </div>
          </header>

          <div className="pb-2.5">
            {modulos.map((modulo) => {
              const aberto = modulosAbertos.includes(modulo.id)

              return (
                <section key={modulo.id}>
                  <button
                    className="flex min-h-[47px] w-full cursor-pointer items-center gap-[9px] border-0 border-b border-border bg-white px-[11px] py-[7px] text-left text-inherit focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#589edb]"
                    type="button"
                    aria-expanded={aberto}
                    onClick={() => alternarModulo(modulo.id)}
                  >
                    <span className="grid size-[23px] shrink-0 place-items-center rounded bg-secondary font-mono text-[9px] text-primary">{String(modulo.id).padStart(2, '0')}</span>
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <strong className="truncate text-[10px] font-medium text-foreground">{modulo.titulo}</strong>
                      <small className="font-mono text-[8px] text-[#64748b]">Ativo</small>
                    </span>
                    <ChevronDown className={`size-[13px] text-[#64748b] transition-transform ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  {aberto && (
                    <div className="grid">
                      {modulo.aulas.map((aula) => {
                        const ativa = aula.id === aulaAtual.id
                        const concluida = concluidas.includes(aula.id)
                        const IconeTipo = aula.tipo === 'Vídeo' ? Video : aula.tipo === 'Quiz' ? Play : FileText

                        return (
                          <button
                            className={`flex min-h-10 w-full cursor-pointer items-center gap-2 border-0 px-[9px] py-1.5 text-left text-inherit hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#589edb] ${ativa ? 'bg-[#edf4ff]' : 'bg-white'}`}
                            type="button"
                            key={aula.id}
                            aria-current={ativa ? 'page' : undefined}
                            onClick={() => irParaAula(aula)}
                          >
                            <span className={`grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3 ${concluida ? 'bg-[#00a65a] text-white' : ativa ? 'bg-[#19377f] text-white' : 'bg-muted text-[#64748b]'}`}>
                              {concluida ? <CheckCircle2 aria-hidden="true" /> : ativa ? <Play aria-hidden="true" /> : <Circle aria-hidden="true" />}
                            </span>
                            <span className="grid min-w-0 gap-0.5">
                              <strong className={`truncate text-[9px] ${ativa ? 'font-medium text-foreground' : 'font-normal text-[#526783]'}`}>{aula.id}. {aula.titulo}</strong>
                              <small className="flex items-center gap-1 text-[8px] text-[#64748b] [&_svg]:size-[10px]"><IconeTipo aria-hidden="true" />{aula.tipo}</small>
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
    </LayoutAluno>
  )
}

export default Aula
