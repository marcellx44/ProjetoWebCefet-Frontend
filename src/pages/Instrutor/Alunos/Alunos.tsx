import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CircleAlert, Eye, Plus } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type EnrollmentStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED'
type Student = {
  id: number
  name: string
  email: string
  status: EnrollmentStatus
  progress: number
  enrolledAt: string
}

const alunosIniciais: Student[] = [
  { id: 1, name: 'Ana Souza', email: 'ana.souza@email.com', status: 'ACTIVE', progress: 50, enrolledAt: '03/09/2026' },
  { id: 2, name: 'Bruno Carvalho', email: 'bruno.c@email.com', status: 'ACTIVE', progress: 75, enrolledAt: '05/09/2026' },
  { id: 3, name: 'Diego Alves', email: 'diego.alves@email.com', status: 'ACTIVE', progress: 58, enrolledAt: '11/09/2026' },
]

const candidatos = [
  { id: 4, name: 'Camila Rocha', email: 'camila.rocha@email.com' },
  { id: 5, name: 'Eduarda Lima', email: 'eduarda.lima@email.com' },
  { id: 6, name: 'Felipe Nunes', email: 'felipe.nunes@email.com' },
]

function iniciais(nome: string) {
  const palavras = nome.trim().split(/\s+/)
  return `${palavras[0]?.[0] ?? ''}${palavras.at(-1)?.[0] ?? ''}`.toUpperCase()
}

export function Alunos() {
  const [alunos, setAlunos] = useState(alunosIniciais)
  const [statusSelecionado, setStatusSelecionado] = useState<EnrollmentStatus | 'all'>('ACTIVE')
  const [progressoSelecionado, setProgressoSelecionado] = useState('50')
  const [filtros, setFiltros] = useState({ status: 'ACTIVE' as EnrollmentStatus | 'all', progresso: 50 })
  const [dialogMatricula, setDialogMatricula] = useState(false)
  const [alunoSelecionado, setAlunoSelecionado] = useState<number | null>(null)
  const [detalhe, setDetalhe] = useState<Student | null>(null)

  const alunosFiltrados = useMemo(() => alunos.filter((aluno) => (
    (filtros.status === 'all' || aluno.status === filtros.status) && aluno.progress >= filtros.progresso
  )), [alunos, filtros])

  const disponiveis = candidatos.filter((candidato) => !alunos.some((aluno) => aluno.id === candidato.id))

  function matricularAluno() {
    const candidato = candidatos.find((item) => item.id === alunoSelecionado)
    if (!candidato) return

    const hoje = new Intl.DateTimeFormat('pt-BR').format(new Date())
    setAlunos((atuais) => [...atuais, { ...candidato, status: 'ACTIVE', progress: 0, enrolledAt: hoje }])
    setDialogMatricula(false)
    setAlunoSelecionado(null)
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>NestJS do Zero</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Alunos</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · ALUNOS"
        titulo="Alunos · NestJS do Zero"
        descricao="Matrículas do curso com status e progresso."
        acao={
          <Button type="button" className="h-9 min-w-0 gap-2 rounded-md px-4 text-label-sm" onClick={() => setDialogMatricula(true)}>
            <Plus aria-hidden="true" />
            Matricular aluno
          </Button>
        }
      />

      <section aria-label="Filtros de alunos" className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="student-status" className="text-label-sm">Status</label>
          <Select<EnrollmentStatus | 'all'> value={statusSelecionado} onValueChange={(value) => setStatusSelecionado(value ?? 'all')}>
            <SelectTrigger id="student-status" className="h-9 bg-card px-3 text-body-sm">
              <SelectValue>{(value) => value === 'all' ? 'Todos' : value}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">ACTIVE</SelectItem>
              <SelectItem value="CANCELLED">CANCELLED</SelectItem>
              <SelectItem value="COMPLETED">COMPLETED</SelectItem>
              <SelectItem value="all">Todos</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-body-sm text-muted-foreground">ACTIVE · CANCELLED · COMPLETED</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="minimum-progress" className="text-label-sm">Progresso mínimo (%)</label>
          <input
            id="minimum-progress"
            type="number"
            min="0"
            max="100"
            value={progressoSelecionado}
            onChange={(event) => setProgressoSelecionado(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-body-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          <p className="text-body-sm text-muted-foreground">0 a 100</p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 min-w-0 rounded-md bg-card px-4 text-label-sm sm:mb-[22px]"
          onClick={() => setFiltros({ status: statusSelecionado, progresso: Math.min(100, Math.max(0, Number(progressoSelecionado) || 0)) })}
        >
          Filtrar
        </Button>
      </section>

      <p className="font-mono text-mono-label text-muted-foreground">
        GET /courses/12/students?status={filtros.status === 'all' ? 'ALL' : filtros.status}&amp;progress={filtros.progresso}&amp;page=1&amp;limit=20
      </p>

      <Table aria-label="Alunos matriculados em NestJS do Zero" className="text-body-sm">
        <TableHeader>
          <TableRow>
            <TableHead className="h-8 px-3">Aluno</TableHead>
            <TableHead className="h-8 px-3">Status</TableHead>
            <TableHead className="h-8 px-3">Progresso</TableHead>
            <TableHead className="h-8 px-3">Matriculado em</TableHead>
            <TableHead className="h-8 px-3">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alunosFiltrados.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">Nenhum aluno encontrado com esses filtros.</TableCell></TableRow>
          ) : alunosFiltrados.map((aluno) => (
            <TableRow key={aluno.id}>
              <TableCell className="h-[51px] px-3">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-7 rounded-md after:hidden">
                    <AvatarFallback className="rounded-md bg-chart-3 text-label-sm text-accent-foreground">{iniciais(aluno.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-label-sm text-foreground">{aluno.name}</p>
                    <p className="font-mono text-mono-sm text-muted-foreground">{aluno.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="h-[51px] px-3">
                <Badge variant={aluno.status === 'ACTIVE' ? 'success' : 'outline'}>
                  {aluno.status === 'ACTIVE' && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
                  {aluno.status}
                </Badge>
              </TableCell>
              <TableCell className="h-[51px] px-3">
                <div className="flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label={`Progresso de ${aluno.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={aluno.progress}
                    className="h-[5px] w-[88px] overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-chart-2" style={{ width: `${aluno.progress}%` }} />
                  </div>
                  <span className="font-mono text-mono-sm text-foreground">{aluno.progress}%</span>
                </div>
              </TableCell>
              <TableCell className="h-[51px] px-3 font-mono text-mono-sm text-foreground">{aluno.enrolledAt}</TableCell>
              <TableCell className="h-[51px] px-3">
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Ver ${aluno.name}`} onClick={() => setDetalhe(aluno)}>
                  <Eye aria-hidden="true" className="size-4 text-muted-foreground" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-foreground" />
        <div>
          <p className="text-label-sm text-foreground">Matricular aluno</p>
          <p className="text-body-sm text-muted-foreground">POST /enrollments {'{ userId, courseId }'} · cancelar: PATCH /enrollments/:id/cancel</p>
        </div>
      </div>

      <Dialog open={dialogMatricula} onOpenChange={setDialogMatricula}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Matricular aluno</DialogTitle>
            <DialogDescription>Selecione um aluno para matricular em NestJS do Zero.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            {disponiveis.length > 0 ? (
              <Select<number> value={alunoSelecionado} onValueChange={setAlunoSelecionado}>
                <SelectTrigger aria-label="Aluno" className="h-10 bg-card px-3"><SelectValue placeholder="Selecione um aluno" /></SelectTrigger>
                <SelectContent>
                  {disponiveis.map((aluno) => <SelectItem key={aluno.id} value={aluno.id}>{aluno.name} · {aluno.email}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : <p className="text-body-sm text-muted-foreground">Todos os alunos disponíveis já estão matriculados.</p>}
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" className="h-9 min-w-0 px-4 text-label-sm" />}>Cancelar</DialogClose>
            <Button type="button" className="h-9 min-w-0 px-4 text-label-sm" disabled={!alunoSelecionado || disponiveis.length === 0} onClick={matricularAluno}>Matricular</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detalhe !== null} onOpenChange={(aberto) => { if (!aberto) setDetalhe(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalhes do aluno</DialogTitle>
            <DialogDescription>Informações da matrícula em NestJS do Zero.</DialogDescription>
          </DialogHeader>
          {detalhe && (
            <DialogBody>
              <div className="flex items-center gap-3">
                <Avatar className="rounded-md after:hidden"><AvatarFallback className="rounded-md bg-chart-3 text-label-md">{iniciais(detalhe.name)}</AvatarFallback></Avatar>
                <div><p className="text-label-md">{detalhe.name}</p><p className="text-body-sm text-muted-foreground">{detalhe.email}</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-md bg-muted p-3 text-body-sm">
                <span className="text-muted-foreground">Status</span><span>{detalhe.status}</span>
                <span className="text-muted-foreground">Progresso</span><span>{detalhe.progress}%</span>
                <span className="text-muted-foreground">Matriculado em</span><span>{detalhe.enrolledAt}</span>
              </div>
            </DialogBody>
          )}
          <DialogFooter><DialogClose render={<Button type="button" variant="outline" className="h-9 min-w-0 px-4 text-label-sm" />}>Fechar</DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
