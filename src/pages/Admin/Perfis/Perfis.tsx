import { useEffect, useState } from "react"
import { isAxiosError } from "axios"
import { EditarPerfilDialog, type EditarPerfilValues } from "@/components/EditarPerfilDialog/EditarPerfilDialog"
import { NovoPerfilDialog, type NovoPerfilValues } from "@/components/NovoPerfilDialog/NovoPerfilDialog"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getAuthErrorMessage } from "@/lib/authError"
import { profileService } from "@/services/profileService"
import type { Profile, ProfileRole } from "@/types/profile"
import { CircleAlert, GraduationCap, KeyRound, Pencil, Plus, Shield, User, type LucideIcon } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router"

const visualPorRole: Record<ProfileRole,
    { icone: LucideIcon; variante: 'default' | 'secondary' | 'outline' }> =
{
    ADMIN: { icone: Shield, variante: 'default' },
    INSTRUCTOR: { icone: GraduationCap, variante: 'secondary' },
    STUDENT: {
        icone: User, variante: 'outline'
    },
}

export const Perfis = () => {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const rota = '// ' + pathname.split('/').filter(Boolean).join(' · ')
    const [perfis, setPerfis] = useState<Profile[]>([])
    const [perfisCriados, setPerfisCriados] = useState(0)
    const [erro, setErro] = useState('')
    const [novoPerfilAberto, setNovoPerfilAberto] = useState(false)
    const [perfilEmEdicao, setPerfilEmEdicao] = useState<Profile | null>(null)

    useEffect(() => {
        let ativo = true

        async function carregar() {
            try {
                const lista = await profileService.list()
                if (ativo) setPerfis(lista)
            } catch (falha) {
                if (!ativo) return
                const status = isAxiosError(falha) ? falha.response?.status : undefined
                if (status === 401) navigate('/login', { replace: true })
                else if (status === 403) navigate('/403', { replace: true })
                else setErro(getAuthErrorMessage(falha, 'Não foi possível carregar os perfis.'))
            }
        }

        carregar()
        return () => {
            ativo = false
        }
    }, [navigate])

    async function adicionarPerfil(values: NovoPerfilValues) {
        setErro('')
        try {
            const perfil = await profileService.create(values)
            setPerfis((atuais) => [...atuais, perfil])
            setPerfisCriados((total) => total + 1)
        } catch (falha) {
            setErro(getAuthErrorMessage(falha, 'Não foi possível criar o perfil.'))
        }
    }

    async function atualizarPerfil(profileId: number, values: EditarPerfilValues) {
        setErro('')
        try {
            const atualizado = await profileService.update(profileId, values)
            setPerfis((atuais) => atuais.map((perfil) => perfil.id === profileId ? atualizado : perfil))
        } catch (falha) {
            setErro(getAuthErrorMessage(falha, 'Não foi possível salvar o perfil.'))
        }
    }

    return (
        <>
            <PageHeader
                rota={rota}
                titulo="Perfis de acesso"
                descricao="Cada usuário tem um perfil. As permissões do perfil definem o acesso às rotas."
                acao={
                    <Button onClick={() => setNovoPerfilAberto(true)}>
                        <Plus className="size-[18px]" />
                        Novo perfil
                    </Button>
                }
            />

            {erro && (
                <Alert variant="destructive">
                    <CircleAlert aria-hidden="true" />
                    <AlertTitle>Algo deu errado</AlertTitle>
                    <AlertDescription>{erro}</AlertDescription>
                </Alert>
            )}

            <p className="font-mono text-mono-sm text-muted-foreground">GET /profiles</p>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {perfis.map((perfil) => {
                    const { icone: Icone, variante } = visualPorRole[perfil.role]
                    const ativo = perfil.status === 'ACTIVE'

                    return (
                        <Card
                            key={perfil.id}
                            className="gap-3.5 rounded-xl border border-border p-6 ring-0"
                        >
                            <div className="flex items-center justify-between">
                                <div className="rounded-md bg-secondary p-2.5 text-secondary-foreground">
                                    <Icone className="size-5" />
                                </div>
                                <div className="flex gap-1.5">
                                    <Badge variant={variante}>
                                        {perfil.role === 'ADMIN' && (
                                            <span className="size-1.5 rounded-full bg-highlight" />
                                        )}
                                        {perfil.role}
                                    </Badge>
                                    <Badge variant={ativo ? 'success' : 'outline'}>
                                        {ativo && <span className="size-1.5 rounded-full bg-current" />}
                                        {perfil.status}
                                    </Badge>
                                </div>
                            </div>

                            <h2 className="text-h3 text-foreground">{perfil.name}</h2>
                            <p className="text-body-sm text-muted-foreground">{perfil.description}</p>

                            <Button
                                variant="outline"
                                className="h-9 w-full min-w-0 border-input bg-card px-4 text-label-sm"
                                onClick={() => setPerfilEmEdicao(perfil)}
                            >
                                <Pencil className="size-4" />
                                Editar perfil
                            </Button>
                            <Button
                                variant="outline"
                                className="h-9 w-full min-w-0 border-input bg-card px-4 text-label-sm"
                                nativeButton={false}
                                render={<Link to={`/admin/perfis/${perfil.id}`} />}
                            >
                                <KeyRound className="size-4" />
                                Editar permissões
                            </Button>
                        </Card>
                    )
                })}
            </div>

            <NovoPerfilDialog
                key={perfisCriados}
                open={novoPerfilAberto}
                onOpenChange={setNovoPerfilAberto}
                onSubmit={adicionarPerfil}
            />
            <EditarPerfilDialog
                open={perfilEmEdicao !== null}
                profile={perfilEmEdicao}
                onOpenChange={(open) => {
                    if (!open) setPerfilEmEdicao(null)
                }}
                onSubmit={atualizarPerfil}
            />
        </>
    )
}
