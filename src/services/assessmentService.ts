import api from './api'
import type { Assessment, AssessmentAttempt } from '@/types/assessment'

export interface CreateAssessmentAttemptPayload {
  enrollmentId: number
  score: number
}

export const assessmentService = {
  async listByCourse(courseId: number, accessToken: string): Promise<Assessment[]> {
    const { data } = await api.get<Assessment[]>('/assessments', {
      params: { courseId, page: 1, limit: 100 },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async getById(id: number, accessToken: string): Promise<Assessment> {
    const { data } = await api.get<Assessment>(`/assessments/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async listAttempts(id: number, accessToken: string): Promise<AssessmentAttempt[]> {
    const { data } = await api.get<AssessmentAttempt[]>(`/assessments/${id}/attempts`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async createAttempt(
    id: number,
    payload: CreateAssessmentAttemptPayload,
    accessToken: string,
  ): Promise<AssessmentAttempt> {
    const { data } = await api.post<AssessmentAttempt>(`/assessments/${id}/attempts`, payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },
}
