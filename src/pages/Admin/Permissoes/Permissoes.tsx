import { useId, useState, type SubmitEvent } from 'react'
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
import { permissoesMock } from '@/data/permissionsMock'
import {
    PERMISSION_RESOURCES,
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
    const [permissoes, setPermissoes] = useState<Permission[]>(() => permissoesMock)
    const [recursoSelecionado, setRecursoSelecionado] = useState<FiltroRecurso>('all')
    const [recursoAplicado, setRecursoAplicado] = useState<FiltroRecurso>('all')
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [confirmacao, setConfirmacao] = useState('')
    const formularioId = useId()
    const [name, setName] = useState('')
    const [resource, setResource] = useState<PermissionResource | null>(null)
    const [description, setDescription] = useState('')
    const [erros, setErros] = useState<ErrosDosCampos>({})

    const permissoesFiltradas =
        recursoAplicado === 'all'
            ? permissoes
            : permissoes.filter((permissao) => permissao.resource === recursoAplicado)

    const totalPaginas = Math.max(1, Math.ceil(permissoesFiltradas.length / ITENS_POR_PAGINA))
    const paginaSegura = Math.min(paginaAtual, totalPaginas)
    const inicio = (paginaSegura - 1) * ITENS_POR_PAGINA
    const permissoesPaginadas = permissoesFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA)

    function handleFiltrar() {
        setRecursoAplicado(recursoSelecionado)
        setPaginaAtual(1)
        setConfirmacao('')
    }

    function limparErro(campo: Campo) {
        setErros((atual) => ({ ...atual, [campo]: undefined }))
    }

    function handleCriarPermissao(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setConfirmacao('')

        const nomeLimpo = name.trim()
        const descricaoLimpa = description.trim()
        const novosErros: ErrosDosCampos = {}

        if (!nomeLimpo) {
            novosErros.name = 'O nome é obrigatório.'
        } else if (nomeLimpo.length > 150) {
            novosErros.name = 'Use no máximo 150 caracteres.'
        } else if (!formatoPermissao.test(nomeLimpo)) {
            novosErros.name = 'Use o formato recurso:ação (ex: courses:create).'
        } else if (permissoes.some((permissao) => permissao.name.toLowerCase() === nomeLimpo)) {
            novosErros.name = 'Já existe uma permissão com esse nome.'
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

        const proximoId = permissoes.reduce((maior, item) => Math.max(maior, item.id), 0) + 1
        const novaPermissao: Permission = {
            id: proximoId,
            name: nomeLimpo,
            resource,
            description: descricaoLimpa,
            createdAt: new Date().toISOString(),
        }

        setPermissoes((atual) => [...atual, novaPermissao])

        const visivelNoFiltro =
            recursoAplicado === 'all' || recursoAplicado === novaPermissao.resource

        setConfirmacao(
            visivelNoFiltro
                ? `Permissão ${novaPermissao.name} adicionada ao catálogo.`
                : `Permissão ${novaPermissao.name} (${novaPermissao.resource}) adicionada ao catálogo, mas fora do filtro atual (${recursoAplicado}).`,
        )

        setName('')
        setResource(null)
        setDescription('')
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
                    <AlertDescription>{confirmacao}</AlertDescription>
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
                        dados={permissoesPaginadas}
                        obterChave={(permissao) => permissao.id}
                        mensagemVazia="Nenhuma permissão encontrada."
                        paginacao={{
                            paginaAtual: paginaSegura,
                            totalPaginas,
                            onMudarPagina: setPaginaAtual,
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

                        <Button type="submit" className="w-full">
                            <Check aria-hidden="true" className="size-4" />
                            Criar permissão
                        </Button>

                        <p className="font-mono text-mono-sm text-muted-foreground">POST /permissions</p>
                    </form>
                </Card>
            </div>
        </>
    )
}
