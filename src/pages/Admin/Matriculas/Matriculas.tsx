import { useId, useState } from 'react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { matriculasMock, nomesAlunosMock, nomesCursosMock } from '@/data/enrollmentsMock'
import { cn, obterIniciais } from '@/lib/utils'
import type { Enrollment, EnrollmentStatus } from '@/types/enrollment'

type FiltrosMatriculas = {
    courseId: number | 'all'
    status: EnrollmentStatus | 'all'
}

const ITENS_POR_PAGINA = 6
const filtrosIniciais: FiltrosMatriculas = { courseId: 'all', status: 'all' }
const statusDisponiveis: EnrollmentStatus[] = ['ACTIVE', 'COMPLETED', 'CANCELLED']
const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })

const colunasMatriculas: readonly ColunaDataTable<Enrollment>[] = [
    {
        id: 'aluno',
        cabecalho: 'Aluno',
        renderizar: ({ userId }) => {
            const nome = nomesAlunosMock[userId] ?? `Aluno ${userId}`

            return (
                <div className="flex items-center gap-3">
                    <Avatar className="rounded-lg after:hidden" aria-hidden="true">
                        <AvatarFallback className="rounded-lg bg-chart-3 text-label-sm text-accent-foreground">
                            {obterIniciais(nome)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-label-md">{nome}</span>
                        <span className="font-mono text-mono-sm text-muted-foreground">
                            ID {userId}
                        </span>
                    </div>
                </div>
            )
        },
    },
    {
        id: 'curso',
        cabecalho: 'Curso',
        renderizar: ({ courseId }) => nomesCursosMock[courseId] ?? `Curso ${courseId}`,
    },
    {
        id: 'status',
        cabecalho: 'Status',
        renderizar: ({ status }) => <StatusBadge status={status} />,
    },
    {
        id: 'progresso',
        cabecalho: 'Progresso',
        renderizar: ({ progress, status }) => (
            <div className="flex items-center gap-2">
                <progress
                    aria-label="Progresso da matrícula"
                    value={progress}
                    max={100}
                    className={cn(
                        'h-1.5 w-24 appearance-none overflow-hidden rounded-full bg-muted',
                        '[&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-current',
                        '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-current',
                        status === 'COMPLETED' ? 'text-success-text' : 'text-primary',
                    )}
                />
                <span className="text-body-sm">{progress}%</span>
            </div>
        ),
    },
    {
        id: 'criacao',
        cabecalho: 'Criada em',
        renderizar: ({ createdAt }) => (
            <time dateTime={createdAt} className="font-mono text-mono-sm">
                {formatarData.format(new Date(createdAt))}
            </time>
        ),
    },
]

export const Matriculas = () => {
    const filtroId = useId()
    const [filtros, setFiltros] = useState(filtrosIniciais)
    const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciais)
    const [paginaAtual, setPaginaAtual] = useState(1)
    const matriculasFiltradas = matriculasMock.filter(({ courseId, status }) => (
        (filtrosAplicados.courseId === 'all' || filtrosAplicados.courseId === courseId) &&
        (filtrosAplicados.status === 'all' || filtrosAplicados.status === status)
    ))
    const totalPaginas = Math.max(1, Math.ceil(matriculasFiltradas.length / ITENS_POR_PAGINA))
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA

    function aplicarFiltros() {
        setFiltrosAplicados(filtros)
        setPaginaAtual(1)
    }

    return (
        <>
            <PageHeader
                titulo="Matrículas"
                descricao="Matricule alunos, atualize status e progresso ou cancele matrículas."
            />

            <FilterBar ariaLabel="Filtros de matrículas" onFilter={aplicarFiltros}>
                <div>
                    <label className="sr-only" htmlFor={`${filtroId}-curso`}>Curso</label>
                    <Select<FiltrosMatriculas['courseId']>
                        value={filtros.courseId}
                        onValueChange={(courseId) =>
                            setFiltros((atual) => ({ ...atual, courseId: courseId ?? 'all' }))
                        }
                    >
                        <SelectTrigger id={`${filtroId}-curso`} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>
                                {(value) => `Curso: ${typeof value === 'number' ? nomesCursosMock[value] ?? value : 'todos'}`}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os cursos</SelectItem>
                            {Object.entries(nomesCursosMock).map(([id, nome]) => (
                                <SelectItem key={id} value={Number(id)}>{nome}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <label className="sr-only" htmlFor={`${filtroId}-status`}>Status</label>
                    <Select<FiltrosMatriculas['status']>
                        value={filtros.status}
                        onValueChange={(status) =>
                            setFiltros((atual) => ({ ...atual, status: status ?? 'all' }))
                        }
                    >
                        <SelectTrigger id={`${filtroId}-status`} className="h-11 bg-card px-4 text-body-md">
                            <SelectValue>
                                {(value) => `Status: ${value === 'all' || !value ? 'todos' : value}`}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os status</SelectItem>
                            {statusDisponiveis.map((status) => (
                                <SelectItem key={status} value={status}>{status}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </FilterBar>

            <DataTable
                colunas={colunasMatriculas}
                dados={matriculasFiltradas.slice(inicio, inicio + ITENS_POR_PAGINA)}
                obterChave={(matricula) => matricula.id}
                mensagemVazia="Nenhuma matrícula encontrada."
                paginacao={{ paginaAtual, totalPaginas, onMudarPagina: setPaginaAtual }}
            />
        </>
    )
}
