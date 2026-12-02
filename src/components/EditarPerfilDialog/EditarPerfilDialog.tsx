import { useEffect, useId, useState, type SubmitEvent } from 'react'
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { Profile, ProfileRole } from '@/types/profile'

export interface EditarPerfilValues {
  name: string
  role: ProfileRole
  description: string
  status: Profile['status']
}

interface EditarPerfilDialogProps {
  open: boolean
  profile: Profile | null
  onOpenChange: (open: boolean) => void
  onSubmit: (profileId: number, values: EditarPerfilValues) => void
}

export function EditarPerfilDialog({ open, profile, onOpenChange, onSubmit }: EditarPerfilDialogProps) {
  const id = useId()
  const [name, setName] = useState(profile?.name ?? '')
  const [role, setRole] = useState<ProfileRole>(profile?.role ?? 'INSTRUCTOR')
  const [description, setDescription] = useState(profile?.description ?? '')
  const [ativo, setAtivo] = useState(profile?.status === 'ACTIVE')
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!open || !profile) return
    setName(profile.name)
    setRole(profile.role)
    setDescription(profile.description)
    setAtivo(profile.status === 'ACTIVE')
    setErro('')
  }, [open, profile])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const nomeLimpo = name.trim()
    if (!nomeLimpo) {
      setErro('O nome do perfil é obrigatório.')
      document.getElementById(`${id}-name`)?.focus()
      return
    }
    if (!profile) return

    onSubmit(profile.id, {
      name: nomeLimpo,
      role,
      description: description.trim(),
      status: ativo ? 'ACTIVE' : 'INACTIVE',
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[360px] rounded-lg">
        <DialogHeader className="gap-1 px-4 pt-4 pb-0">
          <p className="font-mono text-mono-sm whitespace-pre text-muted-foreground">
            PATCH /profiles/{profile?.id ?? ':id'}  →  200 · requer profiles:update
          </p>
          <DialogTitle className="text-h4">Editar perfil</DialogTitle>
          <DialogDescription className="text-body-sm">
            Altere nome, papel, descrição e status. As permissões ficam na tela de permissões do perfil.
          </DialogDescription>
        </DialogHeader>

        <form aria-label="Editar perfil" noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <DialogBody className="gap-3 px-4 pt-3 pb-4">
            <FormField id={`${id}-name`} label="Nome do perfil" error={erro}>
              {(control) => (
                <Input
                  {...control}
                  name="name"
                  autoComplete="off"
                  maxLength={100}
                  className="h-8 rounded-md bg-card px-2.5 text-body-sm"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setErro('')
                  }}
                />
              )}
            </FormField>

            <FormField id={`${id}-role`} label="Papel (role)">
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

            <FormField id={`${id}-description`} label="Descrição">
              {(control) => (
                <Textarea
                  {...control}
                  name="description"
                  rows={3}
                  maxLength={500}
                  className="min-h-15 rounded-md bg-card px-2.5 py-2 text-body-sm"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              )}
            </FormField>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p id={`${id}-status-label`} className="text-label-md">Perfil ativo</p>
                <p id={`${id}-status-hint`} className="text-body-sm text-muted-foreground">
                  status: {ativo ? 'ACTIVE' : 'INACTIVE'} · perfis inativos não podem ser atribuídos
                </p>
              </div>
              <Switch
                checked={ativo}
                aria-labelledby={`${id}-status-label`}
                aria-describedby={`${id}-status-hint`}
                onCheckedChange={setAtivo}
              />
            </div>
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
              Salvar alterações
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
