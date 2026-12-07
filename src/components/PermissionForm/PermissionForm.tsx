import { useId, useState, type SubmitEvent } from 'react'
import { Check } from 'lucide-react'
import { FormField } from '@/components/FormField/FormField'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PERMISSION_RESOURCES, type CreatePermissionPayload, type Permission, type PermissionResource } from '@/types/permission'

export type PermissionFormErrors = Partial<Record<keyof CreatePermissionPayload | 'form', string>>

interface PermissionFormProps {
    permissao: Permission | null
    disabled: boolean
    saving: boolean
    onCancel: () => void
    onSubmit: (dados: CreatePermissionPayload) => Promise<PermissionFormErrors | void>
}

const opcoes = PERMISSION_RESOURCES.map((value) => ({ value, label: value }))
const estiloCampo = 'h-11 rounded-md bg-card px-4 text-body-md md:text-body-md'

export function PermissionForm({ permissao, disabled, saving, onCancel, onSubmit }: PermissionFormProps) {
    const id = useId()
    const [name, setName] = useState(permissao?.name ?? '')
    const [resource, setResource] = useState<PermissionResource | null>(permissao?.resource ?? null)
    const [description, setDescription] = useState(permissao?.description ?? '')
    const [erros, setErros] = useState<PermissionFormErrors>({})
    const titulo = permissao ? 'Editar permissão' : 'Nova permissão'
    const semAlteracoes = !!permissao && name.trim() === permissao.name
        && resource === permissao.resource && description.trim() === permissao.description

    function limparErro(campo: keyof CreatePermissionPayload) {
        setErros((atuais) => ({ ...atuais, [campo]: undefined }))
    }

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (disabled || saving || semAlteracoes) return
        const nome = name.trim(), descricao = description.trim()
        const novosErros: PermissionFormErrors = {}
        if (!nome) novosErros.name = 'O nome é obrigatório.'
        else if (nome.length > 150) novosErros.name = 'Use no máximo 150 caracteres.'
        else if (nome !== permissao?.name && !/^[a-z][a-z0-9_-]*:[a-z][a-z0-9_-]*$/.test(nome)) {
            novosErros.name = 'Use o formato recurso:ação (ex: courses:create).'
        }
        if (!resource) novosErros.resource = 'Selecione um recurso.'
        if (!descricao) novosErros.description = 'A descrição é obrigatória.'
        else if (descricao.length > 300) novosErros.description = 'Use no máximo 300 caracteres.'
        setErros(novosErros)
        const campoInvalido = Object.keys(novosErros)[0]
        if (campoInvalido || !resource) {
            document.getElementById(`${id}-${campoInvalido}`)?.focus()
            return
        }
        const falha = await onSubmit({ name: nome, resource, description: descricao })
        if (falha) setErros(falha)
    }

    return (
        <Card className="gap-5 rounded-xl border border-border p-6 ring-0">
            <form aria-label={titulo} noValidate onSubmit={salvar} className="flex flex-col gap-5">
                <p className="font-mono text-mono-label uppercase text-muted-foreground">{titulo}</p>
                <FormField id={`${id}-name`} label="Nome" hint="Formato recurso:ação · único" error={erros.name}>
                    {(control) => (
                        <Input {...control} name="name" disabled={disabled} autoFocus={!!permissao}
                            placeholder="certificates:revoke" className={estiloCampo} value={name}
                            onChange={(event) => { setName(event.target.value); limparErro('name') }} />
                    )}
                </FormField>
                <FormField id={`${id}-resource`} label="Recurso" error={erros.resource}>
                    {(control) => (
                        <Select<PermissionResource> name="resource" disabled={disabled} value={resource} items={opcoes}
                            onValueChange={(value) => { setResource(value); limparErro('resource') }}>
                            <SelectTrigger {...control} className={`${estiloCampo} aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20`}>
                                <SelectValue placeholder="Selecione um recurso" />
                            </SelectTrigger>
                            <SelectContent>
                                {opcoes.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    )}
                </FormField>
                <FormField id={`${id}-description`} label="Descrição" error={erros.description}>
                    {(control) => (
                        <Textarea {...control} name="description" disabled={disabled} placeholder="Revogar certificados emitidos"
                            className="bg-card" value={description}
                            onChange={(event) => { setDescription(event.target.value); limparErro('description') }} />
                    )}
                </FormField>
                {erros.form && <p role="alert" className="text-body-sm text-destructive">{erros.form}</p>}
                <Button type="submit" className="w-full" disabled={disabled || semAlteracoes}>
                    <Check aria-hidden="true" className="size-4" />
                    {saving ? 'Salvando…' : permissao ? 'Salvar alterações' : 'Criar permissão'}
                </Button>
                {permissao && <Button type="button" variant="outline" disabled={disabled} onClick={onCancel}>Cancelar edição</Button>}
                <p className="font-mono text-mono-sm text-muted-foreground">
                    {permissao ? `PATCH /permissions/${permissao.id}` : 'POST /permissions'}
                </p>
            </form>
        </Card>
    )
}
