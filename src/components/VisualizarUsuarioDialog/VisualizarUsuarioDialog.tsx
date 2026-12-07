import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Button } from '@/components/ui/button'
import {
    Dialog, DialogBody, DialogClose, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import type { User } from '@/types/user'

interface VisualizarUsuarioDialogProps {
    usuario: User | null
    onClose: () => void
}

const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

export function VisualizarUsuarioDialog({ usuario, onClose }: VisualizarUsuarioDialogProps) {
    if (!usuario) return null

    return (
        <Dialog open onOpenChange={(aberto) => { if (!aberto) onClose() }}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Detalhes do usuário</DialogTitle>
                    <DialogDescription>{usuario.name}</DialogDescription>
                </DialogHeader>
                <DialogBody>
                    <dl className="space-y-3 text-body-md">
                        <div><dt className="text-muted-foreground">ID</dt><dd>{usuario.id}</dd></div>
                        <div><dt className="text-muted-foreground">Nome</dt><dd>{usuario.name}</dd></div>
                        <div><dt className="text-muted-foreground">E-mail</dt><dd className="break-all">{usuario.email}</dd></div>
                        <div><dt className="text-muted-foreground">Perfil</dt><dd>{usuario.profile.name} · <StatusBadge status={usuario.profile.role} /></dd></div>
                        <div><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status={usuario.status} /></dd></div>
                        <div><dt className="text-muted-foreground">Criado em</dt><dd>{formatarData.format(new Date(usuario.createdAt))}</dd></div>
                        <div><dt className="text-muted-foreground">Atualizado em</dt><dd>{formatarData.format(new Date(usuario.updatedAt))}</dd></div>
                    </dl>
                </DialogBody>
                <DialogFooter className="justify-end">
                    <DialogClose render={<Button type="button" variant="outline" />}>Fechar</DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
