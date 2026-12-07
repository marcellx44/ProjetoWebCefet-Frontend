import { useId } from 'react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CertificateForm } from '@/components/CertificateForm/CertificateForm'
import { useCertificados, type FiltrosCertificados } from '@/hooks/useCertificados'
import type { Certificate } from '@/types/certificate'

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
    const {
        accessToken, lista, alunos, cursos, erroLista, erroCursos, emitindo, mensagem,
        filtros, setFiltros, aplicarFiltros, mudarPagina, emitir,
    } = useCertificados()

    return (
        <>
            <PageHeader rota="// Admin · Certificados" titulo="Certificados" descricao="Somente o administrador emite certificados." />
            <FilterBar ariaLabel="Filtros de certificados" onFilter={aplicarFiltros}>
                <div>
                    <label className="sr-only" htmlFor={`${id}-filtro-aluno`}>ID do aluno</label>
                    <Input
                        id={`${id}-filtro-aluno`}
                        type="number"
                        min={1}
                        max={Number.MAX_SAFE_INTEGER}
                        step={1}
                        placeholder="ID do aluno"
                        value={filtros.userId}
                        onChange={(event) => setFiltros({ ...filtros, userId: event.target.value })}
                        className="h-11 bg-card px-4 text-body-md"
                    />
                </div>
                <div>
                    <label className="sr-only" htmlFor={`${id}-filtro-curso`}>Curso</label>
                    <Select<FiltrosCertificados['courseId']>
                        value={filtros.courseId}
                        disabled={!cursos?.size}
                        onValueChange={(courseId) => setFiltros({ ...filtros, courseId: courseId ?? 'all' })}
                    >
                        <SelectTrigger id={`${id}-filtro-curso`} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>{(valor) => `Curso: ${typeof valor === 'number' ? cursos?.get(valor) : 'todos'}`}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">todos</SelectItem>
                            {Array.from(cursos ?? [], ([cursoId, nome]) => (
                                <SelectItem key={cursoId} value={cursoId}>{nome}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <label className="sr-only" htmlFor={`${id}-filtro-status`}>Status</label>
                    <Select<FiltrosCertificados['status']>
                        value={filtros.status}
                        onValueChange={(status) => setFiltros({ ...filtros, status: status ?? 'all' })}
                    >
                        <SelectTrigger id={`${id}-filtro-status`} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>{(status) => `Status: ${status === 'all' || !status ? 'todos' : status}`}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">todos</SelectItem>
                            <SelectItem value="VALID">VALID</SelectItem>
                            <SelectItem value="REVOKED">REVOKED</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </FilterBar>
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
                        onMudarPagina: mudarPagina,
                    }}
                />
                <CertificateForm
                    cursos={cursos}
                    erroCursos={erroCursos}
                    disabled={!accessToken}
                    emitindo={emitindo}
                    mensagem={mensagem}
                    onSubmit={emitir}
                />
            </div>
        </>
    )
}
