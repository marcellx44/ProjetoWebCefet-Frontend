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
import { permissoesMock } from '@/data/permissionsMock'
import { getAuthErrorMessage } from '@/lib/authError'
import { profileService } from '@/services/profileService'
import { PERMISSION_RESOURCES } from '@/types/permission'
import type { Profile, ProfileRole } from '@/types/profile'

const gruposDePermissoes = PERMISSION_RESOURCES.map((recurso) => ({
    recurso,
    permissoes: permissoesMock.filter((permissao) => permissao.resource === recurso),
})).filter(({ permissoes }) => permissoes.length > 0)

const permissoesSalvasPorPerfil = new Map<number, ReadonlySet<number>>()
const permissoesSimuladasPorPapel: Record<ProfileRole, readonly number[]> = {
    ADMIN: permissoesMock.map(({ id }) => id),
    INSTRUCTOR: [1, 2, 3, 4, 5, 6, 16, 18, 19, 20],
    STUDENT: [2, 16, 21],
}

export const PermissoesPerfil = () => {
    const { id } = useParams()
    return <CarregarPerfil key={id} id={id} />
}

function CarregarPerfil({ id }: { id: string | undefined }) {
    const [perfil, setPerfil] = useState<Profile | null>()
    const [erro, setErro] = useState('')

    useEffect(() => {
        let ativo = true

        profileService.list()
            .then((perfis) => {
                if (ativo) setPerfil(perfis.find((item) => String(item.id) === id) ?? null)
            })
            .catch((falha: unknown) => {
                if (ativo) setErro(getAuthErrorMessage(falha, 'Não foi possível carregar o perfil.'))
            })

        return () => {
            ativo = false
        }
    }, [id])

    if (perfil === undefined && !erro) {
        return <p role="status">Carregando perfil…</p>
    }

    if (!perfil) {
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

    return <FormularioPermissoesPerfil key={perfil.id} perfil={perfil} />
}

function FormularioPermissoesPerfil({ perfil }: { perfil: Profile }) {
    const [permissoesSalvas, setPermissoesSalvas] = useState(() =>
        permissoesSalvasPorPerfil.get(perfil.id) ?? new Set(permissoesSimuladasPorPapel[perfil.role]),
    )
    const [selecionadas, setSelecionadas] = useState(permissoesSalvas)
    const [confirmacao, setConfirmacao] = useState(false)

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
    }

    function salvarPermissoes() {
        permissoesSalvasPorPerfil.set(perfil.id, selecionadas)
        setPermissoesSalvas(selecionadas)
        setConfirmacao(true)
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
                descricao="Simulação de permissões. As alterações duram até recarregar a página."
                acao={
                    <Button type="button" disabled={!temAlteracoes} onClick={salvarPermissoes}>
                        <Check className="size-4" aria-hidden="true" />
                        Salvar
                    </Button>
                }
            />

            <Card className="gap-0 overflow-hidden rounded-lg border border-border py-0 ring-0">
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
                                            onChange={(event) =>
                                                alterarSelecao(permissao.id, event.currentTarget.checked)
                                            }
                                            aria-label={permissao.name}
                                            className="size-4 accent-primary"
                                        />
                                        {permissao.name.split(':')[1] ?? permissao.name}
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
            <p role="status" className="text-body-sm text-success-text empty:hidden">
                {confirmacao && 'Seleção salva nesta simulação.'}
            </p>
        </>
    )
}
