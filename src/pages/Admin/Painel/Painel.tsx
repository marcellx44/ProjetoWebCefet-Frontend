import { PageHeader } from "@/components/PageHeader/PageHeader"
import { StateCard } from "@/components/StateCard/StateCard"
import { adminPanelSummaryMock, type AdminPanelSummary } from "@/data/adminPanelMock"
import { Award, KeyRound, Shield, Tag, type LucideIcon } from "lucide-react"

interface SummaryCardConfig {
    key: keyof AdminPanelSummary
    title: string
    icon: LucideIcon
}

const summaryCards: readonly SummaryCardConfig[] = [
    { key: "categories", title: "Categorias", icon: Tag },
    { key: "profiles", title: "Perfis", icon: Shield },
    { key: "permissions", title: "Permissões", icon: KeyRound },
    { key: "certificates", title: "Certificados", icon: Award },
]

export const Painel = () => {
    const summary = adminPanelSummaryMock

    return (
        <>
            <PageHeader
                rota="// ADMIN · PAINEL"
                titulo="Painel administrativo"
                descricao="Visão geral dos cadastros da plataforma."
            />

            <section className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {summaryCards.map(({ key, title, icon }) => (
                        <StateCard
                            key={key}
                            title={title}
                            value={summary[key]}
                            icon={icon}
                        />
                    ))}
                </div>
            </section>
        </>
    )
}
