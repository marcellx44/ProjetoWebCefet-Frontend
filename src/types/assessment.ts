export type AssessmentType = 'MODULE' | 'FINAL'

export interface Assessment {
  id: number | string
  courseId: number | string
  moduleId: number | string | null
  title: string
  type: AssessmentType
  minScoreToPass: number
  maxAttempts: number
}

export interface AssessmentAttempt {
  id: number
  enrollmentId: number
  assessmentId: number
  score: number | string | null
  isApproved: boolean | null
  attemptNumber: number
  createdAt: string
}

export interface InstructorAssessmentAttempt {
  id: number
  name: string
  email: string
  score: number
  attemptNumber: number
  createdAt: string
  status: 'APROVADO' | 'REPROVADO' | 'EM ANDAMENTO'
}

export interface AssessmentQuestion {
  id: number
  question: string
  type: 'MULTIPLE_CHOICE' | 'DISCURSIVE'
  options: { id: number; description: string }[]
}

export interface AssessmentAnswer {
  assessmentQuestionId: number
  optionId: number | null
  answer: string | null
}

export interface AssessmentAttemptDetails extends AssessmentAttempt {
  answers: AssessmentAnswer[]
}

export interface CreateAssessmentPayload {
  courseId: number
  moduleId?: number
  title: string
  type: AssessmentType
  minScoreToPass: number
  maxAttempts?: number
}

export interface UpdateAssessmentPayload {
  title?: string
  moduleId?: number | null
  type?: AssessmentType
  minScoreToPass?: number
  maxAttempts?: number
}

export type AssessmentFormValues = Pick<Assessment,
  'title' | 'type' | 'moduleId' | 'minScoreToPass' | 'maxAttempts'
>
