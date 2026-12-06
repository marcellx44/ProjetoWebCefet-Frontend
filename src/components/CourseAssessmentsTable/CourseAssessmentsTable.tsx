import { useId } from 'react'
import { Link } from 'react-router'
import { Eye, ListChecks } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Assessment } from '@/types/assessment'

interface CourseAssessmentsTableProps {
  courseId: Assessment['courseId']
  assessments: readonly Assessment[]
  selectedAssessmentId?: Assessment['id'] | null
  onSelect?: (assessment: Assessment) => void
}

export function CourseAssessmentsTable({ courseId, assessments, selectedAssessmentId, onSelect }: CourseAssessmentsTableProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="min-w-0 space-y-3">
      <h2 id={titleId} className="sr-only">Avaliações do curso</h2>
      <p className="break-all font-mono text-mono-label text-muted-foreground">
        GET /assessments?courseId={encodeURIComponent(String(courseId))}
      </p>

      <Table aria-labelledby={titleId}>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Módulo</TableHead>
            <TableHead>Nota mínima</TableHead>
            <TableHead>Máx. tentativas</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {assessments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <p className="py-6 text-center text-body-md text-muted-foreground">
                  Nenhuma avaliação cadastrada neste curso.
                </p>
              </TableCell>
            </TableRow>
          ) : assessments.map((assessment) => {
            const isSelected = assessment.id === selectedAssessmentId

            return (
              <TableRow
                key={assessment.id}
                data-state={isSelected ? 'selected' : undefined}
                className={onSelect ? 'cursor-pointer' : undefined}
                onClick={onSelect ? () => onSelect(assessment) : undefined}
              >
                <TableCell>
                  {onSelect ? (
                    <button
                      type="button"
                      aria-label={`Editar avaliação ${assessment.title}`}
                      aria-pressed={isSelected}
                      className="cursor-pointer rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={(event) => {
                        event.stopPropagation()
                        onSelect(assessment)
                      }}
                    >
                      {assessment.title}
                    </button>
                  ) : assessment.title}
                </TableCell>
                <TableCell>
                  {assessment.type === 'FINAL' ? (
                    <Badge variant="warning">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-highlight" />
                      FINAL
                    </Badge>
                  ) : (
                    <Badge variant="outline">MODULE</Badge>
                  )}
                </TableCell>
                <TableCell>{assessment.type === 'FINAL' ? '—' : assessment.moduleId ?? '—'}</TableCell>
                <TableCell>{assessment.minScoreToPass}</TableCell>
                <TableCell>{assessment.maxAttempts}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/instrutor/cursos/${encodeURIComponent(String(courseId))}/avaliacoes/${encodeURIComponent(String(assessment.id))}/perguntas`}
                      aria-label={`Editar perguntas de ${assessment.title}`}
                      onClick={(event) => event.stopPropagation()}
                      className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                    >
                      <ListChecks aria-hidden="true" className="size-4" />
                    </Link>
                    <Link
                      to={`/instrutor/cursos/${encodeURIComponent(String(courseId))}/avaliacoes/${encodeURIComponent(String(assessment.id))}/tentativas`}
                      aria-label={`Ver tentativas de ${assessment.title}`}
                      className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                    >
                      <Eye aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </section>
  )
}
