import api from '@/lib/api'
import type {
  Assessment,
  AssessmentAnswer,
  AssessmentAttempt,
  AssessmentAttemptDetails,
  AssessmentQuestion,
  AssessmentType,
  CreateAssessmentPayload,
  UpdateAssessmentPayload,
} from '@/types/assessment'

export interface CreateAssessmentAttemptPayload {
  enrollmentId: number
}

export type SubmitAssessmentAnswerPayload = { optionId: number } | { answer: string }

export const assessmentService = {
  async listByCourse(courseId: number, _accessToken: string, page = 1): Promise<Assessment[]> {
    const { data } = await api.get<Assessment[]>('/assessments', {
      params: { courseId, page, limit: 100 },
    })
    return data
  },

  async listByCourseWithAttempts(courseId: number, accessToken: string, type?: AssessmentType) {
    const assessments: Assessment[] = []
    for (let page = 1; ; page++) {
      const items = await assessmentService.listByCourse(courseId, accessToken, page)
      assessments.push(...(type ? items.filter((assessment) => assessment.type === type) : items))
      if (items.length < 100) break
    }

    return Promise.all(assessments.map(async (assessment) => ({
      ...assessment,
      courseId,
      attempts: await assessmentService.listAttempts(Number(assessment.id), accessToken),
    })))
  },

  async getById(id: number, _accessToken: string): Promise<Assessment> {
    const { data } = await api.get<Assessment>(`/assessments/${id}`)
    return data
  },

  async create(payload: CreateAssessmentPayload, _accessToken: string): Promise<Assessment> {
    const { data } = await api.post<Assessment>('/assessments', payload)
    return data
  },

  async update(id: number, payload: UpdateAssessmentPayload, _accessToken: string): Promise<Assessment> {
    const { data } = await api.patch<Assessment>(`/assessments/${id}`, payload)
    return data
  },

  async listAttempts(id: number, _accessToken: string): Promise<AssessmentAttempt[]> {
    const { data } = await api.get<AssessmentAttempt[]>(`/assessments/${id}/attempts`)
    return data
  },

  async listQuestions(id: number, _accessToken: string): Promise<AssessmentQuestion[]> {
    const { data } = await api.get<AssessmentQuestion[]>(`/assessments/${id}/questions`)
    return data
  },

  async getAttempt(id: number, attemptId: number, _accessToken: string): Promise<AssessmentAttemptDetails> {
    const { data } = await api.get<AssessmentAttemptDetails>(`/assessments/${id}/attempts/${attemptId}`)
    return data
  },

  async createAttempt(
    id: number,
    payload: CreateAssessmentAttemptPayload,
    _accessToken: string,
  ): Promise<AssessmentAttempt> {
    const { data } = await api.post<AssessmentAttempt>(`/assessments/${id}/attempts`, payload)
    return data
  },

  async submitAnswer(
    id: number,
    attemptId: number,
    questionId: number,
    payload: SubmitAssessmentAnswerPayload,
    _accessToken: string,
  ): Promise<{ attempt: AssessmentAttempt; answer: AssessmentAnswer }> {
    const { data } = await api.post<{ attempt: AssessmentAttempt; answer: AssessmentAnswer }>(
      `/assessments/${id}/attempts/${attemptId}/answers/${questionId}`,
      payload,
    )
    return data
  },
}
