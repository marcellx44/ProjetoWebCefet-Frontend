import api from '@/lib/api'
import type { Assessment } from '@/types/assessment'
import type { Question, SaveQuestionsPayload } from '@/types/question'

export const questionService = {
  async list(assessmentId: Assessment['id']): Promise<Question[]> {
    const { data } = await api.get<Question[]>(`/assessments/${assessmentId}/questions`)
    return data
  },

  async save(assessmentId: Assessment['id'], payload: SaveQuestionsPayload): Promise<Question[]> {
    const { data } = await api.put<Question[]>(`/assessments/${assessmentId}/questions`, payload)
    return data
  },
}
