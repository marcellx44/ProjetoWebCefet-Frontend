import { useEffect, useId, useState, type SubmitEvent } from 'react'
import { isAxiosError } from 'axios'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { ConfirmarAcaoDialog } from '@/components/ConfirmarAcaoDialog/ConfirmarAcaoDialog'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { FormField } from '@/components/FormField/FormField'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { permissionService } from '@/services/permissionService'
import {
    PERMISSION_RESOURCES,
    type PaginatedPermissions,
    type Permission,
    type PermissionResource,
} from '@/types/permission'

type FiltroRecurso = PermissionResource | 'all'
type ConsultaPermissoes = { page: number; recurso: FiltroRecurso }

const ITENS_POR_PAGINA = 6

type Campo = 'name' | 'resource' | 'description'
type ErrosDosCampos = Partial<Record<Campo, string>>

const formatoPermissao = /^[a-z][a-z0-9_-]*:[a-z][a-z0-9_-]*$/
const opcoesDeRecurso = PERMISSION_RESOURCES.map((recurso) => ({
    value: recurso,
    label: recurso,
}))
const estiloDoCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'
const estiloDeErro =
    'aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20'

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
    const [erroFormulario, setErroFormulario] = useState('')
    const [erroExclusao, setErroExclusao] = useState('')
    const [operando, setOperando] = useState(false)
    const [editando, setEditando] = useState<Permission | null>(null)
    const [permissaoParaExcluir, setPermissaoParaExcluir] = useState<Permission | null>(null)
    const formularioId = useId()
    const [name, setName] = useState('')
    const [resource, setResource] = useState<PermissionResource | null>(null)
    const [description, setDescription] = useState('')
    const [erros, setErros] = useState<ErrosDosCampos>({})
    const tituloFormulario = editando ? 'Editar permissão' : 'Nova permissão'
    const semAlteracoes = editando !== null && name.trim() === editando.name
        && resource === editando.resource && description.trim() === editando.description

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

    function limparErro(campo: Campo) {
        setErros((atual) => ({ ...atual, [campo]: undefined }))
    }

    function preencherFormulario(permissao: Permission | null) {
        setEditando(permissao)
        setName(permissao?.name ?? '')
        setResource(permissao?.resource ?? null)
        setDescription(permissao?.description ?? '')
        setErros({})
        setErroFormulario('')
    }

    async function salvarPermissao(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!accessToken || operando || semAlteracoes) return
        setConfirmacao(undefined)
        setErroFormulario('')

        const nomeLimpo = name.trim()
        const descricaoLimpa = description.trim()
        const novosErros: ErrosDosCampos = {}

        if (!nomeLimpo) {
            novosErros.name = 'O nome é obrigatório.'
        } else if (nomeLimpo.length > 150) {
            novosErros.name = 'Use no máximo 150 caracteres.'
        } else if (nomeLimpo !== editando?.name && !formatoPermissao.test(nomeLimpo)) {
            novosErros.name = 'Use o formato recurso:ação (ex: courses:create).'
        }

        if (resource === null) {
            novosErros.resource = 'Selecione um recurso.'
        }

        if (!descricaoLimpa) {
            novosErros.description = 'A descrição é obrigatória.'
        } else if (descricaoLimpa.length > 300) {
            novosErros.description = 'Use no máximo 300 caracteres.'
        }

        setErros(novosErros)

        const primeiroCampoInvalido = Object.keys(novosErros)[0]
        if (primeiroCampoInvalido || resource === null) {
            if (primeiroCampoInvalido) {
                document.getElementById(`${formularioId}-${primeiroCampoInvalido}`)?.focus()
            }
            return
        }

        setOperando(true)
        try {
            const permissao = editando
                ? await permissionService.update(editando.id, {
                    name: nomeLimpo === editando.name ? undefined : nomeLimpo,
                    resource: resource === editando.resource ? undefined : resource,
                    description: descricaoLimpa === editando.description ? undefined : descricaoLimpa,
                })
                : await permissionService.create({ name: nomeLimpo, resource, description: descricaoLimpa })
            setConfirmacao({
                titulo: editando ? 'Permissão atualizada' : 'Permissão criada',
                mensagem: `Permissão ${permissao.name} ${editando ? 'atualizada' : 'adicionada ao catálogo'}.`,
                recurso: permissao.resource,
            })
            preencherFormulario(null)
            consultar()
        } catch (erro) {
            if (isAxiosError(erro) && erro.response?.status === 409) {
                setErros({ name: getAuthErrorMessage(erro, 'Já existe uma permissão com esse nome.') })
            } else {
                setErroFormulario(getAuthErrorMessage(erro, 'Não foi possível salvar a permissão.'))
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
                            document.getElementById(`${formularioId}-name`)?.focus()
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

                <Card className="gap-5 rounded-xl border border-border p-6 ring-0">
                    <form
                        aria-label={tituloFormulario}
                        noValidate
                        onSubmit={salvarPermissao}
                        className="flex flex-col gap-5"
                    >
                        <p className="font-mono text-mono-label uppercase text-muted-foreground">
                            {tituloFormulario}
                        </p>

                        <FormField
                            id={`${formularioId}-name`}
                            label="Nome"
                            hint="Formato recurso:ação · único"
                            error={erros.name}
                        >
                            {(control) => (
                                <Input
                                    {...control}
                                    name="name"
                                    disabled={operando}
                                    placeholder="certificates:revoke"
                                    className={estiloDoCampo}
                                    value={name}
                                    onChange={(event) => {
                                        setName(event.target.value)
                                        limparErro('name')
                                    }}
                                />
                            )}
                        </FormField>

                        <FormField
                            id={`${formularioId}-resource`}
                            label="Recurso"
                            error={erros.resource}
                        >
                            {(control) => (
                                <Select<PermissionResource>
                                    name="resource"
                                    disabled={operando}
                                    value={resource}
                                    items={opcoesDeRecurso}
                                    onValueChange={(value) => {
                                        setResource(value)
                                        limparErro('resource')
                                    }}
                                >
                                    <SelectTrigger
                                        {...control}
                                        className={`${estiloDoCampo} ${estiloDeErro}`}
                                    >
                                        <SelectValue placeholder="Selecione um recurso" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {opcoesDeRecurso.map(({ value, label }) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </FormField>

                        <FormField
                            id={`${formularioId}-description`}
                            label="Descrição"
                            error={erros.description}
                        >
                            {(control) => (
                                <Textarea
                                    {...control}
                                    name="description"
                                    disabled={operando}
                                    placeholder="Revogar certificados emitidos"
                                    className="bg-card"
                                    value={description}
                                    onChange={(event) => {
                                        setDescription(event.target.value)
                                        limparErro('description')
                                    }}
                                />
                            )}
                        </FormField>

                        {erroFormulario && <p role="alert" className="text-body-sm text-destructive">{erroFormulario}</p>}

                        <Button type="submit" className="w-full" disabled={!accessToken || operando || semAlteracoes}>
                            <Check aria-hidden="true" className="size-4" />
                            {operando && !permissaoParaExcluir ? 'Salvando…' : editando ? 'Salvar alterações' : 'Criar permissão'}
                        </Button>
                        {editando && (
                            <Button type="button" variant="outline" disabled={operando} onClick={() => preencherFormulario(null)}>
                                Cancelar edição
                            </Button>
                        )}

                        <p className="font-mono text-mono-sm text-muted-foreground">
                            {editando ? `PATCH /permissions/${editando.id}` : 'POST /permissions'}
                        </p>
                    </form>
                </Card>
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
