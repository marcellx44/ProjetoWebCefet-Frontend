import { useId, useState } from 'react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { permissoesMock } from '@/data/permissionsMock'
import { PERMISSION_RESOURCES, type Permission, type PermissionResource } from '@/types/permission'

type FiltroRecurso = PermissionResource | 'all'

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
    const recursoId = useId()
    const [recursoSelecionado, setRecursoSelecionado] = useState<FiltroRecurso>('all')
    const [recursoAplicado, setRecursoAplicado] = useState<FiltroRecurso>('all')
    const [paginaAtual, setPaginaAtual] = useState(1)

    const permissoesFiltradas =
        recursoAplicado === 'all'
            ? permissoesMock
            : permissoesMock.filter((permissao) => permissao.resource === recursoAplicado)

    const totalPaginas = Math.max(1, Math.ceil(permissoesFiltradas.length / ITENS_POR_PAGINA))
    const paginaSegura = Math.min(paginaAtual, totalPaginas)
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA
    const permissoesPaginadas = permissoesFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA)

    function handleFiltrar() {
        setRecursoAplicado(recursoSelecionado)
        setPaginaAtual(1)
    }

    return (
        <>
            <PageHeader
                titulo="Permissões"
                descricao="Catálogo de permissões no formato recurso:ação."
            />

            <FilterBar ariaLabel="Filtros de permissões" onFilter={handleFiltrar}>
                <div>
                    <label className="sr-only" htmlFor={recursoId}>
                        Recurso
                    </label>
                    <Select<FiltroRecurso>
                        value={recursoSelecionado}
                        onValueChange={(value) => setRecursoSelecionado(value ?? 'all')}
                    >
                        <SelectTrigger id={recursoId} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>
                                {(value) =>
                                    `Recurso: ${value === 'all' || !value ? 'todos' : value}`
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">todos</SelectItem>
                            {PERMISSION_RESOURCES.map((recurso) => (
                                <SelectItem key={recurso} value={recurso}>
                                    {recurso}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </FilterBar>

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
