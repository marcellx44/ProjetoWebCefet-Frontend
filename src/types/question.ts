import type { Assessment } from './assessment'

export interface QuestionOption {
  id: number
  text: string
  isCorrect: boolean
}

export interface Question {
  id: number
  assessmentId: Assessment['id']
  statement: string
  order: number
  options: QuestionOption[]
}

export interface SaveQuestionsPayload {
  questions: {
    statement: string
    options: Pick<QuestionOption, 'text' | 'isCorrect'>[]
  }[]
}
