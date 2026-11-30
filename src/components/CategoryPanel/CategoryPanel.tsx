import { useId } from 'react'
import { FormField } from '@/components/FormField/FormField'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Category } from '@/types/category'

interface CategoryPanelProps {
    category: Category
}

const estiloDoCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'

export function CategoryPanel({ category }: CategoryPanelProps) {
    const id = useId()
    const ativa = category.status === 'ACTIVE'

    return (
        <Card className="gap-5 rounded-xl border border-border p-6 ring-0">
            <p className="font-mono text-mono-label uppercase text-muted-foreground">
                // Visualizar categoria
            </p>

            <FormField id={`${id}-name`} label="Nome">
                {(control) => (
                    <Input
                        {...control}
                        readOnly
                        className={estiloDoCampo}
                        value={category.name}
                    />
                )}
            </FormField>

            <FormField id={`${id}-description`} label="Descrição">
                {(control) => (
                    <Textarea
                        {...control}
                        readOnly
                        className="bg-card"
                        value={category.description}
                    />
                )}
            </FormField>

            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <p id={`${id}-status-label`} className="text-label-md text-foreground">
                        Ativa
                    </p>
                    <p id={`${id}-status-hint`} className="font-mono text-mono-sm text-muted-foreground">
                        status: {category.status}
                    </p>
                </div>
                <Switch
                    checked={ativa}
                    disabled
                    aria-labelledby={`${id}-status-label`}
                    aria-describedby={`${id}-status-hint`}
                />
            </div>

            <p className="font-mono text-mono-sm text-muted-foreground">
                GET /categories/{category.id}
            </p>
        </Card>
    )
}
