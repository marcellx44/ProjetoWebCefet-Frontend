import { useState, type FormEvent } from 'react'
import { Link, useOutletContext } from 'react-router'
import { Check } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CourseCardData } from '@/components/CourseCard/CourseCard'
import type { CourseModule } from '@/components/CourseModuleCard/CourseModuleCard'

type CourseWithModules = CourseCardData & { modules: readonly CourseModule[] }
type InstructorCoursesOutlet = { courses: readonly CourseWithModules[] }
type AssessmentType = 'MODULE' | 'FINAL'

type Assessment = {
  id: number
  title: string
  type: AssessmentType
  module: string | null
  minimumGrade: number
  maxAttempts: number
}

const initialAssessments: Assessment[] = [
  { id: 1, title: 'Módulo 01 · Introdução', type: 'MODULE', module: '01', minimumGrade: 60, maxAttempts: 3 },
  { id: 2, title: 'Módulo 02 · Knex', type: 'MODULE', module: '02', minimumGrade: 60, maxAttempts: 3 },
  { id: 3, title: 'Avaliação final', type: 'FINAL', module: null, minimumGrade: 70, maxAttempts: 3 },
]

export function AvaliacoesInstrutor() {
  const { courses } = useOutletContext<InstructorCoursesOutlet>()
  const course = courses.find((item) => item.title === 'NestJS do Zero') ?? courses[0]
  const [assessments, setAssessments] = useState(initialAssessments)
  const [title, setTitle] = useState('Módulo 03 · Regras de negócio')
  const [type, setType] = useState<AssessmentType>('MODULE')
  const [module, setModule] = useState('03')
  const [minimumGrade, setMinimumGrade] = useState('60')
  const [maxAttempts, setMaxAttempts] = useState('3')

  const modules = [
    ...((course?.modules ?? []).map((item) => ({
      value: String(item.order).padStart(2, '0'),
      label: `${String(item.order).padStart(2, '0')} · ${item.title}`,
    }))),
    ...((course?.modules.length ?? 0) < 3 ? [{ value: '03', label: '03 · Regras de negócio' }] : []),
  ]

  function criarAvaliacao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return

    const nextNumber = assessments.filter((item) => item.type === 'MODULE').length + 1
    setAssessments((current) => [...current, {
      id: Date.now(),
      title: title.trim(),
      type,
      module: type === 'MODULE' ? module : null,
      minimumGrade: Math.min(100, Math.max(0, Number(minimumGrade))),
      maxAttempts: Math.max(1, Number(maxAttempts)),
    }])
    setTitle(`Módulo ${String(nextNumber + 1).padStart(2, '0')} · `)
  }

  const nomeCurso = course?.title ?? 'NestJS do Zero'

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>{nomeCurso}</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Avaliações</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · AVALIAÇÕES"
        titulo={`Avaliações · ${nomeCurso}`}
        descricao="Avaliações de módulo (MODULE) e avaliação final (FINAL) do curso."
      />

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
        <section aria-label={`Avaliações de ${nomeCurso}`} className="min-w-0">
          <p className="mb-2 font-mono text-mono-label text-muted-foreground">GET /assessments?courseId=12</p>
          <div className="overflow-hidden rounded-md border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-body-sm">
                <thead className="bg-muted font-mono text-mono-label text-muted-foreground">
                  <tr>
                    <th scope="col" className="h-8 px-3 font-medium">TÍTULO</th>
                    <th scope="col" className="h-8 px-3 font-medium">TIPO</th>
                    <th scope="col" className="h-8 px-3 font-medium">MÓDULO</th>
                    <th scope="col" className="h-8 px-3 font-medium">NOTA MÍNIMA</th>
                    <th scope="col" className="h-8 px-3 font-medium">MÁX. TENTATIVAS</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((assessment) => (
                    <tr key={assessment.id} className="border-t border-border text-foreground last:[&>td]:border-b-0">
                      <td className="h-[51px] whitespace-nowrap px-3">{assessment.title}</td>
                      <td className="h-[51px] px-3">
                        <span className={assessment.type === 'FINAL'
                          ? 'inline-flex items-center gap-1 rounded bg-highlight-subtle px-2 py-0.5 font-mono text-mono-label text-highlight-text'
                          : 'inline-flex rounded border border-border px-2 py-0.5 font-mono text-mono-label text-muted-foreground'}>
                          {assessment.type === 'FINAL' && <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />}
                          {assessment.type}
                        </span>
                      </td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.module ?? '—'}</td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.minimumGrade}</td>
                      <td className="h-[51px] px-3 font-mono text-mono-label">{assessment.maxAttempts}</td>
                    </tr>
                  ))}
                  {assessments.length === 0 && (
                    <tr><td colSpan={5} className="h-16 px-3 text-center text-muted-foreground">Nenhuma avaliação cadastrada.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <form onSubmit={criarAvaliacao} className="min-w-0 space-y-3 rounded-md border border-border bg-card p-4">
          <p className="pb-0.5 font-mono text-mono-label text-muted-foreground">// NOVA AVALIAÇÃO</p>

          <div className="space-y-1.5">
            <label htmlFor="assessment-title" className="text-label-sm">Título</label>
            <Input id="assessment-title" required value={title} onChange={(event) => setTitle(event.target.value)} className="h-[35px] rounded-md border-input bg-card px-3 text-body-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30" />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="assessment-type" className="text-label-sm">Tipo</label>
            <Select<AssessmentType> value={type} onValueChange={(value) => setType(value ?? 'MODULE')}>
              <SelectTrigger id="assessment-type" className="h-[35px] bg-card px-3 text-body-sm">
                <SelectValue>{(value) => value}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MODULE">MODULE</SelectItem>
                <SelectItem value="FINAL">FINAL</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-body-sm text-muted-foreground">MODULE exige módulo · FINAL não</p>
          </div>

          {type === 'MODULE' && (
            <div className="space-y-1.5">
              <label htmlFor="assessment-module" className="text-label-sm">Módulo</label>
              <Select value={module} onValueChange={(value) => setModule(value ?? '')}>
                <SelectTrigger id="assessment-module" className="h-[35px] bg-card px-3 text-body-sm">
                  <SelectValue>{(value) => modules.find((item) => item.value === value)?.label ?? value}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {modules.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label htmlFor="minimum-grade" className="text-label-sm">Nota mínima</label>
              <Input id="minimum-grade" type="number" min="0" max="100" required value={minimumGrade} onChange={(event) => setMinimumGrade(event.target.value)} className="h-[35px] rounded-md bg-card px-3 text-body-sm" />
              <p className="text-body-sm text-muted-foreground">0 a 100</p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="max-attempts" className="text-label-sm">Máx. tentativas</label>
              <Input id="max-attempts" type="number" min="1" required value={maxAttempts} onChange={(event) => setMaxAttempts(event.target.value)} className="h-[35px] rounded-md bg-card px-3 text-body-sm" />
              <p className="text-body-sm text-muted-foreground">Padrão: 3</p>
            </div>
          </div>

          <Button type="submit" className="h-[35px] w-full min-w-0 gap-2 rounded-md px-3 text-label-sm">
            <Check aria-hidden="true" className="size-4" />
            Criar avaliação
          </Button>
          <p className="font-mono text-mono-label text-muted-foreground">POST /assessments</p>
        </form>
      </div>
    </div>
  )
}
