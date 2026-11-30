import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { ProfileRole } from '@/types/profile'
import type { User } from '@/types/user'

interface UsersTableProps {
  users: readonly User[]
  onView?: (user: User) => void
  onEdit?: (user: User) => void
  onDelete?: (user: User) => void
}

const varianteDoPerfil: Record<ProfileRole, 'default' | 'secondary' | 'outline'> = {
  ADMIN: 'default',
  INSTRUCTOR: 'secondary',
  STUDENT: 'outline',
}

const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/)
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase()
}

export function UsersTable({ users, onView, onEdit, onDelete }: UsersTableProps) {
  const actions = [
    { label: 'Visualizar', icon: Eye, onAction: onView, destructive: false },
    { label: 'Editar', icon: Pencil, onAction: onEdit, destructive: false },
    { label: 'Excluir', icon: Trash2, onAction: onDelete, destructive: true },
  ]

  return (
    <TooltipProvider>
      <Table aria-label="Usuários">
        <TableHeader>
          <TableRow>
            <TableHead>Usuário</TableHead>
            <TableHead>Perfil</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Criado em</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <p className="py-6 text-center text-body-md text-muted-foreground">
                  Nenhum usuário encontrado com esses filtros.
                </p>
              </TableCell>
            </TableRow>
          ) : users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <Avatar className="rounded-md after:hidden">
                    <AvatarFallback className="rounded-md bg-chart-3 text-label-sm text-accent-foreground">
                      {iniciais(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-label-md text-foreground">{user.name}</p>
                    <p className="font-mono text-mono-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={varianteDoPerfil[user.profile.role]}>
                  {user.profile.role === 'ADMIN' && (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
                  )}
                  {user.profile.role}
                </Badge>
              </TableCell>
              <TableCell>
                {user.status === 'ACTIVE' ? (
                  <Badge variant="success">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                    ACTIVE
                  </Badge>
                ) : (
                  <Badge variant="outline">INACTIVE</Badge>
                )}
              </TableCell>
              <TableCell className="font-mono text-mono-sm text-foreground">
                {formatarData.format(new Date(user.createdAt))}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  {actions.map(({ label, icon: Icon, onAction, destructive }) => (
                    <Tooltip key={label}>
                      <TooltipTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`${label} usuário ${user.name}`}
                            disabled={!onAction}
                            onClick={() => onAction?.(user)}
                          />
                        }
                      >
                        <Icon
                          aria-hidden="true"
                          className={destructive ? 'size-4 text-destructive' : 'size-4 text-muted-foreground'}
                        />
                      </TooltipTrigger>
                      <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TooltipProvider>
  )
}
