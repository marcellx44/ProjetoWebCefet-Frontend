import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex items-center rounded-sm border border-b-2 border-border bg-muted px-1.5 py-0.5 font-mono text-mono-sm text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Kbd }
