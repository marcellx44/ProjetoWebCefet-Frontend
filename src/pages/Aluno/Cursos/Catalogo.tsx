import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import LayoutAluno from '../../../components/AlunoComponents/LayoutAluno'
import { Button } from '../../../components/ui/button'
import { Separator } from '../../../components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'
import { getAuthSession } from '../../../lib/authSession'
import { getAuthErrorMessage } from '../../../lib/authError'
import { courseService } from '../../../services/courseService'
import type { Course, CourseCategory, CourseLevel } from '../../../types/course'

const niveis: { label: string; value: CourseLevel | 'all' }[] = [
  { label: 'Iniciante', value: 'BEGINNER' },
  { label: 'Intermediário', value: 'INTERMEDIATE' },
  { label: 'Avançado', value: 'ADVANCED' },
]
const limitePorPagina = 20
const nivelLabel = (level: CourseLevel) => niveis.find(({ value }) => value === level)?.label ?? level

function Catalogo() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [categorias, setCategorias] = useState<CourseCategory[]>([])
  const [cursos, setCursos] = useState<Course[]>([])
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('all')
  const [nivelSelecionado, setNivelSelecionado] = useState<CourseLevel | 'all'>('all')
  const [categoriaAplicada, setCategoriaAplicada] = useState('all')
  const [nivelAplicado, setNivelAplicado] = useState<CourseLevel | 'all'>('all')
  const [pagina, setPagina] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [loadedRequest, setLoadedRequest] = useState('')
  const [error, setError] = useState('')

  const requestKey = `${accessToken ?? ''}:${categoriaAplicada}:${nivelAplicado}:${pagina}`
  const loading = loadedRequest !== requestKey

  useEffect(() => {
    if (!accessToken) return
    let active = true
    const categoryId = categoriaAplicada === 'all' ? undefined : Number(categoriaAplicada)
    const level = nivelAplicado === 'all' ? undefined : nivelAplicado

    Promise.all([
      courseService.list(accessToken, { page: pagina, limit: limitePorPagina, categoryId, level }),
      courseService.listCategories(accessToken),
    ]).then(([courseData, categoryData]) => {
      if (!active) return
      setCursos(courseData)
      setCategorias(categoryData)
      setHasNext(courseData.length === limitePorPagina)
      setError('')
      setLoadedRequest(requestKey)
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar o catálogo de cursos.'))
        setLoadedRequest(requestKey)
      }
    })

    return () => { active = false }
  }, [accessToken, categoriaAplicada, nivelAplicado, pagina, requestKey])

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'STUDENT') return <Navigate to="/403" replace />

  function aplicarFiltros() {
    setCategoriaAplicada(categoriaSelecionada)
    setNivelAplicado(nivelSelecionado)
    setPagina(1)
  }

  const categoryNames = new Map(categorias.map(({ id, name }) => [id, name]))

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
              <SelectValue>{categoriaSelecionada === 'all' ? 'Categoria: Todas' : `Categoria: ${categoryNames.get(Number(categoriaSelecionada)) ?? categoriaSelecionada}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Categoria: Todas</SelectItem>
              {categorias.map(({ id, name }) => <SelectItem key={id} value={String(id)}>Categoria: {name}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={nivelSelecionado} onValueChange={(value) => setNivelSelecionado((value ?? 'all') as CourseLevel | 'all')}>
            <SelectTrigger aria-label="Nível" className="h-8 rounded-[5px] px-[11px] text-[10px]">
              <SelectValue>{nivelSelecionado === 'all' ? 'Nível: Todos' : `Nível: ${nivelLabel(nivelSelecionado)}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Nível: Todos</SelectItem>
              {niveis.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Button type="button" variant="outline" size="sm" className="h-8 rounded-[5px] text-[10px] max-[680px]:w-full" onClick={aplicarFiltros}>
            <Filter aria-hidden="true" />Filtrar
          </Button>

          <div className="-mx-[7px] -mb-[7px] col-span-full flex min-w-0 items-center gap-2 rounded-b-[5px] border-t border-border bg-muted px-2.5 py-1.5 max-[680px]:col-span-1" aria-live="polite">
            <span className="shrink-0 rounded-[3px] bg-[#0d2a42] px-1.5 py-0.5 font-mono text-[8px] text-white">● GET</span>
            <code className="truncate font-mono text-[9px] text-[#64748b]">/courses?categoryId={categoriaAplicada}&amp;level={nivelAplicado}&amp;page={pagina}&amp;limit={limitePorPagina}</code>
          </div>
        </section>

        {loading ? <p className="my-7 text-center text-[13px] text-[#64748b]" role="status">Carregando cursos…</p>
          : error ? <div className="my-7 text-center text-[13px] text-destructive" role="alert">{error}</div>
            : cursos.length > 0 ? (
              <section className="mt-4 grid grid-cols-1 gap-4 min-[1051px]:grid-cols-4 min-[681px]:max-[1050px]:grid-cols-2" aria-label="Cursos disponíveis">
                {cursos.map((course) => {
                  const category = categoryNames.get(course.categoryId) ?? `Categoria ${course.categoryId}`
                  return (
                    <article className="min-w-0 overflow-hidden rounded-md border border-border bg-white" key={course.id}>
                      <div className="relative flex min-h-[102px] flex-col justify-between overflow-hidden bg-[#0d2a42] bg-[linear-gradient(rgba(88,158,219,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(88,158,219,0.1)_1px,transparent_1px)] bg-size-[16px_16px] p-[11px] text-white">
                        <span className="relative z-[1] font-mono text-[9px] text-chart-3">curso/{course.id}</span>
                        <strong className="relative z-[1] font-mono text-[22px] leading-none">{course.title.slice(0, 12)}<i className="ml-0.5 text-highlight not-italic">_</i></strong>
                      </div>
                      <div className="px-3 pb-2 pt-[11px]">
                        <div className="flex flex-wrap gap-[5px]">
                          <span className="rounded-[3px] bg-secondary px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-primary">{category}</span>
                          <span className="rounded-[3px] border border-border px-1.5 py-[3px] font-mono text-[8px] uppercase leading-[1.2] text-[#64748b]">{nivelLabel(course.level)}</span>
                        </div>
                        <h2 className="mb-[7px] mt-[11px] truncate text-xs font-medium text-foreground">{course.title}</h2>
                        <p className="m-0 min-h-9 text-[10px] leading-[1.45] text-[#64748b]">{course.description}</p>
                        <Separator className="mb-[3px] mt-2" />
                        <Link className="flex h-[27px] justify-end px-1 text-[9px] text-primary no-underline hover:underline" to={`/aluno/cursos/${course.id}`}>Ver curso</Link>
                      </div>
                    </article>
                  )
                })}
              </section>
            ) : <p className="my-7 text-center text-[13px] text-[#64748b]">Nenhum curso encontrado para esses filtros.</p>}

        <footer className="mt-4 flex items-center justify-between gap-3 font-mono text-[9px] text-[#64748b] max-[480px]:items-start max-[480px]:flex-col">
          <span>page={pagina} · limit={limitePorPagina}</span>
          <div className="flex gap-1.5">
            <Button type="button" variant="outline" size="sm" disabled={pagina <= 1 || loading} className="h-7 rounded-[5px] font-sans text-[10px]" onClick={() => setPagina((current) => Math.max(1, current - 1))}><ChevronLeft aria-hidden="true" />Anterior</Button>
            <Button type="button" variant="outline" size="sm" disabled={!hasNext || loading} className="h-7 rounded-[5px] font-sans text-[10px]" onClick={() => setPagina((current) => current + 1)}>Próxima<ChevronRight aria-hidden="true" /></Button>
          </div>
        </footer>
      </div>
    </LayoutAluno>
  )
}

export default Catalogo
