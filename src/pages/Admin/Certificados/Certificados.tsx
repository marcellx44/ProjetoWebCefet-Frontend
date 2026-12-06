import { useEffect, useId, useState, type SubmitEvent } from 'react'
import { isAxiosError } from 'axios'
import { Award, CircleAlert } from 'lucide-react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FormField } from '@/components/FormField/FormField'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { certificateService } from '@/services/certificateService'
import type { Certificate, PaginatedCertificates } from '@/types/certificate'

const LIMITE = 10
const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
const cursosVazios = new Map<number, string>()

const criarColunas = (
    alunos: ReadonlyMap<number, string>,
    cursos: ReadonlyMap<number, string>,
): ColunaDataTable<Certificate>[] => [
    { id: 'codigo', cabecalho: 'Código', classeCelula: 'font-mono', renderizar: ({ code }) => code },
    { id: 'aluno', cabecalho: 'Aluno', renderizar: ({ userId }) => alunos.get(userId) ?? `Aluno ${userId}` },
    { id: 'curso', cabecalho: 'Curso', renderizar: ({ courseId }) => cursos.get(courseId) ?? `Curso ${courseId}` },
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
    const accessToken = getAuthSession()?.tokens.accessToken
    const [pagina, setPagina] = useState(1)
    const [lista, setLista] = useState<PaginatedCertificates>()
    const [alunos, setAlunos] = useState(new Map<number, string>())
    const [cursos, setCursos] = useState<Map<number, string>>()
    const [erroLista, setErroLista] = useState('')
    const [erroCursos, setErroCursos] = useState('')
    const [atualizacao, setAtualizacao] = useState(0)
    const [curso, setCurso] = useState<number | null>(null)
    const [emitindo, setEmitindo] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState<{ titulo: string; mensagem: string }>()

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        const { signal } = controller
        certificateService.list(pagina, LIMITE, signal)
            .then(async (resposta) => {
                if (signal.aborted) return
                setLista(resposta)
                const nomes = await certificateService.listStudentNames(resposta.data.map(({ userId }) => userId), signal)
                if (!signal.aborted) setAlunos(nomes)
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) setErroLista(getAuthErrorMessage(falha, 'Não foi possível listar os certificados.'))
            })
        return () => controller.abort()
    }, [accessToken, pagina, atualizacao])

    useEffect(() => {
        if (!accessToken) return

        const controller = new AbortController()
        const { signal } = controller
        certificateService.listCourses(signal)
            .then((itens) => {
                if (!signal.aborted) setCursos(itens)
            })
            .catch((falha: unknown) => {
                if (!signal.aborted) setErroCursos(getAuthErrorMessage(falha, 'Não foi possível carregar os cursos.'))
            })
        return () => controller.abort()
    }, [accessToken])

    async function emitir(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!accessToken || emitindo) return

        const userId = Number(new FormData(event.currentTarget).get('userId'))
        setMensagem('')
        setErro(undefined)
        if (!Number.isSafeInteger(userId) || userId < 1 || curso === null) {
            setErro({ titulo: 'Dados inválidos', mensagem: 'Informe um ID de aluno válido e selecione um curso.' })
            return
        }

        setEmitindo(true)
        try {
            const certificado = await certificateService.create({ userId, courseId: curso })
            setMensagem(`Certificado ${certificado.code} emitido.`)
            setLista(undefined)
            setErroLista('')
            setPagina(1)
            setAtualizacao((valor) => valor + 1)
        } catch (falha) {
            const status = isAxiosError(falha) ? falha.response?.status : undefined
            setErro({
                titulo: status ? String(status) : 'Erro de emissão',
                mensagem: getAuthErrorMessage(falha, 'Não foi possível emitir o certificado.'),
            })
        } finally {
            setEmitindo(false)
        }
    }

    return (
        <>
            <PageHeader rota="// Admin · Certificados" titulo="Certificados" descricao="Somente o administrador emite certificados." />
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
                <DataTable
                    colunas={criarColunas(alunos, cursos ?? cursosVazios)}
                    dados={lista?.data ?? []}
                    obterChave={({ id }) => id}
                    mensagemVazia={!accessToken
                        ? 'Entre na sua conta para consultar os certificados.'
                        : erroLista || (lista ? 'Nenhum certificado encontrado.' : 'Carregando certificados…')}
                    paginacao={lista && {
                        paginaAtual: lista.meta.page,
                        totalPaginas: lista.meta.totalPages,
                        onMudarPagina: (proxima) => {
                            if (proxima === pagina) return
                            setLista(undefined)
                            setErroLista('')
                            setPagina(proxima)
                        },
                    }}
                />
                <form onSubmit={emitir} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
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
                                            if (!accessToken || erroCursos) return 'Cursos indisponíveis'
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
                    <Button type="submit" variant="highlight" disabled={!accessToken || !cursos?.size || emitindo}>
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
