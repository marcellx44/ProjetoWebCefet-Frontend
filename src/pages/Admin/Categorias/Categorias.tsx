import { useId } from 'react'
import { Eye, Pencil, Plus, Trash2, type LucideIcon } from 'lucide-react'
import { CategoryPanel } from '@/components/CategoryPanel/CategoryPanel'
import { ConfirmarAcaoDialog } from '@/components/ConfirmarAcaoDialog/ConfirmarAcaoDialog'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Button } from '@/components/ui/button'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { useCategorias, type FiltrosCategorias } from '@/hooks/useCategorias'
import type { Category } from '@/types/category'

function criarColunasCategorias(
    onVisualizar: (categoria: Category) => void,
    onEditar: (categoria: Category) => void,
    onExcluir: (categoria: Category) => void,
): readonly ColunaDataTable<Category>[] {
    const acoes: readonly {
        rotulo: string
        icone: LucideIcon
        onAction: (categoria: Category) => void
    }[] = [
        { rotulo: 'Visualizar', icone: Eye, onAction: onVisualizar },
        { rotulo: 'Editar', icone: Pencil, onAction: onEditar },
        { rotulo: 'Excluir', icone: Trash2, onAction: onExcluir },
    ]

    return [
        {
            id: 'nome',
            cabecalho: 'Nome',
            renderizar: (categoria) => (
                <span className="text-label-md text-foreground">{categoria.name}</span>
            ),
        },
        {
            id: 'descricao',
            cabecalho: 'Descrição',
            renderizar: (categoria) => categoria.description,
        },
        {
            id: 'status',
            cabecalho: 'Status',
            renderizar: (categoria) => <StatusBadge status={categoria.status} />,
        },
        {
            id: 'acoes',
            cabecalho: 'Ações',
            classeCelula: 'text-right',
            renderizar: (categoria) => (
                <div className="flex items-center justify-end gap-1">
                    {acoes.map(({ rotulo, icone: Icone, onAction }) => (
                        <Tooltip key={rotulo}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`${rotulo} categoria ${categoria.name}`}
                                        onClick={() => onAction(categoria)}
                                    />
                                }
                            >
                                <Icone aria-hidden="true" className="size-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>{rotulo}</TooltipContent>
                        </Tooltip>
                    ))}
                </div>
            ),
        },
    ]
}

export const Categorias = () => {
    const filtroId = useId()
    const {
        filtros, setFiltros, accessToken, lista, painel, categoriaSelecionada, painelAberto,
        categoriaParaExcluir, setCategoriaParaExcluir, salvando, erroLista, erroPainel,
        erroExclusao, mensagem, abrirPainel, abrirExclusao, aplicarFiltros, mudarPagina,
        excluirCategoria, criarCategoria, editarCategoria,
    } = useCategorias()

    const colunasCategorias = criarColunasCategorias(
        (categoria) => abrirPainel({ id: categoria.id, modo: 'view' }),
        (categoria) => abrirPainel({ id: categoria.id, modo: 'edit' }),
        abrirExclusao,
    )

    return (
        <>
            <PageHeader
                titulo="Categorias"
                descricao="Categoria inativa impede criar ou publicar cursos nela."
                acao={
                    <Button type="button" disabled={!accessToken || salvando} onClick={() => abrirPainel({ modo: 'create' })}>
                        <Plus className="size-[18px]" />
                        Nova categoria
                    </Button>
                }
            />
            <p role="status" className="text-body-sm empty:hidden">{mensagem}</p>

            <FilterBar ariaLabel="Filtros de categorias" onFilter={aplicarFiltros}>
                <div>
                    <label className="sr-only" htmlFor={`${filtroId}-nome`}>Nome da categoria</label>
                    <Input
                        id={`${filtroId}-nome`}
                        placeholder="Buscar por nome"
                        value={filtros.name}
                        disabled={salvando}
                        onChange={(event) => setFiltros({ ...filtros, name: event.target.value })}
                        className="h-11 bg-card px-4 text-body-md"
                    />
                </div>
                <div>
                    <label className="sr-only" htmlFor={`${filtroId}-status`}>Status</label>
                    <Select<FiltrosCategorias['status']>
                        value={filtros.status}
                        disabled={salvando}
                        onValueChange={(status) => setFiltros({ ...filtros, status: status ?? 'all' })}
                    >
                        <SelectTrigger id={`${filtroId}-status`} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>{(status) => `Status: ${status === 'all' || !status ? 'todos' : status}`}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">todos</SelectItem>
                            <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                            <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </FilterBar>

            <div
                className={
                    painelAberto
                        ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'
                        : 'grid grid-cols-1 items-start gap-6'
                }
            >
                <TooltipProvider>
                    <DataTable
                        colunas={colunasCategorias}
                        dados={lista?.data ?? []}
                        obterChave={(categoria) => categoria.id}
                        mensagemVazia={!accessToken
                            ? 'Entre na sua conta para consultar as categorias.'
                            : erroLista || (lista ? 'Nenhuma categoria encontrada.' : 'Carregando categorias…')}
                        paginacao={lista && {
                            paginaAtual: lista.meta.page,
                            totalPaginas: lista.meta.totalPages,
                            onMudarPagina: mudarPagina,
                        }}
                    />
                </TooltipProvider>

                {painel?.modo === 'create' && (
                    <CategoryPanel
                        key="create"
                        mode="create"
                        saving={salvando}
                        saveError={erroPainel}
                        onCreate={criarCategoria}
                    />
                )}

                {painel && painel.modo !== 'create' && categoriaSelecionada && (
                    <CategoryPanel
                        key={`${categoriaSelecionada.id}-${painel.modo}`}
                        category={categoriaSelecionada}
                        mode={painel.modo}
                        saving={salvando}
                        saveError={erroPainel}
                        onSave={editarCategoria}
                    />
                )}
            </div>

            {categoriaParaExcluir && (
                <ConfirmarAcaoDialog
                    titulo={`Excluir a categoria ${categoriaParaExcluir.name}?`}
                    descricao="A categoria será removida da lista."
                    rotuloConfirmacao="Excluir categoria"
                    operando={salvando}
                    erro={erroExclusao}
                    onVoltar={() => setCategoriaParaExcluir(null)}
                    onConfirmar={excluirCategoria}
                />
            )}
        </>
    )
}
