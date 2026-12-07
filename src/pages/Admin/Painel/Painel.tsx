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
import { EditarUsuarioDialog } from "@/components/EditarUsuarioDialog/EditarUsuarioDialog"
import { VisualizarUsuarioDialog } from "@/components/VisualizarUsuarioDialog/VisualizarUsuarioDialog"
import { useAdminPanel } from "@/hooks/useAdminPanel"
import { obterIniciais } from "@/lib/utils"
import type { AdminPanelSummary } from "@/services/adminPanelService"
import type { User } from "@/types/user"
import { Award, Eye, KeyRound, Pencil, Shield, Tag, type LucideIcon } from "lucide-react"

interface ConfigCardResumo {
    chave: keyof AdminPanelSummary
    titulo: string
    icone: LucideIcon
}

const cardsResumo: readonly ConfigCardResumo[] = [
    { chave: "categories", titulo: "Categorias", icone: Tag },
    { chave: "profiles", titulo: "Perfis", icone: Shield },
    { chave: "permissions", titulo: "Permissões", icone: KeyRound },
    { chave: "certificates", titulo: "Certificados", icone: Award },
]

function criarColunasUsuariosRecentes(
    onVisualizar: (usuario: User) => void,
    onEditar: (usuario: User) => void,
    edicaoDisponivel: boolean,
): readonly ColunaDataTable<User>[] {
    const acoesUsuario = [
        { rotulo: "Visualizar", icone: Eye, onAction: onVisualizar, disabled: false },
        { rotulo: "Editar", icone: Pencil, onAction: onEditar, disabled: !edicaoDisponivel },
    ]

    return [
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
                    {acoesUsuario.map(({ rotulo, icone: Icone, onAction, disabled }) => (
                        <Tooltip key={rotulo}>
                            <TooltipTrigger
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`${rotulo} usuário ${usuario.name}`}
                                        disabled={disabled}
                                        onClick={() => onAction(usuario)}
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
}

export const Painel = () => {
    const {
        resumo, usuarios, perfis, erroResumo, erroUsuarios, erroPerfis, mensagem,
        carregandoPerfis, edicaoDisponivel, usuarioEmEdicao, usuarioEmVisualizacao,
        visualizar, editar, salvarEdicao,
    } = useAdminPanel()
    const colunasUsuariosRecentes = criarColunasUsuariosRecentes(visualizar, editar, edicaoDisponivel)

    return (
        <>
            <PageHeader
                rota="// ADMIN · PAINEL"
                titulo="Painel administrativo"
                descricao="Visão geral dos cadastros da plataforma."
            />

            <section className="flex flex-col gap-4">
                {erroResumo && <p role="alert" className="text-body-md text-destructive">{erroResumo}</p>}
                {!resumo && !erroResumo && (
                    <p role="status" className="text-body-md text-muted-foreground">Carregando totais…</p>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cardsResumo.map(({ chave, titulo, icone }) => (
                        <StateCard
                            key={chave}
                            title={titulo}
                            value={resumo?.[chave] ?? "—"}
                            icon={icone}
                        />
                    ))}
                </div>
            </section>

            <p role="status" className="text-body-sm empty:hidden">{mensagem}</p>
            {carregandoPerfis && <p role="status" className="text-body-sm text-muted-foreground">Carregando perfis para edição…</p>}
            {erroPerfis && <p role="alert" className="text-body-sm text-destructive">{erroPerfis}</p>}

            <TooltipProvider>
                <DataTable
                    titulo="Usuários recentes"
                    endpoint="GET /users?limit=4&sortBy=createdAt&order=desc"
                    colunas={colunasUsuariosRecentes}
                    dados={usuarios ?? []}
                    obterChave={(usuario) => usuario.id}
                    mensagemVazia={erroUsuarios || (usuarios
                        ? "Nenhum usuário recente encontrado."
                        : "Carregando usuários recentes…")}
                />
            </TooltipProvider>

            <VisualizarUsuarioDialog usuario={usuarioEmVisualizacao} onClose={() => visualizar(null)} />
            <EditarUsuarioDialog
                open={usuarioEmEdicao !== null}
                onOpenChange={(aberto) => { if (!aberto) editar(null) }}
                usuario={usuarioEmEdicao}
                perfis={perfis}
                onSubmit={salvarEdicao}
            />
        </>
    )
}
