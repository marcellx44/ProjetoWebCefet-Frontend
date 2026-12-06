import { useEffect, useId, useState } from 'react'
import { isAxiosError } from 'axios'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { ConfirmarAcaoDialog } from '@/components/ConfirmarAcaoDialog/ConfirmarAcaoDialog'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { PermissionForm, type PermissionFormErrors } from '@/components/PermissionForm/PermissionForm'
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
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { permissionService } from '@/services/permissionService'
import {
    PERMISSION_RESOURCES,
    type CreatePermissionPayload,
    type PaginatedPermissions,
    type Permission,
    type PermissionResource,
} from '@/types/permission'

type FiltroRecurso = PermissionResource | 'all'
type ConsultaPermissoes = { page: number; recurso: FiltroRecurso }

const ITENS_POR_PAGINA = 6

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
    const accessToken = getAuthSession()?.tokens.accessToken
    const [lista, setLista] = useState<PaginatedPermissions>()
    const [recursoSelecionado, setRecursoSelecionado] = useState<FiltroRecurso>('all')
    const [consulta, setConsulta] = useState<ConsultaPermissoes>({ page: 1, recurso: 'all' })
    const [confirmacao, setConfirmacao] = useState<{ titulo: string; mensagem: string; recurso?: PermissionResource }>()
    const [erroLista, setErroLista] = useState('')
    const [erroExclusao, setErroExclusao] = useState('')
    const [operando, setOperando] = useState(false)
    const [editando, setEditando] = useState<Permission | null>(null)
    const [permissaoParaExcluir, setPermissaoParaExcluir] = useState<Permission | null>(null)
    const [versaoFormulario, setVersaoFormulario] = useState(0)

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        permissionService.list({
            page: consulta.page,
            limit: ITENS_POR_PAGINA,
            resource: consulta.recurso === 'all' ? undefined : consulta.recurso,
        }, controller.signal)
            .then((resposta) => {
                if (controller.signal.aborted) return
                if (resposta.meta.totalPages < consulta.page) {
                    setConsulta({ ...consulta, page: resposta.meta.totalPages })
                    return
                }
                setLista(resposta)
            })
            .catch((erro: unknown) => {
                if (!controller.signal.aborted) {
                    setErroLista(getAuthErrorMessage(erro, 'Não foi possível carregar as permissões.'))
                }
            })

        return () => controller.abort()
    }, [accessToken, consulta])

    function consultar(novaConsulta?: ConsultaPermissoes) {
        setLista(undefined)
        setErroLista('')
        setConsulta((atual) => novaConsulta ?? { ...atual })
    }

    function handleFiltrar() {
        consultar({ page: 1, recurso: recursoSelecionado })
        setConfirmacao(undefined)
    }

    function preencherFormulario(permissao: Permission | null) {
        setEditando(permissao)
        setVersaoFormulario((versao) => versao + 1)
    }

    async function salvarPermissao(dados: CreatePermissionPayload): Promise<PermissionFormErrors | void> {
        if (!accessToken || operando) return
        setConfirmacao(undefined)
        setOperando(true)
        try {
            const permissao = editando
                ? await permissionService.update(editando.id, {
                    name: dados.name === editando.name ? undefined : dados.name,
                    resource: dados.resource === editando.resource ? undefined : dados.resource,
                    description: dados.description === editando.description ? undefined : dados.description,
                })
                : await permissionService.create(dados)
            setConfirmacao({
                titulo: editando ? 'Permissão atualizada' : 'Permissão criada',
                mensagem: `Permissão ${permissao.name} ${editando ? 'atualizada' : 'adicionada ao catálogo'}.`,
                recurso: permissao.resource,
            })
            preencherFormulario(null)
            consultar()
        } catch (erro) {
            if (isAxiosError(erro) && erro.response?.status === 409) {
                return { name: getAuthErrorMessage(erro, 'Já existe uma permissão com esse nome.') }
            } else {
                return { form: getAuthErrorMessage(erro, 'Não foi possível salvar a permissão.') }
            }
        } finally {
            setOperando(false)
        }
    }

    async function excluirPermissao() {
        if (!accessToken || operando || !permissaoParaExcluir) return

        setOperando(true)
        setErroExclusao('')
        try {
            await permissionService.delete(permissaoParaExcluir.id)
            if (editando?.id === permissaoParaExcluir.id) preencherFormulario(null)
            setPermissaoParaExcluir(null)
            setConfirmacao({
                titulo: 'Permissão excluída',
                mensagem: `Permissão ${permissaoParaExcluir.name} removida do catálogo.`,
            })
            consultar()
        } catch (erro) {
            setErroExclusao(getAuthErrorMessage(erro, 'Não foi possível excluir a permissão.'))
        } finally {
            setOperando(false)
        }
    }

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
