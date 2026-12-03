import { Link, useOutletContext, useParams } from 'react-router'
import { CircleAlert } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { CourseCardData } from '@/components/CourseCard/CourseCard'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'
import { obterAvaliacoesDoUsuario } from '@/data/avaliacoes'

type CourseWithModules = CourseCardData & { id: number; modules: readonly CourseModule[]; assessments: readonly { id: number; title: string; minScoreToPass: number; maxAttempts: number; type: string }[] }
type InstructorCoursesOutlet = { courses: readonly CourseWithModules[] }

const tentativas = [
  { id: 1, nome: 'Ana Souza', email: 'ana.souza@email.com', nota: 85, numero: 1, data: '21/10/2026', situacao: 'APROVADO' as const },
  { id: 2, nome: 'Bruno Carvalho', email: 'bruno.c@email.com', nota: 55, numero: 3, data: '19/10/2026', situacao: 'REPROVADO' as const },
  { id: 3, nome: 'Camila Rocha', email: 'camila.r@email.com', nota: 62, numero: 2, data: '22/10/2026', situacao: 'EM ANDAMENTO' as const },
]

function iniciais(nome: string) {
  const partes = nome.split(/\s+/)
  return `${partes[0]?.[0] ?? ''}${partes.at(-1)?.[0] ?? ''}`.toUpperCase()
}

export function Tentativas() {
  const { courseId, assessmentId } = useParams()
  const { courses } = useOutletContext<InstructorCoursesOutlet>()
  const course = courses.find((item) => String(item.id) === courseId) ?? courses.find((item) => item.title === 'NestJS do Zero') ?? courses[0]
  const avaliacaoDoAluno = obterAvaliacoesDoUsuario(42).find((item) => String(item.id) === assessmentId)
  const assessment = course?.assessments.find((item) => String(item.id) === assessmentId)
  const tituloAvaliacao = avaliacaoDoAluno?.nome ?? assessment?.title ?? 'Avaliação final'
  const notaMinima = avaliacaoDoAluno?.notaMinima ?? assessment?.minScoreToPass ?? 70
  const maxTentativas = avaliacaoDoAluno?.limiteTentativas ?? assessment?.maxAttempts ?? 3
  const nomeCurso = avaliacaoDoAluno?.curso ?? course?.title ?? 'NestJS do Zero'

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <Link to={`/instrutor/cursos/${course?.id ?? courseId}/avaliacoes`} className="hover:text-foreground">{nomeCurso}</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Tentativas</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · AVALIAÇÕES · TENTATIVAS"
        titulo={`Tentativas · ${tituloAvaliacao}`}
        descricao={`${nomeCurso} · nota mínima ${notaMinima} · máximo de ${maxTentativas} tentativas por aluno.`}
      />

      <section aria-label={`Tentativas de ${tituloAvaliacao}`} className="min-w-0">
        <p className="mb-4 font-mono text-mono-label text-muted-foreground">GET /assessments/{assessmentId}/attempts&nbsp; → &nbsp;tentativas de todos os alunos matriculados</p>
        <Table aria-label={`Tentativas da avaliação ${tituloAvaliacao}`} className="text-body-sm">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-8 px-3">Aluno</TableHead>
              <TableHead className="h-8 px-3">Resultado</TableHead>
              <TableHead className="h-8 px-3">Melhor nota</TableHead>
              <TableHead className="h-8 px-3">Tentativas</TableHead>
              <TableHead className="h-8 px-3">Última tentativa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tentativas.map((tentativa) => (
              <TableRow key={tentativa.id}>
                <TableCell className="h-[53px] px-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-7 rounded-md after:hidden">
                      <AvatarFallback className="rounded-md bg-chart-3 text-label-sm text-accent-foreground">{iniciais(tentativa.nome)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-label-sm text-foreground">{tentativa.nome}</p>
                      <p className="font-mono text-mono-sm text-muted-foreground">{tentativa.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="h-[53px] px-3">
                  <Badge variant={tentativa.situacao === 'APROVADO' ? 'success' : tentativa.situacao === 'REPROVADO' ? 'destructive' : 'warning'}>
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{tentativa.situacao}
                  </Badge>
                </TableCell>
                <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{tentativa.nota} / 100</TableCell>
                <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{tentativa.numero} de {maxTentativas}</TableCell>
                <TableCell className="h-[53px] px-3 font-mono text-mono-sm text-foreground">{tentativa.data}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-foreground" />
        <div>
          <p className="text-label-sm text-foreground">Regra de aprovação</p>
          <p className="text-body-sm text-muted-foreground">Aprovado com nota ≥ {notaMinima}. Ao esgotar as {maxTentativas} tentativas sem aprovação, o aluno não pode tentar de novo.</p>
        </div>
      </div>
    </div>
  )
}
