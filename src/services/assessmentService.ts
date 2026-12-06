import api from './api'
import type { Assessment, AssessmentAnswer, AssessmentAttempt, AssessmentAttemptDetails, AssessmentQuestion } from '@/types/assessment'

export interface CreateAssessmentAttemptPayload {
  enrollmentId: number
}

export type SubmitAssessmentAnswerPayload = { optionId: number } | { answer: string }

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

  async listQuestions(id: number, accessToken: string): Promise<AssessmentQuestion[]> {
    const { data } = await api.get<AssessmentQuestion[]>(`/assessments/${id}/questions`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async getAttempt(id: number, attemptId: number, accessToken: string): Promise<AssessmentAttemptDetails> {
    const { data } = await api.get<AssessmentAttemptDetails>(`/assessments/${id}/attempts/${attemptId}`, {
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

  async submitAnswer(
    id: number,
    attemptId: number,
    questionId: number,
    payload: SubmitAssessmentAnswerPayload,
    accessToken: string,
  ): Promise<{ attempt: AssessmentAttempt; answer: AssessmentAnswer }> {
    const { data } = await api.post<{ attempt: AssessmentAttempt; answer: AssessmentAnswer }>(
      `/assessments/${id}/attempts/${attemptId}/answers/${questionId}`,
      payload,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    )
    return data
  },
}
