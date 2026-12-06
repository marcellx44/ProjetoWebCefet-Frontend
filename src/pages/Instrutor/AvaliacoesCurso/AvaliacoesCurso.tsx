import { useEffect, useState } from 'react'
import { Link, Navigate, useOutletContext } from 'react-router'
import { CourseAssessments } from '@/components/CourseAssessments/CourseAssessments'
import type { InstructorCourseContext } from '@/components/InstructorCourseProvider/InstructorCourseProvider'
import { PageHeader } from '@/components/PageHeader/PageHeader'
import { getAuthErrorMessage } from '@/lib/authError'
import { getAuthSession } from '@/lib/authSession'
import { assessmentService } from '@/services/assessmentService'
import { courseService } from '@/services/courseService'
import type { Assessment, AssessmentFormValues, UpdateAssessmentPayload } from '@/types/assessment'
import type { CourseModule as ApiCourseModule } from '@/types/course'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export function AvaliacoesCurso() {
  const { course } = useOutletContext<InstructorCourseContext>()
  const session = getAuthSession()
  const accessToken = session?.tokens.accessToken
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [modules, setModules] = useState<ApiCourseModule[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const editorPath = `/instrutor/cursos/${encodeURIComponent(String(course.id))}/editar`

  useEffect(() => {
    if (!accessToken) return
    let active = true
    const courseId = Number(course.id)

    Promise.all([
      assessmentService.listByCourse(courseId, accessToken),
      courseService.listModules(courseId, accessToken),
    ]).then(([courseAssessments, courseModules]) => {
      if (!active) return
      setAssessments(courseAssessments)
      setModules(courseModules)
      setError('')
    }).catch((requestError: unknown) => {
      if (active) {
        setError(getAuthErrorMessage(requestError, 'Não foi possível carregar as avaliações do curso.'))
        setAssessments([])
        setModules([])
      }
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [accessToken, course.id, retry])

  async function updateAssessment(assessmentId: Assessment['id'], values: AssessmentFormValues) {
    if (!accessToken) throw new Error('Sessão expirada.')
    const payload: UpdateAssessmentPayload = {
      title: values.title,
      type: values.type,
      moduleId: values.moduleId === null ? null : Number(values.moduleId),
      minScoreToPass: values.minScoreToPass,
      maxAttempts: values.maxAttempts,
    }
    const updatedAssessment = await assessmentService.update(Number(assessmentId), payload, accessToken)
    setAssessments((current) => current.map((assessment) => (
      assessment.id === updatedAssessment.id ? updatedAssessment : assessment
    )))
  }

  if (!session) return <Navigate to="/login" replace />
  if (session.user.profile.role !== 'INSTRUCTOR') return <Navigate to="/403" replace />

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-8">
      <div className="space-y-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/instrutor/cursos" />}>Meus cursos</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to={editorPath} />}>{course.title}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Avaliações</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <PageHeader
          rota="// INSTRUTOR · AVALIAÇÕES"
          titulo={`Avaliações · ${course.title}`}
          descricao="Avaliações de módulo (MODULE) e avaliação final (FINAL) do curso."
        />
      </div>

      {loading ? <p role="status" className="text-body-sm text-muted-foreground">Carregando avaliações…</p>
        : error ? <div className="space-y-2" role="alert"><p className="text-body-sm text-destructive">{error}</p><button type="button" className="text-body-sm text-primary underline" onClick={() => { setLoading(true); setRetry((current) => current + 1) }}>Tentar novamente</button></div>
          : <CourseAssessments
            courseId={course.id}
            modules={modules}
            assessments={assessments}
            onSave={updateAssessment}
          />}
    </div>
  )
}
