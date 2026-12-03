import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Kbd } from '@/components/ui/kbd'

interface ConfirmarAcaoMatriculaDialogProps {
    titulo: string
    descricao: string
    rotuloConfirmacao: string
    operando?: boolean
    erro?: string
    onVoltar: () => void
    onConfirmar: () => void
}

export function ConfirmarAcaoMatriculaDialog({
    titulo, descricao, rotuloConfirmacao, operando = false, erro, onVoltar, onConfirmar,
}: ConfirmarAcaoMatriculaDialogProps) {
    return (
        <Dialog open onOpenChange={(aberto) => {
            if (!aberto && !operando) onVoltar()
        }}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{titulo}</DialogTitle>
                    <DialogDescription>{descricao}</DialogDescription>
                    {erro && <p role="alert" className="text-body-sm text-destructive">{erro}</p>}
                </DialogHeader>
                <DialogFooter className="justify-end">
                    <Kbd className="mr-auto" aria-hidden="true">Esc</Kbd>
                    <DialogClose render={<Button type="button" variant="outline" disabled={operando} />}>
                        Voltar
                    </DialogClose>
                    <Button type="button" variant="destructive-solid" disabled={operando} onClick={onConfirmar}>
                        {rotuloConfirmacao}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
