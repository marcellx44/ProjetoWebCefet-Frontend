import { useEffect, useId, useState, type SubmitEvent } from 'react'
import { isAxiosError } from 'axios'
import { Check } from 'lucide-react'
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
    const accessToken = getAuthSession()?.tokens.accessToken
    const [lista, setLista] = useState<PaginatedPermissions>()
    const [recursoSelecionado, setRecursoSelecionado] = useState<FiltroRecurso>('all')
    const [consulta, setConsulta] = useState<{ page: number; recurso: FiltroRecurso }>({ page: 1, recurso: 'all' })
    const [confirmacao, setConfirmacao] = useState<Permission>()
    const [erroLista, setErroLista] = useState('')
    const [erroCadastro, setErroCadastro] = useState('')
    const [criando, setCriando] = useState(false)
    const formularioId = useId()
    const [name, setName] = useState('')
    const [resource, setResource] = useState<PermissionResource | null>(null)
    const [description, setDescription] = useState('')
    const [erros, setErros] = useState<ErrosDosCampos>({})

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        permissionService.list({
            page: consulta.page,
            limit: ITENS_POR_PAGINA,
            resource: consulta.recurso === 'all' ? undefined : consulta.recurso,
        }, controller.signal)
            .then((resposta) => {
                if (!controller.signal.aborted) setLista(resposta)
            })
            .catch((erro: unknown) => {
                if (!controller.signal.aborted) {
                    setErroLista(getAuthErrorMessage(erro, 'Não foi possível carregar as permissões.'))
                }
            })

        return () => controller.abort()
    }, [accessToken, consulta])

    function consultar(page: number, recurso: FiltroRecurso) {
        setLista(undefined)
        setErroLista('')
        setConsulta({ page, recurso })
    }

    function handleFiltrar() {
        consultar(1, recursoSelecionado)
        setConfirmacao(undefined)
    }

    function limparErro(campo: Campo) {
        setErros((atual) => ({ ...atual, [campo]: undefined }))
    }

    async function handleCriarPermissao(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!accessToken || criando) return
        setConfirmacao(undefined)
        setErroCadastro('')

        const nomeLimpo = name.trim()
        const descricaoLimpa = description.trim()
        const novosErros: ErrosDosCampos = {}

        if (!nomeLimpo) {
            novosErros.name = 'O nome é obrigatório.'
        } else if (nomeLimpo.length > 150) {
            novosErros.name = 'Use no máximo 150 caracteres.'
        } else if (!formatoPermissao.test(nomeLimpo)) {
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

        setCriando(true)
        try {
            const permissao = await permissionService.create({ name: nomeLimpo, resource, description: descricaoLimpa })
            setConfirmacao(permissao)
            setName('')
            setResource(null)
            setDescription('')
            setLista(undefined)
            setErroLista('')
            setConsulta((atual) => ({ ...atual }))
        } catch (erro) {
            const mensagem = getAuthErrorMessage(erro, 'Não foi possível criar a permissão.')
            if (isAxiosError(erro) && erro.response?.status === 409) {
                setErros({ name: getAuthErrorMessage(erro, 'Já existe uma permissão com esse nome.') })
            } else {
                setErroCadastro(mensagem)
            }
        } finally {
            setCriando(false)
        }
    }

    return (
        <>
            <PageHeader
                titulo="Permissões"
                descricao="Catálogo de permissões no formato recurso:ação."
            />

            {confirmacao && (
                <Alert role="status">
                    <Check aria-hidden="true" />
                    <AlertTitle>Permissão criada</AlertTitle>
                    <AlertDescription>
                        {consulta.recurso === 'all' || consulta.recurso === confirmacao.resource
                            ? `Permissão ${confirmacao.name} adicionada ao catálogo.`
                            : `Permissão ${confirmacao.name} (${confirmacao.resource}) adicionada ao catálogo, mas fora do filtro atual (${consulta.recurso}).`}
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
                            onMudarPagina: (pagina) => consultar(pagina, consulta.recurso),
                        }}
                    />
                </div>

                <Card className="gap-5 rounded-xl border border-border p-6 ring-0">
                    <form
                        aria-label="Nova permissão"
                        noValidate
                        onSubmit={handleCriarPermissao}
                        className="flex flex-col gap-5"
                    >
                        <p className="font-mono text-mono-label uppercase text-muted-foreground">
                            // Nova permissão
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
                                    disabled={criando}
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
                                    disabled={criando}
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
                                    disabled={criando}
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

                        {erroCadastro && <p role="alert" className="text-body-sm text-destructive">{erroCadastro}</p>}

                        <Button type="submit" className="w-full" disabled={!accessToken || criando}>
                            <Check aria-hidden="true" className="size-4" />
                            {criando ? 'Criando…' : 'Criar permissão'}
                        </Button>

                        <p className="font-mono text-mono-sm text-muted-foreground">POST /permissions</p>
                    </form>
                </Card>
            </div>
        </>
    )
}
