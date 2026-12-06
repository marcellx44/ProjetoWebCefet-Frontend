import api from '@/lib/api'
import { mapLesson } from '@/data/lessonMapper'
import type {
  CreateLessonPayload,
  Lesson,
  LessonListResponse,
  ListLessonsParams,
  PaginatedLessons,
  UpdateLessonPayload,
} from '@/types/lesson'

export const lessonService = {
  async list(accessToken: string, filters: ListLessonsParams = {}): Promise<PaginatedLessons> {
    const { data } = await api.get<LessonListResponse>('/lessons', {
      params: filters,
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return {
      data: mapLesson(data.data),
      meta: data.meta,
    }
  },

  async getById(id: number, accessToken: string): Promise<Lesson> {
    const { data } = await api.get<Lesson>(`/lessons/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async create(payload: CreateLessonPayload, accessToken: string): Promise<Lesson> {
    const { data } = await api.post<Lesson>('/lessons', payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async update(id: number, payload: UpdateLessonPayload, accessToken: string): Promise<Lesson> {
    const { data } = await api.patch<Lesson>(`/lessons/${id}`, payload, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    return data
  },

  async delete(id: number, accessToken: string): Promise<void> {
    await api.delete(`/lessons/${id}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
  },
}
