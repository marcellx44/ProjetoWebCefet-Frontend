import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { cursos } from '../../../data/cursos'
import { Button } from '../../../components/ui/button'
import { Separator } from '../../../components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'

const categorias = ['Backend', 'Frontend', 'DevOps', 'Banco de Dados', 'Games']
const niveis = ['Iniciante', 'Intermediário', 'Avançado']

function Catalogo() {
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('all')
  const [nivelSelecionado, setNivelSelecionado] = useState('all')
  const [categoriaAplicada, setCategoriaAplicada] = useState('all')
  const [nivelAplicado, setNivelAplicado] = useState('all')
  const [pagina, setPagina] = useState(1)

  const cursosFiltrados = useMemo(
    () => cursos.filter((curso) =>
      (categoriaAplicada === 'all' || curso.categoria === categoriaAplicada) &&
      (nivelAplicado === 'all' || curso.nivel === nivelAplicado),
    ),
    [categoriaAplicada, nivelAplicado],
  )

  const limitePorPagina = 20
  const totalPaginas = Math.max(1, Math.ceil(cursosFiltrados.length / limitePorPagina))
  const cursosDaPagina = cursosFiltrados.slice(
    (pagina - 1) * limitePorPagina,
    pagina * limitePorPagina,
  )

  function aplicarFiltros() {
    setCategoriaAplicada(categoriaSelecionada)
    setNivelAplicado(nivelSelecionado)
    setPagina(1)
  }

  return (
    <LayoutAluno caminho="~/aluno/catalogo">
      <div className="px-[22px] pb-7 pt-5 max-[680px]:px-[14px] max-[680px]:pb-6 max-[680px]:pt-[18px]">
        <header>
          <p className="mb-[5px] font-mono text-[9px] tracking-[0.04em] text-[#64748b]">// ALUNO · CATÁLOGO</p>
          <h1 className="m-0 text-[22px] font-semibold leading-[1.3] text-[#111827]">Catálogo de cursos</h1>
          <span className="mt-[5px] block text-[11px] text-[#64748b]">Cursos publicados. Filtre por categoria e nível.</span>
        </header>

        <Separator className="mb-4 mt-[18px]" />

        <section className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-1.5 rounded-t-md border border-border bg-white p-[7px] max-[680px]:grid-cols-1" aria-label="Filtros do catálogo">
          <Select value={categoriaSelecionada} onValueChange={(value) => setCategoriaSelecionada(String(value ?? 'all'))}>
            <SelectTrigger aria-label="Categoria" className="h-8 rounded-[5px] px-[11px] text-[10px]">
              <SelectValue>{categoriaSelecionada === 'all' ? 'Categoria: Todas' : `Categoria: ${categoriaSelecionada}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Categoria: Todas</SelectItem>
              {categorias.map((categoria) => <SelectItem key={categoria} value={categoria}>Categoria: {categoria}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={nivelSelecionado} onValueChange={(value) => setNivelSelecionado(String(value ?? 'all'))}>
            <SelectTrigger aria-label="Nível" className="h-8 rounded-[5px] px-[11px] text-[10px]">
              <SelectValue>{nivelSelecionado === 'all' ? 'Nível: Todos' : `Nível: ${nivelSelecionado}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Nível: Todos</SelectItem>
              {niveis.map((nivel) => <SelectItem key={nivel} value={nivel}>Nível: {nivel}</SelectItem>)}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-[5px] text-[10px] max-[680px]:w-full"
            onClick={aplicarFiltros}
          >
            <Filter aria-hidden="true" />
            Filtrar
          </Button>

          <div className="-mx-[7px] -mb-[7px] col-span-full flex min-w-0 items-center gap-2 rounded-b-[5px] border-t border-border bg-muted px-2.5 py-1.5 max-[680px]:col-span-1" aria-live="polite">
            <span className="shrink-0 rounded-[3px] bg-[#0d2a42] px-1.5 py-0.5 font-mono text-[8px] text-white">● GET</span>
            <code className="truncate font-mono text-[9px] text-[#64748b]">
              /courses?category={categoriaAplicada}&amp;level={nivelAplicado}&amp;page={pagina}&amp;limit={limitePorPagina}
            </code>
          </div>
        </section>

        {cursosDaPagina.length > 0 ? (
          <section className="mt-4 grid grid-cols-1 gap-4 min-[1051px]:grid-cols-4 min-[681px]:max-[1050px]:grid-cols-2" aria-label="Cursos disponíveis">
            {cursosDaPagina.map(({ id, nome, categoria, nivel, descricao, caminho, arte, Icone }) => (
              <article className="min-w-0 overflow-hidden rounded-md border border-border bg-white" key={id}>
                <div className="relative flex min-h-[102px] flex-col justify-between overflow-hidden bg-[#0d2a42] bg-[linear-gradient(rgba(88,158,219,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(88,158,219,0.1)_1px,transparent_1px)] bg-size-[16px_16px] p-[11px] text-white">
                  <span className="relative z-[1] font-mono text-[9px] text-chart-3">{caminho}</span>
                  <Icone className="absolute bottom-2.5 right-3 size-7 text-chart-3 opacity-75" aria-hidden="true" />
                  <strong className="relative z-[1] font-mono text-[22px] leading-none">{arte}<i className="ml-0.5 text-highlight not-italic">_</i></strong>
                </div>
                <div className="px-3 pb-2 pt-[11px]">
                  <div className="flex flex-wrap gap-[5px]">
                    <span className="rounded-[3px] bg-secondary px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-primary">{categoria}</span>
                    <span className="rounded-[3px] border border-border px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-[#64748b]">{nivel}</span>
                  </div>
                  <h2 className="mb-[7px] mt-[11px] truncate text-xs font-medium text-foreground">{nome}</h2>
                  <p className="m-0 min-h-9 text-[10px] leading-[1.45] text-[#64748b]">{descricao}</p>
                  <Separator className="mb-[3px] mt-2" />
                  <Link className="flex h-[27px] justify-end px-1 text-[9px] text-primary no-underline hover:underline" to={`/aluno/cursos/${id}`}>
                    Ver curso
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <p className="my-7 text-center text-[13px] text-[#64748b]">Nenhum curso encontrado para esses filtros.</p>
        )}

        <footer className="mt-4 flex items-center justify-between gap-3 font-mono text-[9px] text-[#64748b] max-[480px]:items-start max-[480px]:flex-col">
          <span>page={pagina} · limit={limitePorPagina}</span>
          <div className="flex gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagina <= 1}
              className="h-7 rounded-[5px] font-sans text-[10px]"
              onClick={() => setPagina((atual) => Math.max(1, atual - 1))}
            >
              <ChevronLeft aria-hidden="true" />
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagina >= totalPaginas}
              className="h-7 rounded-[5px] font-sans text-[10px]"
              onClick={() => setPagina((atual) => Math.min(totalPaginas, atual + 1))}
            >
              Próxima
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </footer>
      </div>
    </LayoutAluno>
  )
}

export default Catalogo
