import { useState } from 'react'
import { Eye, Pencil, Plus, type LucideIcon } from 'lucide-react'
import { CategoryPanel } from '@/components/CategoryPanel/CategoryPanel'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Button } from '@/components/ui/button'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { categoriasMock } from '@/data/categoriesMock'
import type { Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/types/category'

type EstadoPainel = { modo: 'create' } | { modo: 'view' | 'edit'; id: number } | null

const ITENS_POR_PAGINA = 5

function ordenarCategorias(lista: readonly Category[]) {
    return [...lista].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

function criarColunasCategorias(
    onVisualizar: (categoria: Category) => void,
    onEditar: (categoria: Category) => void,
): readonly ColunaDataTable<Category>[] {
    const acoes: readonly {
        rotulo: string
        icone: LucideIcon
        onAction: (categoria: Category) => void
    }[] = [
        { rotulo: 'Visualizar', icone: Eye, onAction: onVisualizar },
        { rotulo: 'Editar', icone: Pencil, onAction: onEditar },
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
    const [categorias, setCategorias] = useState<Category[]>(() =>
        ordenarCategorias(categoriasMock),
    )
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [painel, setPainel] = useState<EstadoPainel>(null)

    const totalPaginas = Math.max(1, Math.ceil(categorias.length / ITENS_POR_PAGINA))
    const paginaSegura = Math.min(paginaAtual, totalPaginas)
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA
    const categoriasPaginadas = categorias.slice(inicio, inicio + ITENS_POR_PAGINA)

    const categoriaSelecionada =
        painel && painel.modo !== 'create'
            ? categorias.find((item) => item.id === painel.id) ?? null
            : null

    const painelAberto = painel?.modo === 'create' || categoriaSelecionada !== null

    const colunasCategorias = criarColunasCategorias(
        (categoria) => setPainel({ id: categoria.id, modo: 'view' }),
        (categoria) => setPainel({ id: categoria.id, modo: 'edit' }),
    )

    function handleCriarCategoria(dados: CreateCategoryPayload) {
        setCategorias((atual) => {
            const proximoId = atual.reduce((maior, item) => Math.max(maior, item.id), 0) + 1
            const agora = new Date().toISOString()

            return ordenarCategorias([
                ...atual,
                {
                    id: proximoId,
                    name: dados.name,
                    description: dados.description,
                    status: 'ACTIVE',
                    createdAt: agora,
                    updatedAt: agora,
                    deletedAt: null,
                },
            ])
        })
        setPainel(null)
    }

    function handleSalvarCategoria(id: number, dados: UpdateCategoryPayload) {
        setCategorias((atual) =>
            ordenarCategorias(
                atual.map((categoria) =>
                    categoria.id === id
                        ? {
                              ...categoria,
                              ...dados,
                              updatedAt: new Date().toISOString(),
                          }
                        : categoria,
                ),
            ),
        )
        setPainel(null)
    }

    return (
        <>
            <PageHeader
                titulo="Categorias"
                descricao="Categoria inativa impede criar ou publicar cursos nela."
                acao={
                    <Button type="button" onClick={() => setPainel({ modo: 'create' })}>
                        <Plus className="size-[18px]" />
                        Nova categoria
                    </Button>
                }
            />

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
                        dados={categoriasPaginadas}
                        obterChave={(categoria) => categoria.id}
                        mensagemVazia="Nenhuma categoria encontrada."
                        paginacao={{
                            paginaAtual: paginaSegura,
                            totalPaginas,
                            onMudarPagina: setPaginaAtual,
                        }}
                    />
                </TooltipProvider>

                {painel?.modo === 'create' && (
                    <CategoryPanel key="create" mode="create" onCreate={handleCriarCategoria} />
                )}

                {painel && painel.modo !== 'create' && categoriaSelecionada && (
                    <CategoryPanel
                        key={`${categoriaSelecionada.id}-${painel.modo}`}
                        category={categoriaSelecionada}
                        mode={painel.modo}
                        onSave={handleSalvarCategoria}
                    />
                )}
            </div>
        </>
    )
}
