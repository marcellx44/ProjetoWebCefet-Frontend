import { useId, type ReactNode } from "react"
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

interface DataTableProps<T> {
    colunas: readonly ColunaDataTable<T>[]
    dados: readonly T[]
    obterChave: (item: T) => string | number
    titulo?: string
    endpoint?: string
    mensagemVazia?: string
    className?: string
}

export const DataTable = <T,>({
    colunas,
    dados,
    obterChave,
    titulo,
    endpoint,
    mensagemVazia = "Nenhum registro encontrado.",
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
        </section>
    )
}
