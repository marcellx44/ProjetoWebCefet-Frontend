import { useId, useState, type SubmitEvent } from 'react'
import { Check } from 'lucide-react'
import { FormField } from '@/components/FormField/FormField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/types/category'

interface CategoryPanelProps {
    category?: Category
    mode?: 'view' | 'edit' | 'create'
    saving?: boolean
    saveError?: string
    onSave?: (id: number, payload: UpdateCategoryPayload) => void
    onCreate?: (payload: CreateCategoryPayload) => void
}

type Campo = 'name' | 'description'
type ErrosDosCampos = Partial<Record<Campo, string>>

const estiloDoCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'

export function CategoryPanel({
    category,
    mode = 'view',
    saving = false,
    saveError,
    onSave,
    onCreate,
}: CategoryPanelProps) {
    const id = useId()
    const emCriacao = mode === 'create'
    const emEdicao = mode === 'edit'
    const editavel = emCriacao || emEdicao

    const [name, setName] = useState(category?.name ?? '')
    const [description, setDescription] = useState(category?.description ?? '')
    const [ativa, setAtiva] = useState(category ? category.status === 'ACTIVE' : true)
    const [erros, setErros] = useState<ErrosDosCampos>({})

    const statusAtual = ativa ? 'ACTIVE' : 'INACTIVE'

    function limparErro(campo: Campo) {
        setErros((atual) => ({ ...atual, [campo]: undefined }))
    }

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (saving) return

        const nomeLimpo = name.trim()
        const descricaoLimpa = description.trim()
        const novosErros: ErrosDosCampos = {}

        if (!nomeLimpo) {
            novosErros.name = emCriacao ? 'O nome é obrigatório.' : 'O nome não pode ser vazio.'
        } else if (nomeLimpo.length > 150) {
            novosErros.name = 'Use no máximo 150 caracteres.'
        }

        if (!descricaoLimpa) {
            novosErros.description = emCriacao
                ? 'A descrição é obrigatória.'
                : 'A descrição não pode ser vazia.'
        } else if (descricaoLimpa.length > 200) {
            novosErros.description = 'Use no máximo 200 caracteres.'
        }

        setErros(novosErros)

        const primeiroCampoInvalido = Object.keys(novosErros)[0]
        if (primeiroCampoInvalido) {
            document.getElementById(`${id}-${primeiroCampoInvalido}`)?.focus()
            return
        }

        if (emCriacao) {
            onCreate?.({
                name: nomeLimpo,
                description: descricaoLimpa,
            })
            return
        }

        if (category) {
            onSave?.(category.id, {
                name: nomeLimpo,
                description: descricaoLimpa,
                status: statusAtual,
            })
        }
    }

    const tituloPainel = emCriacao
        ? '// Nova categoria'
        : emEdicao
          ? '// Editar categoria'
          : '// Visualizar categoria'

    const endpointPainel = emCriacao
        ? 'POST /categories'
        : emEdicao
          ? `PATCH /categories/${category?.id}`
          : `GET /categories/${category?.id}`

    const conteudo = (
        <>
            <p className="font-mono text-mono-label uppercase text-muted-foreground">
                {tituloPainel}
            </p>

            <FormField id={`${id}-name`} label="Nome" error={erros.name}>
                {(control) => (
                    <Input
                        {...control}
                        name="name"
                        readOnly={!editavel}
                        className={estiloDoCampo}
                        value={name}
                        onChange={
                            editavel
                                ? (event) => {
                                      setName(event.target.value)
                                      limparErro('name')
                                  }
                                : undefined
                        }
                    />
                )}
            </FormField>

            <FormField id={`${id}-description`} label="Descrição" error={erros.description}>
                {(control) => (
                    <Textarea
                        {...control}
                        name="description"
                        readOnly={!editavel}
                        className="bg-card"
                        value={description}
                        onChange={
                            editavel
                                ? (event) => {
                                      setDescription(event.target.value)
                                      limparErro('description')
                                  }
                                : undefined
                        }
                    />
                )}
            </FormField>

            {!emCriacao && (
                <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                        <p id={`${id}-status-label`} className="text-label-md text-foreground">
                            Ativa
                        </p>
                        <p
                            id={`${id}-status-hint`}
                            className="font-mono text-mono-sm text-muted-foreground"
                        >
                            status: {statusAtual}
                        </p>
                    </div>
                    <Switch
                        checked={ativa}
                        disabled={!emEdicao}
                        aria-labelledby={`${id}-status-label`}
                        aria-describedby={`${id}-status-hint`}
                        onCheckedChange={emEdicao ? setAtiva : undefined}
                    />
                </div>
            )}

            {saveError && <p role="alert" className="text-body-sm text-destructive">{saveError}</p>}

            {editavel && (
                <Button type="submit" className="w-full" disabled={saving}>
                    <Check aria-hidden="true" className="size-4" />
                    {saving ? 'Salvando…' : 'Salvar'}
                </Button>
            )}

            <p className="font-mono text-mono-sm text-muted-foreground">{endpointPainel}</p>
        </>
    )

    return (
        <Card className="gap-5 rounded-xl border border-border p-6 ring-0">
            {editavel ? (
                <form
                    aria-label={emCriacao ? 'Nova categoria' : 'Editar categoria'}
                    noValidate
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                >
                    {conteudo}
                </form>
            ) : (
                <div className="flex flex-col gap-5">{conteudo}</div>
            )}
        </Card>
    )
}
