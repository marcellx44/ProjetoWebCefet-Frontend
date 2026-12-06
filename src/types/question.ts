import type { Assessment } from './assessment'

export interface QuestionOption {
  id: number
  description: string
  isCorrect: boolean
}

export interface Question {
  id: number
  assessmentId: Assessment['id']
  question: string
  type: 'MULTIPLE_CHOICE' | 'DISCURSIVE'
  correctAnswer: string | null
  options: QuestionOption[]
}

export interface SaveQuestionPayload {
  question: string
  type: 'MULTIPLE_CHOICE' | 'DISCURSIVE'
  correctAnswer?: string | null
  options?: Pick<QuestionOption, 'description' | 'isCorrect'>[]
}
