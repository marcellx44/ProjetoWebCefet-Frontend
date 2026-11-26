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

export interface DataTableColumn<T> {
    id: string
    header: string
    render: (item: T) => ReactNode
    headerClassName?: string
    cellClassName?: string
}

interface DataTableProps<T> {
    columns: readonly DataTableColumn<T>[]
    data: readonly T[]
    getRowKey: (item: T) => string | number
    title?: string
    endpoint?: string
    emptyMessage?: string
    className?: string
}

export const DataTable = <T,>({
    columns,
    data,
    getRowKey,
    title,
    endpoint,
    emptyMessage = "Nenhum registro encontrado.",
    className,
}: DataTableProps<T>) => {
    const titleId = useId()

    return (
        <section
            aria-labelledby={title ? titleId : undefined}
            className={cn("min-w-0 space-y-3", className)}
        >
            {(title || endpoint) && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {title && (
                        <h2 id={titleId} className="text-h4 text-foreground">
                            {title}
                        </h2>
                    )}
                    {endpoint && (
                        <span className="font-mono text-mono-sm text-muted-foreground">
                            {endpoint}
                        </span>
                    )}
                </div>
            )}

            <Table aria-labelledby={title ? titleId : undefined}>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead key={column.id} className={column.headerClassName}>
                                {column.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {data.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={Math.max(columns.length, 1)}>
                                <p className="py-6 text-center text-body-md text-muted-foreground">
                                    {emptyMessage}
                                </p>
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.map((item) => (
                            <TableRow key={getRowKey(item)}>
                                {columns.map((column) => (
                                    <TableCell key={column.id} className={column.cellClassName}>
                                        {column.render(item)}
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
