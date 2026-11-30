import { useState } from 'react'
import { Eye, Pencil, Plus, type LucideIcon } from 'lucide-react'
import { useLocation } from 'react-router'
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
import type { Category, UpdateCategoryPayload } from '@/types/category'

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
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [categorias, setCategorias] = useState<Category[]>(categoriasMock.data)
    const [painel, setPainel] = useState<{ id: number; modo: 'view' | 'edit' } | null>(null)

    const categoriaSelecionada = painel
        ? categorias.find((item) => item.id === painel.id) ?? null
        : null

    const colunasCategorias = criarColunasCategorias(
        (categoria) => setPainel({ id: categoria.id, modo: 'view' }),
        (categoria) => setPainel({ id: categoria.id, modo: 'edit' }),
    )

    function handleSalvarCategoria(id: number, dados: UpdateCategoryPayload) {
        setCategorias((atual) =>
            atual
                .map((categoria) =>
                    categoria.id === id
                        ? {
                              ...categoria,
                              ...dados,
                              updatedAt: new Date().toISOString(),
                          }
                        : categoria,
                )
                .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        )
        setPainel(null)
    }

    return (
        <>
            <PageHeader
                rota={rota}
                titulo="Categorias"
                descricao="Categoria inativa impede criar ou publicar cursos nela."
                acao={
                    <Button type="button">
                        <Plus className="size-[18px]" />
                        Nova categoria
                    </Button>
                }
            />

            <div
                className={
                    categoriaSelecionada
                        ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]'
                        : 'grid grid-cols-1 items-start gap-6'
                }
            >
                <TooltipProvider>
                    <DataTable
                        endpoint="GET /categories?sortBy=name&order=asc&page=1&limit=10"
                        colunas={colunasCategorias}
                        dados={categorias}
                        obterChave={(categoria) => categoria.id}
                        mensagemVazia="Nenhuma categoria encontrada."
                    />
                </TooltipProvider>

                {categoriaSelecionada && painel && (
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
