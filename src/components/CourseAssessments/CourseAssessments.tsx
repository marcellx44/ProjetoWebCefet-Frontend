import { useState } from 'react'
import { AssessmentForm, type AssessmentFormModule } from '@/components/AssessmentForm/AssessmentForm'
import { CourseAssessmentsTable } from '@/components/CourseAssessmentsTable/CourseAssessmentsTable'
import type { Assessment, AssessmentFormValues } from '@/types/assessment'

interface CourseAssessmentsProps {
  courseId: Assessment['courseId']
  modules: readonly AssessmentFormModule[]
  assessments: readonly Assessment[]
  onSave: (assessmentId: Assessment['id'], values: AssessmentFormValues) => void | Promise<void>
}

export function CourseAssessments({ courseId, modules, assessments, onSave }: CourseAssessmentsProps) {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<Assessment['id'] | null>(assessments[0]?.id ?? null)
  const selectedAssessment = assessments.find((assessment) => assessment.id === selectedAssessmentId) ?? assessments[0]

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <div className="min-w-0 lg:col-span-2">
        <CourseAssessmentsTable
          courseId={courseId}
          assessments={assessments}
          selectedAssessmentId={selectedAssessment?.id}
          onSelect={(assessment) => setSelectedAssessmentId(assessment.id)}
        />
      </div>

      <aside aria-label="Editar avaliação" className="min-w-0">
        {selectedAssessment ? (
          <AssessmentForm
            key={selectedAssessment.id}
            assessmentId={selectedAssessment.id}
            modules={modules}
            defaultValues={selectedAssessment}
            onSubmit={(values) => onSave(selectedAssessment.id, values)}
          />
        ) : (
          <p className="rounded-lg border border-border bg-card p-5 text-body-md text-muted-foreground">
            Este curso ainda não tem avaliações para editar.
          </p>
        )}
      </aside>
    </div>
  )
}
