import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { obterIniciais } from "@/lib/utils"

export interface HeaderProps {
    rota: string
    nome: string
    cargo: string
    avatarUrl?: string
}

export const Header = ({ rota, nome, cargo, avatarUrl }: HeaderProps) => {
    const iniciais = obterIniciais(nome)

    return (
        <header className="flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-6">
            <span className="truncate font-mono text-mono-md text-muted-foreground">
                {rota}
            </span>

            <div className="flex shrink-0 items-center gap-3">
                <Avatar size="lg" className="rounded-lg after:hidden">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={nome} className="rounded-lg" />}
                    <AvatarFallback className="rounded-lg bg-chart-3 text-label-md text-accent-foreground">
                        {iniciais}
                    </AvatarFallback>
                </Avatar>

                <div className="flex flex-col leading-tight">
                    <span className="text-label-md text-foreground">{nome}</span>
                    <span className="text-body-sm text-muted-foreground">{cargo}</span>
                </div>
            </div>
        </header>
    )
}
