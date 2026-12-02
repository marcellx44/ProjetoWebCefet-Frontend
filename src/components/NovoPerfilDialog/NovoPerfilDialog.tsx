import { useId, useState, type SubmitEvent } from 'react'
import { FormField } from '@/components/FormField/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Kbd } from '@/components/ui/kbd'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import type { ProfileRole } from '@/types/profile'

export interface NovoPerfilValues {
  name: string
  role: ProfileRole
  description: string
}

interface NovoPerfilDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: NovoPerfilValues) => void
}

type Campo = 'name' | 'role'
type ErrosDosCampos = Partial<Record<Campo, string>>

export function NovoPerfilDialog({ open, onOpenChange, onSubmit }: NovoPerfilDialogProps) {
  const id = useId()
  const [name, setName] = useState('')
  const [role, setRole] = useState<ProfileRole>('INSTRUCTOR')
  const [description, setDescription] = useState('')
  const [erros, setErros] = useState<ErrosDosCampos>({})

  function handleOpenChange(aberto: boolean) {
    if (aberto) {
      setName('')
      setRole('INSTRUCTOR')
      setDescription('')
      setErros({})
    }
    onOpenChange(aberto)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const nomeLimpo = name.trim()
    const novosErros: ErrosDosCampos = {}
    if (!nomeLimpo) novosErros.name = 'O nome do perfil é obrigatório.'
    else if (nomeLimpo.length > 100) novosErros.name = 'Use no máximo 100 caracteres.'
    setErros(novosErros)

    if (Object.keys(novosErros).length > 0) {
      document.getElementById(`${id}-name`)?.focus()
      return
    }

    onSubmit({ name: nomeLimpo, role, description: description.trim() })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[360px] rounded-lg">
        <DialogHeader className="gap-1 px-4 pt-4 pb-0">
          <p className="font-mono text-mono-sm whitespace-pre text-muted-foreground">POST /profiles  →  201 · requer profiles:create</p>
          <DialogTitle className="text-h4">Novo perfil</DialogTitle>
          <DialogDescription className="text-body-sm">
            Crie o perfil e depois defina as permissões na tela de permissões do perfil.
          </DialogDescription>
        </DialogHeader>

        <form aria-label="Novo perfil" noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <DialogBody className="gap-3 px-4 pt-3 pb-4">
            <FormField id={`${id}-name`} label="Nome do perfil" error={erros.name}>
              {(control) => (
                <Input
                  {...control}
                  name="name"
                  autoComplete="off"
                  maxLength={100}
                  placeholder="Coordenador Pedagógico"
                  className="h-8 rounded-md bg-card px-2.5 text-body-sm"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setErros((atuais) => ({ ...atuais, name: undefined }))
                  }}
                />
              )}
            </FormField>

            <FormField id={`${id}-role`} label="Papel (role)" error={erros.role}>
              {(control) => (
                <Select<ProfileRole>
                  value={role}
                  onValueChange={(value) => {
                    if (value) setRole(value)
                  }}
                  items={[
                    { value: 'ADMIN', label: 'ADMIN' },
                    { value: 'INSTRUCTOR', label: 'INSTRUCTOR' },
                    { value: 'STUDENT', label: 'STUDENT' },
                  ]}
                >
                  <SelectTrigger {...control} className="h-8 rounded-md px-2.5 text-body-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">ADMIN</SelectItem>
                    <SelectItem value="INSTRUCTOR">INSTRUCTOR</SelectItem>
                    <SelectItem value="STUDENT">STUDENT</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>
            <p className="-mt-2 font-mono text-mono-label text-muted-foreground">ADMIN · INSTRUCTOR · STUDENT</p>

            <FormField id={`${id}-description`} label="Descrição">
              {(control) => (
                <Textarea
                  {...control}
                  name="description"
                  rows={3}
                  maxLength={500}
                  placeholder="Descreva a finalidade deste perfil."
                  className="min-h-15 rounded-md bg-card px-2.5 py-2 text-body-sm"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              )}
            </FormField>
          </DialogBody>

          <DialogFooter className="px-4 py-3">
            <Kbd>esc</Kbd>
            <div className="flex-1" />
            <DialogClose
              render={<Button type="button" variant="outline" className="h-9 min-w-20 rounded-md px-4 text-label-sm" />}
            >
              Cancelar
            </DialogClose>
            <Button type="submit" className="h-9 min-w-20 rounded-md px-4 text-label-sm">
              Criar perfil
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
