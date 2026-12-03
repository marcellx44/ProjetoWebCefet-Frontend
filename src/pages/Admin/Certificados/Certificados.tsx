import { useEffect, useId, useState, type SubmitEvent } from 'react'
import { Award, CircleAlert } from 'lucide-react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FormField } from '@/components/FormField/FormField'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { alunosCertificados, cursosCertificados, criarServicoCertificados, ErroCertificado } from '@/services/certificateService'
import type { Certificate } from '@/types/certificate'

const LIMITE = 10
const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

const colunas: ColunaDataTable<Certificate>[] = [
    { id: 'codigo', cabecalho: 'Código', classeCelula: 'font-mono', renderizar: ({ code }) => code },
    { id: 'aluno', cabecalho: 'Aluno', renderizar: ({ userId }) => alunosCertificados.get(userId) ?? `Aluno ${userId}` },
    { id: 'curso', cabecalho: 'Curso', renderizar: ({ courseId }) => cursosCertificados.get(courseId) ?? `Curso ${courseId}` },
    {
        id: 'emissao',
        cabecalho: 'Emitido em',
        classeCelula: 'font-mono',
        renderizar: ({ issuedAt }) => <time dateTime={issuedAt}>{formatarData.format(new Date(issuedAt))}</time>,
    },
    { id: 'status', cabecalho: 'Status', renderizar: ({ status }) => <StatusBadge status={status} /> },
]

export function CertificadosAdmin() {
    const id = useId()
    const [servico] = useState(criarServicoCertificados)
    const [pagina, setPagina] = useState(1)
    const [lista, setLista] = useState<Awaited<ReturnType<typeof servico.listar>>>()
    const [erroLista, setErroLista] = useState('')
    const [atualizacao, setAtualizacao] = useState(0)
    const [curso, setCurso] = useState<number | null>(null)
    const [emitindo, setEmitindo] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState<{ titulo: string; mensagem: string }>()

    useEffect(() => {
        let ativo = true
        servico.listar({ page: pagina, limit: LIMITE })
            .then((resposta) => {
                if (ativo) setLista(resposta)
            })
            .catch(() => {
                if (ativo) setErroLista('Não foi possível listar os certificados.')
            })
        return () => { ativo = false }
    }, [servico, pagina, atualizacao])

    async function emitir(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (emitindo) return

        const userId = Number(new FormData(event.currentTarget).get('userId'))
        setMensagem('')
        setErro(undefined)
        if (!Number.isSafeInteger(userId) || userId < 1 || curso === null) {
            setErro({ titulo: 'Dados inválidos', mensagem: 'Informe um ID de aluno válido e selecione um curso.' })
            return
        }

        setEmitindo(true)
        try {
            const certificado = await servico.emitir({ userId, courseId: curso })
            setMensagem(`Certificado ${certificado.code} emitido.`)
            setErroLista('')
            setPagina(1)
            setAtualizacao((valor) => valor + 1)
        } catch (falha) {
            setErro(falha instanceof ErroCertificado
                ? { titulo: String(falha.status), mensagem: falha.message }
                : { titulo: 'Erro de emissão', mensagem: 'Não foi possível emitir o certificado.' })
        } finally {
            setEmitindo(false)
        }
    }

    return (
        <>
            <PageHeader rota="// Admin · Certificados" titulo="Certificados" descricao="Somente o administrador emite certificados." />
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
                <DataTable
                    colunas={colunas}
                    dados={lista?.data ?? []}
                    obterChave={({ id }) => id}
                    mensagemVazia={erroLista || (lista ? 'Nenhum certificado encontrado.' : 'Carregando certificados…')}
                    paginacao={{
                        paginaAtual: lista?.meta.page ?? 1,
                        totalPaginas: lista?.meta.totalPages ?? 1,
                        onMudarPagina: (proxima) => {
                            setErroLista('')
                            setPagina(proxima)
                        },
                    }}
                />
                <form onSubmit={emitir} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
                    <h2 className="font-mono text-mono-label uppercase text-muted-foreground">Emitir certificado</h2>
                    <FormField id={`${id}-aluno`} label="ID do aluno (userId)">
                        {(control) => <Input {...control} name="userId" type="number" min={1} step={1} required />}
                    </FormField>
                    <FormField id={`${id}-curso`} label="Curso (courseId)">
                        {(control) => (
                            <Select<number> value={curso} onValueChange={setCurso}>
                                <SelectTrigger {...control} className="w-full">
                                    <SelectValue>{(valor) => typeof valor === 'number' ? cursosCertificados.get(valor) : 'Selecione um curso'}</SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {Array.from(cursosCertificados, ([cursoId, nome]) => (
                                        <SelectItem key={cursoId} value={cursoId}>{nome}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </FormField>
                    <Button type="submit" variant="highlight" disabled={emitindo}>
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
                    <p role="status" className="text-body-sm empty:hidden">{mensagem}</p>
                </form>
            </div>
        </>
    )
}
