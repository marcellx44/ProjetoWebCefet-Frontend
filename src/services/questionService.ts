import api from '@/lib/api'
import type { Assessment } from '@/types/assessment'
import type { Question, SaveQuestionPayload } from '@/types/question'

export const questionService = {
  async list(assessmentId: Assessment['id']): Promise<Question[]> {
    const { data } = await api.get<Question[]>(`/assessments/${assessmentId}/questions`)
    return data
  },

  async create(assessmentId: Assessment['id'], payload: SaveQuestionPayload): Promise<Question> {
    const { data } = await api.post<Question>(`/assessments/${assessmentId}/questions`, payload)
    return data
  },

  async update(assessmentId: Assessment['id'], questionId: number, payload: SaveQuestionPayload): Promise<Question> {
    const { data } = await api.put<Question>(`/assessments/${assessmentId}/questions/${questionId}`, payload)
    return data
  },

  async delete(assessmentId: Assessment['id'], questionId: number): Promise<void> {
    await api.delete(`/assessments/${assessmentId}/questions/${questionId}`)
  },
}
