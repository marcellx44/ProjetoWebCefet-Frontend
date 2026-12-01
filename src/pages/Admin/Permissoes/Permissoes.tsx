import { useState } from 'react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Badge } from '@/components/ui/badge'
import { permissoesMock } from '@/data/permissionsMock'
import type { Permission } from '@/types/permission'

const ITENS_POR_PAGINA = 6

const colunasPermissoes: readonly ColunaDataTable<Permission>[] = [
    {
        id: 'nome',
        cabecalho: 'Nome',
        renderizar: (permissao) => (
            <span className="font-mono text-mono-md text-foreground">{permissao.name}</span>
        ),
    },
    {
        id: 'recurso',
        cabecalho: 'Recurso',
        renderizar: (permissao) => <Badge variant="outline">{permissao.resource}</Badge>,
    },
    {
        id: 'descricao',
        cabecalho: 'Descrição',
        renderizar: (permissao) => permissao.description,
    },
]

export const Permissoes = () => {
    const [paginaAtual, setPaginaAtual] = useState(1)

    const totalPaginas = Math.max(1, Math.ceil(permissoesMock.length / ITENS_POR_PAGINA))
    const paginaSegura = Math.min(paginaAtual, totalPaginas)
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA
    const permissoesPaginadas = permissoesMock.slice(inicio, inicio + ITENS_POR_PAGINA)

    return (
        <>
            <PageHeader
                titulo="Permissões"
                descricao="Catálogo de permissões no formato recurso:ação."
            />

            <DataTable
                colunas={colunasPermissoes}
                dados={permissoesPaginadas}
                obterChave={(permissao) => permissao.id}
                mensagemVazia="Nenhuma permissão encontrada."
                paginacao={{
                    paginaAtual: paginaSegura,
                    totalPaginas,
                    onMudarPagina: setPaginaAtual,
                }}
            />
        </>
    )
}
