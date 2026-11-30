import { Plus } from 'lucide-react'
import { useLocation } from 'react-router'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Button } from '@/components/ui/button'
import { categoriasMock } from '@/data/categoriesMock'
import type { Category } from '@/types/category'

const colunasCategorias: readonly ColunaDataTable<Category>[] = [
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
]

export const Categorias = () => {
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const categorias = categoriasMock.data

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

            <DataTable
                endpoint="GET /categories?sortBy=name&order=asc&page=1&limit=10"
                colunas={colunasCategorias}
                dados={categorias}
                obterChave={(categoria) => categoria.id}
                mensagemVazia="Nenhuma categoria encontrada."
            />
        </>
    )
}
