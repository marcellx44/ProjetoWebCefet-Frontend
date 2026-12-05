import { useId, useState, type SubmitEvent } from 'react'
import { Ban, Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { ConfirmarAcaoMatriculaDialog } from '@/components/ConfirmarAcaoMatriculaDialog/ConfirmarAcaoMatriculaDialog'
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
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { filtrosIniciais, useMatriculas } from '@/hooks/useMatriculas'
import { cn, obterIniciais } from '@/lib/utils'
import type { CatalogoMatriculas, Enrollment, EnrollmentStatus, FiltrosMatriculas, StatusEditavel } from '@/types/enrollment'

type AcaoMatricula = 'visualizar' | 'editar' | 'cancelar' | 'excluir'

const titulosDasAcoes: Record<AcaoMatricula, string> = {
    visualizar: 'Detalhes da matrícula',
    editar: 'Editar matrícula',
    cancelar: 'Cancelar matrícula',
    excluir: 'Excluir matrícula',
}

const statusDisponiveis: EnrollmentStatus[] = ['ACTIVE', 'COMPLETED', 'CANCELLED']
const formatarData = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
const criarColunasMatriculas = (
    { nomesAlunos, nomesCursos }: CatalogoMatriculas,
): readonly ColunaDataTable<Enrollment>[] => [
    {
        id: 'aluno',
        cabecalho: 'Aluno',
        renderizar: ({ userId }) => {
            const nome = nomesAlunos[userId] ?? `Aluno ${userId}`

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
        renderizar: ({ courseId }) => nomesCursos[courseId] ?? `Curso ${courseId}`,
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
    const {
        dados, paginacao, catalogo, catalogoDisponivel, erroCatalogo, erroLista, carregando, operando, mensagem, erroOperacao,
        aplicarFiltros, limparFeedback, criar, editar, cancelar, excluir,
    } = useMatriculas()
    const { nomesAlunos, nomesCursos, alunosAtivos, cursosPublicados } = catalogo
    const cursos = Object.entries(nomesCursos)
    const [filtros, setFiltros] = useState(filtrosIniciais)
    const [cadastroAberto, setCadastroAberto] = useState(false)
    const [alunoId, setAlunoId] = useState<number | null>(null)
    const [cursoId, setCursoId] = useState<number | null>(null)
    const [erros, setErros] = useState<{ aluno?: string; curso?: string }>({})
    const [acao, setAcao] = useState<{ tipo: AcaoMatricula; matricula: Enrollment } | null>(null)
    const [statusEdicao, setStatusEdicao] = useState<StatusEditavel>('ACTIVE')
    const confirmacao = acao?.tipo === 'cancelar' || acao?.tipo === 'excluir' ? acao : null
    const alunoDaAcao = acao ? nomesAlunos[acao.matricula.userId] ?? `Aluno ${acao.matricula.userId}` : ''
    const cursoDaAcao = acao ? nomesCursos[acao.matricula.courseId] ?? `Curso ${acao.matricula.courseId}` : ''

    function abrirAcao(tipo: AcaoMatricula, matricula: Enrollment) {
        if (tipo === 'editar' && matricula.status !== 'CANCELLED') {
            setStatusEdicao(matricula.status)
        }

        limparFeedback()
        setAcao({ tipo, matricula })
    }

    async function salvarEdicao(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (acao?.tipo !== 'editar') return

        const concluiu = await editar(acao.matricula.id, {
            status: statusEdicao,
            progress: Number(new FormData(event.currentTarget).get('progresso')),
        })

        if (concluiu) setAcao(null)
    }

    async function confirmarAcao() {
        if (!confirmacao) return

        const operacao = confirmacao.tipo === 'cancelar' ? cancelar : excluir
        if (await operacao(confirmacao.matricula.id)) setAcao(null)
    }

    const colunas: readonly ColunaDataTable<Enrollment>[] = [
        ...criarColunasMatriculas(catalogo),
        {
            id: 'acoes',
            cabecalho: 'Ações',
            renderizar: (matricula) => (
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost" size="icon" type="button"
                        aria-label="Visualizar matrícula" title="Visualizar matrícula"
                        onClick={() => abrirAcao('visualizar', matricula)}
                    >
                        <Eye aria-hidden="true" />
                    </Button>
                    {matricula.status !== 'CANCELLED' && (
                        <Button
                            variant="ghost" size="icon" type="button"
                            aria-label="Editar matrícula" title="Editar matrícula"
                            onClick={() => abrirAcao('editar', matricula)}
                        >
                            <Pencil aria-hidden="true" />
                        </Button>
                    )}
                    {matricula.status === 'ACTIVE' && (
                        <Button
                            variant="ghost" size="icon" type="button"
                            aria-label="Cancelar matrícula" title="Cancelar matrícula"
                            onClick={() => abrirAcao('cancelar', matricula)}
                        >
                            <Ban aria-hidden="true" />
                        </Button>
                    )}
                    {matricula.status === 'CANCELLED' && (
                        <Button
                            variant="ghost" size="icon" type="button"
                            aria-label="Excluir matrícula" title="Excluir matrícula"
                            onClick={() => abrirAcao('excluir', matricula)}
                        >
                            <Trash2 aria-hidden="true" className="text-destructive" />
                        </Button>
                    )}
                </div>
            ),
        },
    ]

    function alterarCadastro(aberto: boolean) {
        if (operando) return
        setCadastroAberto(aberto)
        if (aberto) {
            setAlunoId(null)
            setCursoId(null)
            setErros({})
            limparFeedback()
        }
    }

    async function cadastrarMatricula(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        if (alunoId === null || cursoId === null) {
            setErros({
                aluno: alunoId === null ? 'Selecione um aluno.' : undefined,
                curso: cursoId === null ? 'Selecione um curso.' : undefined,
            })
            return
        }

        if (await criar(alunoId, cursoId)) setCadastroAberto(false)
    }

    return (
        <>
            <Dialog open={cadastroAberto} onOpenChange={alterarCadastro}>
                <PageHeader
                    titulo="Matrículas"
                    descricao="Matricule alunos, atualize status e progresso ou cancele matrículas."
                    acao={
                        <DialogTrigger render={<Button type="button" disabled={!catalogoDisponivel || carregando || Boolean(erroLista)} />}>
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
                                            limparFeedback()
                                            setErros((atuais) => ({ ...atuais, aluno: undefined, curso: undefined }))
                                        }}
                                    >
                                        <SelectTrigger {...control} className="h-11 aria-invalid:border-destructive">
                                            <SelectValue>
                                                {(value) => typeof value === 'number' ? nomesAlunos[value] : 'Selecione um aluno'}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {alunosAtivos.map((id) => (
                                                <SelectItem key={id} value={id}>{nomesAlunos[id]}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </FormField>

                            <FormField id={`${filtroId}-curso-cadastro`} label="Curso" error={erros.curso || erroOperacao}>
                                {(control) => (
                                    <Select<number>
                                        value={cursoId}
                                        onValueChange={(value) => {
                                            setCursoId(value)
                                            limparFeedback()
                                            setErros((atuais) => ({ ...atuais, curso: undefined }))
                                        }}
                                    >
                                        <SelectTrigger {...control} className="h-11 aria-invalid:border-destructive">
                                            <SelectValue>
                                                {(value) => typeof value === 'number' ? nomesCursos[value] : 'Selecione um curso'}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {cursosPublicados.map((id) => (
                                                <SelectItem key={id} value={id}>{nomesCursos[id]}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </FormField>
                        </DialogBody>
                        <DialogFooter className="justify-end">
                            <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
                            <Button type="submit" disabled={carregando || operando}>Matricular</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <p role="status" className="text-body-sm text-foreground empty:hidden">{mensagem}</p>
            {erroCatalogo && <p role="alert" className="text-body-sm text-destructive">{erroCatalogo}</p>}

            <FilterBar ariaLabel="Filtros de matrículas" onFilter={() => aplicarFiltros(filtros)}>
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
                                {(value) => `Curso: ${typeof value === 'number' ? nomesCursos[value] ?? value : 'todos'}`}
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
                colunas={colunas}
                dados={dados}
                obterChave={(matricula) => matricula.id}
                mensagemVazia={erroLista || (carregando ? 'Carregando matrículas…' : 'Nenhuma matrícula encontrada.')}
                paginacao={paginacao}
            />

            {confirmacao && (
                <ConfirmarAcaoMatriculaDialog
                    titulo={`${titulosDasAcoes[confirmacao.tipo]} de ${alunoDaAcao}?`}
                    descricao={confirmacao.tipo === 'cancelar'
                        ? `O aluno perde o acesso às aulas de “${cursoDaAcao}”.`
                        : 'A matrícula cancelada será removida da lista.'}
                    rotuloConfirmacao={titulosDasAcoes[confirmacao.tipo]}
                    operando={operando}
                    erro={erroOperacao}
                    onVoltar={() => setAcao(null)}
                    onConfirmar={confirmarAcao}
                />
            )}

            <Dialog open={acao !== null && !confirmacao} onOpenChange={(aberto) => {
                if (!aberto && !operando) setAcao(null)
            }}>
                {acao && !confirmacao && (
                    <DialogContent>
                        <form className="flex min-h-0 flex-col" onSubmit={salvarEdicao}>
                            <DialogHeader>
                                <DialogTitle>{titulosDasAcoes[acao.tipo]}</DialogTitle>
                                <DialogDescription>
                                    {alunoDaAcao} · {cursoDaAcao}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogBody>
                                {acao.tipo === 'visualizar' && (
                                    <dl className="space-y-3 text-body-md">
                                        <div className="flex justify-between gap-4">
                                            <dt>Status</dt>
                                            <dd><StatusBadge status={acao.matricula.status} /></dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt>Progresso</dt>
                                            <dd>{acao.matricula.progress}%</dd>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <dt>Criada em</dt>
                                            <dd>{formatarData.format(new Date(acao.matricula.createdAt))}</dd>
                                        </div>
                                    </dl>
                                )}
                                {acao.tipo === 'editar' && (
                                    <>
                                        <FormField id={`${filtroId}-status-edicao`} label="Status">
                                            {(control) => (
                                                <Select<StatusEditavel>
                                                    value={statusEdicao}
                                                    onValueChange={(status) => setStatusEdicao(status ?? statusEdicao)}
                                                >
                                                    <SelectTrigger {...control} className="h-11">
                                                        <SelectValue>{statusEdicao}</SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                                                        <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        </FormField>
                                        <FormField id={`${filtroId}-progresso-edicao`} label="Progresso (%)">
                                            {(control) => (
                                                <Input
                                                    {...control}
                                                    name="progresso"
                                                    type="number"
                                                    required
                                                    min={0}
                                                    max={100}
                                                    step={0.01}
                                                    defaultValue={acao.matricula.progress}
                                                />
                                            )}
                                        </FormField>
                                    </>
                                )}
                                {erroOperacao && <p role="alert" className="text-body-sm text-destructive">{erroOperacao}</p>}
                            </DialogBody>
                            <DialogFooter className="justify-end">
                                <DialogClose render={<Button type="button" variant="outline" />}>
                                    {acao.tipo === 'visualizar' ? 'Fechar' : 'Voltar'}
                                </DialogClose>
                                {acao.tipo === 'editar' && (
                                    <Button type="submit" disabled={operando}>
                                        Salvar
                                    </Button>
                                )}
                            </DialogFooter>
                        </form>
                    </DialogContent>
                )}
            </Dialog>
        </>
    )
}
