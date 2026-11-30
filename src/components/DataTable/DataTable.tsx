import { useId, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export interface ColunaDataTable<T> {
    id: string
    cabecalho: string
    renderizar: (item: T) => ReactNode
    classeCabecalho?: string
    classeCelula?: string
}

export interface PaginacaoDataTable {
    paginaAtual: number
    totalPaginas: number
    onMudarPagina: (pagina: number) => void
}

interface DataTableProps<T> {
    colunas: readonly ColunaDataTable<T>[]
    dados: readonly T[]
    obterChave: (item: T) => string | number
    titulo?: string
    endpoint?: string
    mensagemVazia?: string
    paginacao?: PaginacaoDataTable
    className?: string
}

export const DataTable = <T,>({
    colunas,
    dados,
    obterChave,
    titulo,
    endpoint,
    mensagemVazia = "Nenhum registro encontrado.",
    paginacao,
    className,
}: DataTableProps<T>) => {
    const tituloId = useId()

    return (
        <section
            aria-labelledby={titulo ? tituloId : undefined}
            className={cn("min-w-0 space-y-3", className)}
        >
            {(titulo || endpoint) && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {titulo && (
                        <h2 id={tituloId} className="text-h4 text-foreground">
                            {titulo}
                        </h2>
                    )}
                    {endpoint && (
                        <span className="font-mono text-mono-sm text-muted-foreground">
                            {endpoint}
                        </span>
                    )}
                </div>
            )}

            <Table aria-labelledby={titulo ? tituloId : undefined}>
                <TableHeader>
                    <TableRow>
                        {colunas.map((coluna) => (
                            <TableHead key={coluna.id} className={coluna.classeCabecalho}>
                                {coluna.cabecalho}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {dados.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={Math.max(colunas.length, 1)}>
                                <p className="py-6 text-center text-body-md text-muted-foreground">
                                    {mensagemVazia}
                                </p>
                            </TableCell>
                        </TableRow>
                    ) : (
                        dados.map((item) => (
                            <TableRow key={obterChave(item)}>
                                {colunas.map((coluna) => (
                                    <TableCell key={coluna.id} className={coluna.classeCelula}>
                                        {coluna.renderizar(item)}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {paginacao && (
                <nav
                    aria-label="Paginação"
                    className="flex flex-wrap items-center justify-between gap-3 pt-1"
                >
                    <p className="font-mono text-mono-sm text-muted-foreground">
                        Página {paginacao.paginaAtual} de {paginacao.totalPaginas}
                    </p>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-9 min-w-0 rounded-md border-input bg-card px-4 text-label-sm"
                            disabled={paginacao.paginaAtual <= 1}
                            onClick={() => paginacao.onMudarPagina(paginacao.paginaAtual - 1)}
                        >
                            <ChevronLeft aria-hidden="true" className="size-4" />
                            Anterior
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-9 min-w-0 rounded-md border-input bg-card px-4 text-label-sm"
                            disabled={paginacao.paginaAtual >= paginacao.totalPaginas}
                            onClick={() => paginacao.onMudarPagina(paginacao.paginaAtual + 1)}
                        >
                            Próxima
                            <ChevronRight aria-hidden="true" className="size-4" />
                        </Button>
                    </div>
                </nav>
            )}
        </section>
    )
}
