import api from './api'
import type { CreateProgressPayload, Progress, ProgressDetails, UpdateProgressPayload } from '@/types/progress'

export const progressService = {
  async listByCourse(courseId: number, accessToken: string): Promise<Progress[]> {
    const progress: Progress[] = []
    const limit = 100
    let page = 1

    while (true) {
      const { data } = await api.get<Progress[]>('/progress', {
        params: { courseId, page, limit },
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      progress.push(...data)
      if (data.length < limit) return progress
      page += 1
    }
  },

  async getById(id: number, accessToken: string): Promise<ProgressDetails> {
    const { data } = await api.get<ProgressDetails>(`/progress/${id}`, {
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
