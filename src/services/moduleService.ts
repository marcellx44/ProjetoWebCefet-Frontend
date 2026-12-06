import api from '@/lib/api'
import type { CourseModule } from '@/types/course'

type ModulePayload = Pick<CourseModule, 'title' | 'description' | 'order' | 'status'>

export const moduleService = {
  async create(courseId: number, payload: ModulePayload): Promise<CourseModule> {
    const { data } = await api.post<CourseModule>('/modules', payload, { params: { courseId } })
    return data
  },

  async update(id: number, payload: ModulePayload): Promise<CourseModule> {
    const { data } = await api.patch<CourseModule>(`/modules/${id}`, payload)
    return data
  },
}
