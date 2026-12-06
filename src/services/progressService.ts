import api from '@/lib/api'
import type { CreateProgressPayload, Progress, ProgressDetails, UpdateProgressPayload } from '@/types/progress'

export const progressService = {
  async listByCourse(courseId: number, _accessToken: string): Promise<Progress[]> {
    const progress: Progress[] = []
    const limit = 100
    let page = 1

    while (true) {
      const { data } = await api.get<Progress[]>('/progress', {
        params: { courseId, page, limit },
      })
      progress.push(...data)
      if (data.length < limit) return progress
      page += 1
    }
  },

  async getById(id: number, _accessToken: string): Promise<ProgressDetails> {
    const { data } = await api.get<ProgressDetails>(`/progress/${id}`)
    return data
  },

  async create(payload: CreateProgressPayload, _accessToken: string): Promise<Progress> {
    const { data } = await api.post<Progress>('/progress', payload)
    return data
  },

  async update(id: number, payload: UpdateProgressPayload, _accessToken: string): Promise<Progress> {
    const { data } = await api.patch<Progress>(`/progress/${id}`, payload)
    return data
  },
}
