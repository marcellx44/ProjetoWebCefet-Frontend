import { useState } from 'react'
import { DataTable, type ColunaDataTable } from '@/components/DataTable/DataTable'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { StatusBadge } from '@/components/StatusBadge/StatusBadge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { matriculasMock, nomesAlunosMock, nomesCursosMock } from '@/data/enrollmentsMock'
import { cn, obterIniciais } from '@/lib/utils'
import type { Enrollment } from '@/types/enrollment'

const ITENS_POR_PAGINA = 6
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
    const [paginaAtual, setPaginaAtual] = useState(1)
    const totalPaginas = Math.max(1, Math.ceil(matriculasMock.length / ITENS_POR_PAGINA))
    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA

    return (
        <>
            <PageHeader
                titulo="Matrículas"
                descricao="Matricule alunos, atualize status e progresso ou cancele matrículas."
            />
            <DataTable
                colunas={colunasMatriculas}
                dados={matriculasMock.slice(inicio, inicio + ITENS_POR_PAGINA)}
                obterChave={(matricula) => matricula.id}
                mensagemVazia="Nenhuma matrícula encontrada."
                paginacao={{ paginaAtual, totalPaginas, onMudarPagina: setPaginaAtual }}
            />
        </>
    )
}
