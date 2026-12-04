import api from './api'
import type { CreateProgressPayload, Progress, UpdateProgressPayload } from '@/types/progress'

export const progressService = {
  async listByCourse(courseId: number, accessToken: string): Promise<Progress[]> {
    const { data } = await api.get<Progress[]>('/progress', {
      params: { courseId, page: 1, limit: 100 },
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async create(payload: CreateProgressPayload, accessToken: string): Promise<Progress> {
    const { data } = await api.post<Progress>('/progress', payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async update(id: number, payload: UpdateProgressPayload, accessToken: string): Promise<Progress> {
    const { data } = await api.patch<Progress>(`/progress/${id}`, payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },
}
