import { useState } from 'react'
import { Eye, Plus } from 'lucide-react'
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
import type { Category } from '@/types/category'

function criarColunasCategorias(
    onVisualizar: (categoria: Category) => void,
): readonly ColunaDataTable<Category>[] {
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
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Visualizar categoria ${categoria.name}`}
                                    onClick={() => onVisualizar(categoria)}
                                />
                            }
                        >
                            <Eye aria-hidden="true" className="size-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>Visualizar</TooltipContent>
                    </Tooltip>
                </div>
            ),
        },
    ]
}

export const Categorias = () => {
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [categoriaSelecionada, setCategoriaSelecionada] = useState<Category | null>(null)
    const categorias = categoriasMock.data
    const colunasCategorias = criarColunasCategorias(setCategoriaSelecionada)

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

                {categoriaSelecionada && <CategoryPanel category={categoriaSelecionada} />}
            </div>
        </>
    )
}
