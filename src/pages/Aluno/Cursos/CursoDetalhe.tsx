import { Link, useParams } from 'react-router'
import { AlertCircle, ChevronDown, ChevronRight } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Separator } from '../../../components/ui/separator'
import { cursos } from '../../../data/cursos'

function CursoDetalhe() {
  const { id } = useParams()
  const curso = cursos.find((item) => item.id === Number(id))

  if (!curso) {
    return (
      <LayoutAluno caminho="~/aluno/cursos">
        <div className="px-[22px] py-5">
          <p className="text-foreground">Curso não encontrado.</p>
          <Link className="text-primary" to="/aluno/catalogo">Voltar ao catálogo</Link>
        </div>
      </LayoutAluno>
    )
  }

  return (
    <LayoutAluno caminho={`~/aluno/cursos/${curso.id}`}>
      <div className="px-[22px] pb-[30px] pt-5 max-[760px]:px-[14px] max-[760px]:pb-6 max-[760px]:pt-[18px]">
        <nav className="mb-2.5 flex min-w-0 items-center gap-[7px] text-[10px] text-[#64748b] [&_a]:text-inherit [&_a]:no-underline [&_a:hover]:text-primary [&_a:hover]:underline [&_svg]:size-3 [&_strong]:font-medium [&_strong]:text-foreground" aria-label="Navegação estrutural">
          <Link to="/aluno/catalogo">Catálogo</Link><ChevronRight aria-hidden="true" />
          <span>{curso.categoria}</span><ChevronRight aria-hidden="true" />
          <strong className="truncate">{curso.nome}</strong>
        </nav>

        <header>
          <p className="mb-1 font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// CURSO · {curso.id}</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">{curso.nome}</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">{curso.descricao}</span>
        </header>

        <Separator className="mb-[14px] mt-[17px]" />

        <div className="mb-[17px] flex flex-wrap gap-1.5 [&>span]:rounded-[3px] [&>span]:border [&>span]:border-border [&>span]:px-[7px] [&>span]:py-[3px] [&>span]:font-mono [&>span]:text-[8px] [&>span]:uppercase [&>span]:leading-[1.2] [&>span]:text-[#64748b] [&>span:first-child]:border-transparent [&>span:first-child]:bg-secondary [&>span:first-child]:text-primary [&>span:last-child]:border-transparent [&>span:last-child]:bg-success-subtle [&>span:last-child]:text-success">
          <span>{curso.categoria}</span><span>{curso.nivel}</span><span>● PUBLICADO</span>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 min-[761px]:grid-cols-[minmax(0,1fr)_250px]">
          <section aria-labelledby="modulos-titulo">
            <div className="mb-[9px] flex items-center justify-between gap-3 max-[760px]:items-start max-[760px]:flex-col">
              <h2 className="m-0 text-xs font-medium text-foreground" id="modulos-titulo">Conteúdo do curso</h2>
              <code className="font-mono text-[8px] text-[#64748b]">GET /courses/{curso.id}/modules</code>
            </div>

            <div className="grid gap-2">
              {curso.modulos.map((modulo, index) => (
                <details className="group overflow-hidden rounded-md border border-[#d3deea] bg-white" key={modulo}>
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-[9px] px-2.5 py-[7px] marker:hidden">
                    <span className="grid size-[23px] shrink-0 place-items-center rounded bg-secondary font-mono text-[9px] text-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <strong className="text-[10px] font-medium text-foreground">{modulo}</strong>
                      <small className="font-mono text-[8px] text-[#64748b]">módulo ativo</small>
                    </span>
                    <ChevronDown className="size-[13px] text-[#64748b] transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="border-t border-border px-[42px] py-3 text-[10px] text-[#64748b]">
                    As aulas deste módulo aparecem após a matrícula no curso.
                  </div>
                </details>
              ))}
            </div>

            <p className="mb-0 mt-2.5 font-mono text-[8px] leading-[1.5] text-[#64748b]">
              As aulas aparecem após a matrícula · GET /lessons?moduleId=... exige matrícula ACTIVE ou COMPLETED
            </p>
          </section>

          <aside className="rounded-md border border-border bg-white p-[14px]" aria-label="Informações da matrícula">
            <h2 className="mb-2.5 mt-0 font-mono text-[9px] font-medium tracking-[0.04em] text-[#526783]">// SUA MATRÍCULA</h2>
            <div className="flex items-start gap-2 rounded-[5px] border border-border p-[9px]">
              <AlertCircle className="size-[14px] shrink-0 text-foreground" aria-hidden="true" />
              <div>
                <strong className="text-[9px] font-medium text-foreground">Você ainda não está matriculado</strong>
                <p className="mb-0 mt-1 text-[9px] leading-[1.45] text-[#64748b]">A matrícula é feita por um instrutor ou administrador do curso.</p>
              </div>
            </div>
            <dl className="my-2 mb-2.5">
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">categoria</dt><dd className="m-0 text-foreground">{curso.categoria}</dd></div>
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">nível</dt><dd className="m-0 text-foreground">{curso.nivel.toUpperCase()}</dd></div>
              <div className="flex justify-between gap-2 border-b border-border py-2 text-[9px]"><dt className="font-mono text-[#64748b]">status</dt><dd className="m-0 text-foreground">publicado</dd></div>
            </dl>
            <code className="font-mono text-[8px] text-[#64748b]">GET /courses/{curso.id}</code>
          </aside>
        </div>
      </div>
    </LayoutAluno>
  )
}

export default CursoDetalhe
