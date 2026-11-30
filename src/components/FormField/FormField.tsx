import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface FormFieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface FormFieldProps {
  id: string
  label: string
  hint?: ReactNode
  error?: string
  invalid?: boolean
  className?: string
  children: (control: FormFieldControlProps) => ReactNode
}

export function FormField({ id, label, hint, error, invalid, className, children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div data-slot="form-field" className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-label-md text-foreground">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error) || Boolean(invalid), 'aria-describedby': describedBy })}
      {hint && <p id={hintId} className="text-body-sm text-muted-foreground">{hint}</p>}
      {error && <p id={errorId} className="text-body-sm text-destructive-text">{error}</p>}
    </div>
  )
}
