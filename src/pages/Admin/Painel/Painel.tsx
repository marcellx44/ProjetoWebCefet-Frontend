import { DataTable, type ColunaDataTable } from "@/components/DataTable/DataTable"
import { PageHeader } from "@/components/PageHeader/PageHeader"
import { StateCard } from "@/components/StateCard/StateCard"
import { StatusBadge } from "@/components/StatusBadge/StatusBadge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import {
    resumoPainelMock,
    usuariosRecentesMock,
    type ResumoPainelAdmin,
} from "@/data/adminPanelMock"
import { obterIniciais } from "@/lib/utils"
import type { User } from "@/types/user"
import { Award, Eye, KeyRound, Pencil, Shield, Tag, type LucideIcon } from "lucide-react"

interface ConfigCardResumo {
    chave: keyof ResumoPainelAdmin
    titulo: string
    icone: LucideIcon
}

const cardsResumo: readonly ConfigCardResumo[] = [
    { chave: "categories", titulo: "Categorias", icone: Tag },
    { chave: "profiles", titulo: "Perfis", icone: Shield },
    { chave: "permissions", titulo: "Permissões", icone: KeyRound },
    { chave: "certificates", titulo: "Certificados", icone: Award },
]

const acoesUsuario: readonly { rotulo: string; icone: LucideIcon }[] = [
    { rotulo: "Visualizar", icone: Eye },
    { rotulo: "Editar", icone: Pencil },
]

const colunasUsuariosRecentes: readonly ColunaDataTable<User>[] = [
    {
        id: "usuario",
        cabecalho: "Usuário",
        renderizar: (usuario) => (
            <div className="flex items-center gap-3">
                <Avatar size="lg" className="rounded-lg after:hidden">
                    <AvatarFallback className="rounded-lg bg-chart-3 text-label-sm text-accent-foreground">
                        {obterIniciais(usuario.name)}
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <span className="text-label-md text-foreground">{usuario.name}</span>
                    <span className="font-mono text-mono-sm text-muted-foreground">{usuario.email}</span>
                </div>
            </div>
        ),
    },
    {
        id: "perfil",
        cabecalho: "Perfil",
        renderizar: (usuario) => <StatusBadge status={usuario.profile.role} />,
    },
    {
        id: "status",
        cabecalho: "Status",
        renderizar: (usuario) => <StatusBadge status={usuario.status} />,
    },
    {
        id: "acoes",
        cabecalho: "Ações",
        classeCelula: "text-right",
        renderizar: (usuario) => (
            <div className="flex items-center justify-end gap-2">
                {acoesUsuario.map(({ rotulo, icone: Icone }) => (
                    <Tooltip key={rotulo}>
                        <TooltipTrigger
                            render={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`${rotulo} usuário ${usuario.name}`}
                                />
                            }
                        >
                            <Icone aria-hidden="true" className="size-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>{rotulo}</TooltipContent>
                    </Tooltip>
                ))}
            </div>
        ),
    },
]

export const Painel = () => {
    const resumo = resumoPainelMock

    return (
        <>
            <PageHeader
                rota="// ADMIN · PAINEL"
                titulo="Painel administrativo"
                descricao="Visão geral dos cadastros da plataforma."
            />

            <section className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cardsResumo.map(({ chave, titulo, icone }) => (
                        <StateCard
                            key={chave}
                            title={titulo}
                            value={resumo[chave]}
                            icon={icone}
                        />
                    ))}
                </div>
            </section>

            <TooltipProvider>
                <DataTable
                    titulo="Usuários recentes"
                    endpoint="GET /users?limit=4&order=desc"
                    colunas={colunasUsuariosRecentes}
                    dados={usuariosRecentesMock.data}
                    obterChave={(usuario) => usuario.id}
                    mensagemVazia="Nenhum usuário recente encontrado."
                />
            </TooltipProvider>
        </>
    )
}
