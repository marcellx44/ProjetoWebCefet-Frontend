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
  score: number
  isApproved: boolean
  attemptNumber: number
  createdAt: string
}

export type AssessmentFormValues = Pick<Assessment,
  'title' | 'type' | 'moduleId' | 'minScoreToPass' | 'maxAttempts'
>
