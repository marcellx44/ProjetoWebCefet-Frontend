import { useId, useState, type SubmitEvent } from 'react'
import { Plus } from 'lucide-react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { FilterBar } from '@/components/FilterBar/FilterBar'
import { FormField } from '@/components/FormField/FormField'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
    Dialog, DialogBody, DialogClose, DialogContent, DialogDescription,
    DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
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
const cursos = Object.entries(nomesCursosMock)
const alunos = Object.entries(nomesAlunosMock)

function correspondeAosFiltros({ courseId, status }: Enrollment, filtros: FiltrosMatriculas) {
    return (filtros.courseId === 'all' || filtros.courseId === courseId) &&
        (filtros.status === 'all' || filtros.status === status)
}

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
    const [matriculas, setMatriculas] = useState(matriculasMock)
    const [filtros, setFiltros] = useState(filtrosIniciais)
    const [filtrosAplicados, setFiltrosAplicados] = useState(filtrosIniciais)
    const [paginaAtual, setPaginaAtual] = useState(1)
    const [cadastroAberto, setCadastroAberto] = useState(false)
    const [alunoId, setAlunoId] = useState<number | null>(null)
    const [cursoId, setCursoId] = useState<number | null>(null)
    const [erros, setErros] = useState<{ aluno?: string; curso?: string }>({})
    const [mensagem, setMensagem] = useState('')

    const matriculasFiltradas = matriculas.filter((matricula) =>
        correspondeAosFiltros(matricula, filtrosAplicados),
    )
    const totalPaginas = Math.max(1, Math.ceil(matriculasFiltradas.length / ITENS_POR_PAGINA))
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA

    function aplicarFiltros() {
        setFiltrosAplicados(filtros)
        setPaginaAtual(1)
        setMensagem('')
    }

    function alterarCadastro(aberto: boolean) {
        setCadastroAberto(aberto)
        if (aberto) {
            setAlunoId(null)
            setCursoId(null)
            setErros({})
            setMensagem('')
        }
    }

    function cadastrarMatricula(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        if (alunoId === null || cursoId === null) {
            setErros({
                aluno: alunoId === null ? 'Selecione um aluno.' : undefined,
                curso: cursoId === null ? 'Selecione um curso.' : undefined,
            })
            return
        }

        const jaMatriculado = matriculas.some(({ userId, courseId, status, deletedAt }) =>
            userId === alunoId && courseId === cursoId && deletedAt === null &&
            (status === 'ACTIVE' || status === 'COMPLETED'),
        )
        if (jaMatriculado) {
            setErros({ curso: 'O aluno já tem uma matrícula ativa ou concluída neste curso.' })
            return
        }

        const agora = new Date().toISOString()
        const novaMatricula: Enrollment = {
            id: matriculas.reduce((maior, matricula) => Math.max(maior, matricula.id), 0) + 1,
            userId: alunoId,
            courseId: cursoId,
            status: 'ACTIVE',
            progress: 0,
            createdAt: agora,
            updatedAt: agora,
            deletedAt: null,
        }

        setMatriculas([...matriculas, novaMatricula])
        setCadastroAberto(false)

        if (correspondeAosFiltros(novaMatricula, filtrosAplicados)) {
            setPaginaAtual(Math.ceil((matriculasFiltradas.length + 1) / ITENS_POR_PAGINA))
            setMensagem('Matrícula criada com sucesso.')
        } else {
            setMensagem('Matrícula criada. Para vê-la, ajuste os filtros atuais.')
        }
    }

    return (
        <>
            <Dialog open={cadastroAberto} onOpenChange={alterarCadastro}>
                <PageHeader
                    titulo="Matrículas"
                    descricao="Matricule alunos, atualize status e progresso ou cancele matrículas."
                    acao={
                        <DialogTrigger render={<Button type="button" />}>
                            <Plus aria-hidden="true" className="size-[18px]" />
                            Nova matrícula
                        </DialogTrigger>
                    }
                />
                <DialogContent>
                    <form className="flex min-h-0 flex-col" onSubmit={cadastrarMatricula}>
                        <DialogHeader>
                            <DialogTitle>Nova matrícula</DialogTitle>
                            <DialogDescription>Selecione o aluno e o curso.</DialogDescription>
                        </DialogHeader>
                        <DialogBody>
                            <FormField id={`${filtroId}-aluno-cadastro`} label="Aluno" error={erros.aluno}>
                                {(control) => (
                                    <Select<number>
                                        value={alunoId}
                                        onValueChange={(value) => {
                                            setAlunoId(value)
                                            setErros((atuais) => ({ ...atuais, aluno: undefined, curso: undefined }))
                                        }}
                                    >
                                        <SelectTrigger {...control} className="h-11 aria-invalid:border-destructive">
                                            <SelectValue>
                                                {(value) => typeof value === 'number' ? nomesAlunosMock[value] : 'Selecione um aluno'}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {alunos.map(([id, nome]) => (
                                                <SelectItem key={id} value={Number(id)}>{nome}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </FormField>

                            <FormField id={`${filtroId}-curso-cadastro`} label="Curso" error={erros.curso}>
                                {(control) => (
                                    <Select<number>
                                        value={cursoId}
                                        onValueChange={(value) => {
                                            setCursoId(value)
                                            setErros((atuais) => ({ ...atuais, curso: undefined }))
                                        }}
                                    >
                                        <SelectTrigger {...control} className="h-11 aria-invalid:border-destructive">
                                            <SelectValue>
                                                {(value) => typeof value === 'number' ? nomesCursosMock[value] : 'Selecione um curso'}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {cursos.map(([id, nome]) => (
                                                <SelectItem key={id} value={Number(id)}>{nome}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </FormField>
                        </DialogBody>
                        <DialogFooter className="justify-end">
                            <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
                            <Button type="submit">Matricular</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <p role="status" className="text-body-sm text-foreground empty:hidden">{mensagem}</p>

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
                            {cursos.map(([id, nome]) => (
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
