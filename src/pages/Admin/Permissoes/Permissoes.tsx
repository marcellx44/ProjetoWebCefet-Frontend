import { useId } from 'react'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { ConfirmarAcaoDialog } from '@/components/ConfirmarAcaoDialog/ConfirmarAcaoDialog'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { PermissionForm } from '@/components/PermissionForm/PermissionForm'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { usePermissoes, type FiltroRecurso } from '@/hooks/usePermissoes'
import { PERMISSION_RESOURCES, type Permission } from '@/types/permission'

const opcoesDeRecurso = PERMISSION_RESOURCES.map((recurso) => ({
    value: recurso,
    label: recurso,
}))
const colunasCatalogo: readonly ColunaDataTable<Permission>[] = [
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
    const {
        accessToken, lista, recursoSelecionado, setRecursoSelecionado, consulta,
        confirmacao, setConfirmacao, erroLista, erroExclusao, setErroExclusao, operando,
        editando, permissaoParaExcluir, setPermissaoParaExcluir, versaoFormulario,
        handleFiltrar, consultar, preencherFormulario, salvarPermissao, excluirPermissao,
    } = usePermissoes()

    const colunasPermissoes: readonly ColunaDataTable<Permission>[] = [
        ...colunasCatalogo,
        {
            id: 'acoes',
            cabecalho: 'Ações',
            classeCelula: 'text-right',
            renderizar: (permissao) => (
                <div className="flex justify-end gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar permissão ${permissao.name}`}
                        title="Editar permissão"
                        disabled={operando}
                        onClick={() => {
                            setConfirmacao(undefined)
                            preencherFormulario(permissao)
                        }}
                    >
                        <Pencil aria-hidden="true" className="size-4" />
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir permissão ${permissao.name}`}
                        title="Excluir permissão"
                        disabled={operando}
                        onClick={() => {
                            setConfirmacao(undefined)
                            setErroExclusao('')
                            setPermissaoParaExcluir(permissao)
                        }}
                    >
                        <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                </div>
            ),
        },
    ]

    return (
        <>
            <PageHeader
                titulo="Permissões"
                descricao="Catálogo de permissões no formato recurso:ação."
            />

            {confirmacao && (
                <Alert role="status">
                    <Check aria-hidden="true" />
                    <AlertTitle>{confirmacao.titulo}</AlertTitle>
                    <AlertDescription>
                        {confirmacao.mensagem}
                        {confirmacao.recurso && consulta.recurso !== 'all' && consulta.recurso !== confirmacao.recurso
                            && ` O recurso ${confirmacao.recurso} está fora do filtro atual.`}
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="min-w-0 space-y-6">
                    <FilterBar ariaLabel="Filtros de permissões" onFilter={handleFiltrar}>
                        <div>
                            <label className="sr-only" htmlFor={recursoId}>
                                Recurso
                            </label>
                            <Select<FiltroRecurso>
                                value={recursoSelecionado}
                                onValueChange={(value) => setRecursoSelecionado(value ?? 'all')}
                            >
                                <SelectTrigger
                                    id={recursoId}
                                    className="h-11 bg-card px-4 text-body-md"
                                >
                                    <SelectValue>
                                        {(value) =>
                                            `Recurso: ${value === 'all' || !value ? 'todos' : value}`
                                        }
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">todos</SelectItem>
                                    {opcoesDeRecurso.map(({ value, label }) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </FilterBar>

                    <DataTable
                        colunas={colunasPermissoes}
                        dados={lista?.data ?? []}
                        obterChave={(permissao) => permissao.id}
                        mensagemVazia={!accessToken
                            ? 'Entre na sua conta para consultar as permissões.'
                            : erroLista || (lista ? 'Nenhuma permissão encontrada.' : 'Carregando permissões…')}
                        paginacao={lista && {
                            paginaAtual: lista.meta.page,
                            totalPaginas: lista.meta.totalPages,
                            onMudarPagina: (page) => consultar({ ...consulta, page }),
                        }}
                    />
                </div>

                <PermissionForm
                    key={versaoFormulario}
                    permissao={editando}
                    disabled={!accessToken || operando}
                    saving={operando && !permissaoParaExcluir}
                    onCancel={() => preencherFormulario(null)}
                    onSubmit={salvarPermissao}
                />
            </div>

            {permissaoParaExcluir && (
                <ConfirmarAcaoDialog
                    titulo={`Excluir a permissão ${permissaoParaExcluir.name}?`}
                    descricao="A permissão será removida do catálogo."
                    rotuloConfirmacao="Excluir permissão"
                    operando={operando}
                    erro={erroExclusao}
                    onVoltar={() => setPermissaoParaExcluir(null)}
                    onConfirmar={excluirPermissao}
                />
            )}
        </>
    )
}
