import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getAuthErrorMessage } from '@/lib/authError'
import { permissionService } from '@/services/permissionService'
import { profileService } from '@/services/profileService'
import { PERMISSION_RESOURCES, type Permission } from '@/types/permission'
import type { Profile } from '@/types/profile'

interface DadosPermissoesPerfil {
    perfil: Profile
    catalogo: Permission[]
    selecaoInicial: ReadonlySet<number>
}

export const PermissoesPerfil = () => {
    const { id } = useParams()
    return <CarregarPerfil key={id} id={id} />
}

function CarregarPerfil({ id }: { id: string | undefined }) {
    const perfilId = Number(id)
    const idValido = Number.isSafeInteger(perfilId) && perfilId > 0
    const [dados, setDados] = useState<DadosPermissoesPerfil>()
    const [erro, setErro] = useState('')

    useEffect(() => {
        if (!idValido) return

        const controller = new AbortController()
        const { signal } = controller
        Promise.all([profileService.getById(perfilId, signal), permissionService.listAll(signal)])
            .then(([perfil, catalogo]) => {
                if (signal.aborted) return

                const nomesVinculados = new Set(perfil.permissions)
                const selecaoInicial = new Set(
                    catalogo.filter(({ name }) => nomesVinculados.has(name)).map(({ id }) => id),
                )
                if (selecaoInicial.size !== nomesVinculados.size) {
                    setErro('O catálogo mudou durante a consulta. Recarregue a página para tentar novamente.')
                    return
                }
                setDados({ perfil, catalogo, selecaoInicial })
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) {
                    setErro(getAuthErrorMessage(falha, 'Não foi possível carregar as permissões do perfil.'))
                    controller.abort()
                }
            })

        return () => controller.abort()
    }, [idValido, perfilId])

    if (idValido && !dados && !erro) {
        return <p role="status">Carregando perfil…</p>
    }

    if (!dados) {
        return (
            <>
                <PageHeader
                    titulo={erro ? 'Erro ao carregar o perfil' : 'Perfil não encontrado'}
                    descricao={erro || 'Selecione um perfil de acesso para consultar suas permissões.'}
                />
                <Link className="text-label-md text-primary underline" to="/admin/perfis">
                    Voltar para Perfis
                </Link>
            </>
        )
    }

    return <FormularioPermissoesPerfil {...dados} />
}

function FormularioPermissoesPerfil({ perfil, catalogo, selecaoInicial }: DadosPermissoesPerfil) {
    const [permissoesSalvas, setPermissoesSalvas] = useState(selecaoInicial)
    const [selecionadas, setSelecionadas] = useState(selecaoInicial)
    const [confirmacao, setConfirmacao] = useState(false)
    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState('')

    const gruposDePermissoes = PERMISSION_RESOURCES.map((recurso) => ({
        recurso,
        permissoes: catalogo.filter((permissao) => permissao.resource === recurso),
    })).filter(({ permissoes }) => permissoes.length > 0)

    const temAlteracoes =
        selecionadas.size !== permissoesSalvas.size ||
        [...selecionadas].some((id) => !permissoesSalvas.has(id))

    function alterarSelecao(id: number, marcada: boolean) {
        setSelecionadas((atual) => {
            const proxima = new Set(atual)
            if (marcada) proxima.add(id)
            else proxima.delete(id)
            return proxima
        })
        setConfirmacao(false)
        setErro('')
    }

    async function salvarPermissoes() {
        if (!temAlteracoes || salvando) return

        setSalvando(true)
        setErro('')
        try {
            await profileService.update(perfil.id, { permissionIds: [...selecionadas] })
            setPermissoesSalvas(selecionadas)
            setConfirmacao(true)
        } catch (falha) {
            setErro(getAuthErrorMessage(falha, 'Não foi possível salvar as permissões do perfil.'))
        } finally {
            setSalvando(false)
        }
    }

    return (
        <>
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink render={<Link to="/admin/perfis" />}>Perfis</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>{perfil.name}</BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Permissões</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <PageHeader
                titulo={`Permissões · ${perfil.name}`}
                descricao="Marque as permissões do perfil. Ao salvar, a seleção substitui as permissões atuais."
                acao={
                    <Button type="button" disabled={!temAlteracoes || salvando} onClick={salvarPermissoes}>
                        <Check className="size-4" aria-hidden="true" />
                        {salvando ? 'Salvando…' : 'Salvar'}
                    </Button>
                }
            />

            <Card className="gap-0 overflow-hidden rounded-lg border border-border py-0 ring-0">
                {catalogo.length === 0 && (
                    <p className="px-4 py-3 text-body-sm text-muted-foreground">Nenhuma permissão cadastrada.</p>
                )}
                {gruposDePermissoes.map(({ recurso, permissoes }) => (
                    <div
                        key={recurso}
                        className="grid gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:grid-cols-[8rem_1fr]"
                    >
                        <h2 className="font-mono text-mono-label text-foreground">{recurso}</h2>
                        <ul className="flex flex-wrap gap-x-4 gap-y-2">
                            {permissoes.map((permissao) => (
                                <li key={permissao.id}>
                                    <label className="inline-flex items-center gap-2 font-mono text-mono-sm">
                                        <input
                                            type="checkbox"
                                            checked={selecionadas.has(permissao.id)}
                                            disabled={salvando}
                                            onChange={(event) =>
                                                alterarSelecao(permissao.id, event.currentTarget.checked)
                                            }
                                            aria-label={permissao.name}
                                            className="size-4 accent-primary"
                                        />
                                        {permissao.name.slice(permissao.name.indexOf(':') + 1)}
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </Card>

            <p className="font-mono text-mono-sm text-muted-foreground">
                <span aria-live="polite">
                    {selecionadas.size} {selecionadas.size === 1 ? 'selecionada' : 'selecionadas'}
                </span>
            </p>
            {erro && <p role="alert" className="text-body-sm text-destructive">{erro}</p>}
            <p role="status" className="text-body-sm text-success-text empty:hidden">
                {confirmacao && 'Permissões salvas.'}
            </p>
        </>
    )
}
