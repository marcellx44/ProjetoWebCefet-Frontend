import { useId, useState, type SubmitEvent } from 'react'
import { Award, CircleAlert } from 'lucide-react'
import { FormField } from '@/components/FormField/FormField'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CreateCertificatePayload } from '@/types/certificate'

export interface CertificateFormError { titulo: string; mensagem: string }

interface CertificateFormProps {
    cursos?: ReadonlyMap<number, string>
    erroCursos: string
    disabled: boolean
    emitindo: boolean
    mensagem: string
    onSubmit: (dados: CreateCertificatePayload) => Promise<CertificateFormError | void>
}

export function CertificateForm({ cursos, erroCursos, disabled, emitindo, mensagem, onSubmit }: CertificateFormProps) {
    const id = useId()
    const [curso, setCurso] = useState<number | null>(null)
    const [erro, setErro] = useState<CertificateFormError>()

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (disabled || emitindo) return
        const userId = Number(new FormData(event.currentTarget).get('userId'))
        setErro(undefined)
        if (!Number.isSafeInteger(userId) || userId < 1 || curso === null) {
            setErro({ titulo: 'Dados inválidos', mensagem: 'Informe um ID de aluno válido e selecione um curso.' })
            return
        }
        setErro(await onSubmit({ userId, courseId: curso }) || undefined)
    }

    return (
        <form onSubmit={salvar} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
            <h2 className="font-mono text-mono-label uppercase text-muted-foreground">Emitir certificado</h2>
            <FormField id={`${id}-aluno`} label="ID do aluno (userId)">
                {(control) => <Input {...control} name="userId" type="number" min={1} step={1} required disabled={emitindo} />}
            </FormField>
            <FormField id={`${id}-curso`} label="Curso (courseId)" error={erroCursos}>
                {(control) => (
                    <Select<number> value={curso} onValueChange={setCurso} disabled={!cursos?.size || emitindo}>
                        <SelectTrigger {...control} className="w-full">
                            <SelectValue>
                                {(valor) => {
                                    if (typeof valor === 'number') return cursos?.get(valor)
                                    if (disabled || erroCursos) return 'Cursos indisponíveis'
                                    if (!cursos) return 'Carregando cursos…'
                                    return cursos.size ? 'Selecione um curso' : 'Nenhum curso disponível'
                                }}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {Array.from(cursos ?? [], ([cursoId, nome]) => (
                                <SelectItem key={cursoId} value={cursoId}>{nome}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </FormField>
            <Button type="submit" variant="highlight" disabled={disabled || !cursos?.size || emitindo}>
                <Award aria-hidden="true" />
                {emitindo ? 'Emitindo…' : 'Emitir certificado'}
            </Button>
            <Alert variant="warning">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Regras</AlertTitle>
                <AlertDescription>Matrícula concluída com 100% de progresso e aprovação na avaliação final, quando houver.</AlertDescription>
            </Alert>
            {erro && (
                <Alert variant="destructive" role="alert">
                    <CircleAlert aria-hidden="true" />
                    <AlertTitle>{erro.titulo}</AlertTitle>
                    <AlertDescription>{erro.mensagem}</AlertDescription>
                </Alert>
            )}
            <p role="status" className="text-body-sm empty:hidden">{!erro && mensagem}</p>
        </form>
    )
}
