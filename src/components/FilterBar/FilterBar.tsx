import type { ReactNode, SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FilterBarProps {
    children: ReactNode
    onFilter: () => void
    ariaLabel?: string
    submitLabel?: string
    className?: string
}

export function FilterBar({
    children,
    onFilter,
    ariaLabel = 'Filtros',
    submitLabel = 'Filtrar',
    className,
}: FilterBarProps) {
    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        onFilter()
    }

    return (
        <form
            aria-label={ariaLabel}
            onSubmit={handleSubmit}
            className={cn('grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]', className)}
        >
            <div className="grid grid-cols-1 gap-3 sm:grid-flow-col sm:auto-cols-[minmax(0,1fr)]">
                {children}
            </div>

            <Button type="submit" variant="outline" className="min-w-0 bg-card">
                {submitLabel}
            </Button>
        </form>
    )
}
