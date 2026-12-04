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

export type AssessmentFormValues = Pick<Assessment,
  'title' | 'type' | 'moduleId' | 'minScoreToPass' | 'maxAttempts'
>
