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
  async listByModule(moduleId: number): Promise<Lesson[]> {
    const lessons: Lesson[] = []
    for (let page = 1; ; page++) {
      const result = await lessonService.list('', { moduleId, page, limit: 100 })
      lessons.push(...result.data)
      if (page >= result.meta.totalPages) return lessons
    }
  },

  async list(_accessToken: string, filters: ListLessonsParams = {}): Promise<PaginatedLessons> {
    const { data } = await api.get<LessonListResponse>('/lessons', {
      params: filters,
    })
    return {
      data: mapLesson(data.data),
      meta: data.meta,
    }
  },

  async getById(id: number, _accessToken: string): Promise<Lesson> {
    const { data } = await api.get<Lesson>(`/lessons/${id}`)
    return data
  },

  async create(payload: CreateLessonPayload, _accessToken: string): Promise<Lesson> {
    const { data } = await api.post<Lesson>('/lessons', payload)
    return data
  },

  async update(id: number, payload: UpdateLessonPayload, _accessToken: string): Promise<Lesson> {
    const { data } = await api.patch<Lesson>(`/lessons/${id}`, payload)
    return data
  },

  async delete(id: number, _accessToken: string): Promise<void> {
    await api.delete(`/lessons/${id}`)
  },
}
