import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router'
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
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { courseService } from '@/services/courseService'
import { enrollmentService } from '@/services/enrollmentService'
import { studentService } from '@/services/studentService'
import type { Course } from '@/types/course'
import type { CourseStudent, StudentEnrollmentStatus } from '@/types/student'

type StudentStatusFilter = StudentEnrollmentStatus | 'all'

function iniciais(nome: string) {
  const palavras = nome.trim().split(/\s+/)
  return `${palavras[0]?.[0] ?? ''}${palavras.at(-1)?.[0] ?? ''}`.toUpperCase()
}

export function Alunos() {
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [courses, setCourses] = useState<Course[]>([])
  const [courseId, setCourseId] = useState<number | null>(null)
  const [students, setStudents] = useState<CourseStudent[]>([])
  const [statusSelected, setStatusSelected] = useState<StudentStatusFilter>('ACTIVE')
  const [progressSelected, setProgressSelected] = useState('50')
  const [filters, setFilters] = useState({ status: 'ACTIVE' as StudentStatusFilter, progress: 50 })
  const [dialogEnrollment, setDialogEnrollment] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null)
  const [detail, setDetail] = useState<CourseStudent | null>(null)
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    let active = true

    courseService.list(accessToken, { page: 1, limit: 100 })
      .then((data) => {
        if (!active) return
        setCourses(data)
        setCourseId((current) => current ?? data[0]?.id ?? null)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getAuthErrorMessage(requestError, 'Não foi possível carregar seus cursos.'))
      })
      .finally(() => {
        if (active) setLoadingCourses(false)
      })

    return () => { active = false }
  }, [accessToken])

  useEffect(() => {
    if (!accessToken || courseId === null) {
      setStudents([])
      setLoadingStudents(false)
      return
    }

    let active = true
    setLoadingStudents(true)

    studentService.listByCourse(courseId, {
      page: 1,
      limit: 20,
      progress: filters.progress,
      ...(filters.status === 'ACTIVE' || filters.status === 'COMPLETED' ? { status: filters.status } : {}),
    })
      .then((data) => {
        if (!active) return
        setStudents(data)
        setError('')
      })
      .catch((requestError: unknown) => {
        if (!active) return
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar os alunos do curso.'))
        setStudents([])
      })
      .finally(() => {
        if (active) setLoadingStudents(false)
      })

    return () => { active = false }
  }, [accessToken, courseId, filters, refresh])

  const selectedCourse = courses.find((course) => course.id === courseId)
  const visibleStudents = useMemo(() => students.filter((student) => (
    (filters.status === 'all' || student.status === filters.status)
      && student.progress >= filters.progress
  )), [students, filters])
  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'INSTRUCTOR') return <Navigate to="/403" replace />

  async function enrollStudent() {
    if (!accessToken || courseId === null || selectedStudentId === null || enrolling) return
    setEnrolling(true)
    setError('')

    try {
      await enrollmentService.criar({ userId: selectedStudentId, courseId }, accessToken)
      setDialogEnrollment(false)
      setSelectedStudentId(null)
      setRefresh((current) => current + 1)
    } catch (requestError: unknown) {
      setError(getAuthErrorMessage(requestError, 'Não foi possível matricular o aluno.'))
    } finally {
      setEnrolling(false)
    }
  }

  const filteredProgress = Math.min(100, Math.max(0, Number(progressSelected) || 0))

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <nav aria-label="Navegação estrutural" className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
        <Link to="/instrutor/cursos" className="hover:text-foreground">Meus cursos</Link>
        <span aria-hidden="true">›</span>
        <span>{selectedCourse?.title ?? 'Alunos'}</span>
        <span aria-hidden="true">›</span>
        <span aria-current="page" className="text-foreground">Alunos</span>
      </nav>

      <PageHeader
        rota="// INSTRUTOR · ALUNOS"
        titulo={`Alunos${selectedCourse ? ` · ${selectedCourse.title}` : ''}`}
        descricao="Matrículas do curso com status e progresso."
        acao={(
          <Button type="button" className="h-9 min-w-0 gap-2 rounded-md px-4 text-label-sm" onClick={() => setDialogEnrollment(true)} disabled={!selectedCourse}>
            <Plus aria-hidden="true" />
            Matricular aluno
          </Button>
        )}
      />

      {courses.length > 0 && (
        <div className="max-w-sm space-y-1.5">
          <label htmlFor="students-course" className="text-label-sm">Curso</label>
          <Select<number> value={courseId ?? undefined} onValueChange={(value) => { if (value !== null) setCourseId(value) }}>
            <SelectTrigger id="students-course" className="h-9 bg-card px-3 text-body-sm">
              <SelectValue placeholder="Selecione um curso" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}

      {error && <p role="alert" className="text-body-sm text-destructive">{error}</p>}

      <section aria-label="Filtros de alunos" className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="student-status" className="text-label-sm">Status</label>
          <Select<StudentStatusFilter> value={statusSelected} onValueChange={(value) => setStatusSelected(value ?? 'all')}>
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
            value={progressSelected}
            onChange={(event) => setProgressSelected(event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-body-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          <p className="text-body-sm text-muted-foreground">0 a 100</p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-9 min-w-0 rounded-md bg-card px-4 text-label-sm sm:mb-[22px]"
          onClick={() => setFilters({ status: statusSelected, progress: filteredProgress })}
        >
          Filtrar
        </Button>
      </section>

      <p className="font-mono text-mono-label text-muted-foreground">
        {courseId ? `GET /courses/${courseId}/students` : 'Selecione um curso para listar os alunos.'}
      </p>

      <Table aria-label={`Alunos matriculados em ${selectedCourse?.title ?? 'curso'}`} className="text-body-sm">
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
          {loadingCourses || loadingStudents ? (
            <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">Carregando alunos…</TableCell></TableRow>
          ) : visibleStudents.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="h-20 text-center text-muted-foreground">Nenhum aluno encontrado com esses filtros.</TableCell></TableRow>
          ) : visibleStudents.map((student) => (
            <TableRow key={student.enrollmentId}>
              <TableCell className="h-[51px] px-3">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-7 rounded-md after:hidden">
                    <AvatarFallback className="rounded-md bg-chart-3 text-label-sm text-accent-foreground">{iniciais(student.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-label-sm text-foreground">{student.name}</p>
                    <p className="font-mono text-mono-sm text-muted-foreground">{student.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="h-[51px] px-3">
                <Badge variant={student.status === 'ACTIVE' ? 'success' : 'outline'}>
                  {student.status === 'ACTIVE' && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
                  {student.status}
                </Badge>
              </TableCell>
              <TableCell className="h-[51px] px-3">
                <div className="flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label={`Progresso de ${student.name}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={student.progress}
                    className="h-[5px] w-[88px] overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-chart-2" style={{ width: `${student.progress}%` }} />
                  </div>
                  <span className="font-mono text-mono-sm text-foreground">{student.progress}%</span>
                </div>
              </TableCell>
              <TableCell className="h-[51px] px-3 font-mono text-mono-sm text-foreground">{student.enrolledAt}</TableCell>
              <TableCell className="h-[51px] px-3">
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Ver ${student.name}`} onClick={() => setDetail(student)}>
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

      <Dialog open={dialogEnrollment} onOpenChange={setDialogEnrollment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Matricular aluno</DialogTitle>
            <DialogDescription>Informe o ID do aluno que será matriculado em {selectedCourse?.title ?? 'um curso'}.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <div className="space-y-1.5">
              <label htmlFor="student-user-id" className="text-label-sm">ID do aluno</label>
              <input
                id="student-user-id"
                type="number"
                min="1"
                value={selectedStudentId ?? ''}
                onChange={(event) => setSelectedStudentId(Number(event.target.value) || null)}
                className="h-10 w-full rounded-md border border-input bg-card px-3 text-body-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" className="h-9 min-w-0 px-4 text-label-sm" />}>Cancelar</DialogClose>
            <Button type="button" className="h-9 min-w-0 px-4 text-label-sm" disabled={!selectedStudentId || enrolling} onClick={enrollStudent}>
              {enrolling ? 'Matriculando…' : 'Matricular'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detail !== null} onOpenChange={(open) => { if (!open) setDetail(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detalhes do aluno</DialogTitle>
            <DialogDescription>Informações da matrícula em {selectedCourse?.title ?? 'curso'}.</DialogDescription>
          </DialogHeader>
          {detail && (
            <DialogBody>
              <div className="flex items-center gap-3">
                <Avatar className="rounded-md after:hidden"><AvatarFallback className="rounded-md bg-chart-3 text-label-md">{iniciais(detail.name)}</AvatarFallback></Avatar>
                <div><p className="text-label-md">{detail.name}</p><p className="text-body-sm text-muted-foreground">{detail.email}</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-md bg-muted p-3 text-body-sm">
                <span className="text-muted-foreground">Status</span><span>{detail.status}</span>
                <span className="text-muted-foreground">Progresso</span><span>{detail.progress}%</span>
                <span className="text-muted-foreground">Matriculado em</span><span>{detail.enrolledAt}</span>
              </div>
            </DialogBody>
          )}
          <DialogFooter><DialogClose render={<Button type="button" variant="outline" className="h-9 min-w-0 px-4 text-label-sm" />}>Fechar</DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
